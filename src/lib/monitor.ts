// Santé du site, sans nouveau service : les erreurs serveur, les erreurs des navigateurs et chaque
// passage des tâches planifiées (crons) partent dans PostHog (même projet que la mesure d'usage,
// événements server_error, client_error, cron_run) et dans les journaux Vercel (lignes [monitor]).
// E-mails et numéros de téléphone sont masqués avant tout envoi. En local ou sans clé PostHog : journaux seulement.

import { waitUntil } from "@vercel/functions";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";

type Props = Record<string, string | number | boolean | null | undefined>;

/** Retire e-mails et numéros de téléphone, coupe à 300 caractères. */
export function scrub(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/(?:\+|\b0)\d(?:[ .-]?\d){8,}/g, "[tel]")
    .slice(0, 300);
}

function describe(error: unknown): { name: string; message: string; at: string } {
  if (error instanceof Error) {
    const at = (error.stack || "").split("\n").find((l) => l.includes("/src/") || l.includes("webpack-internal")) || "";
    return { name: error.name, message: scrub(error.message), at: scrub(at.trim()) };
  }
  return { name: "NonError", message: scrub(typeof error === "string" ? error : JSON.stringify(error) ?? String(error)), at: "" };
}

export function sendMonitorEvent(event: string, props: Props) {
  if (!KEY || !process.env.VERCEL) return; // en local : journaux seulement
  const p = fetch(`${HOST}/i/v0/e/`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      api_key: KEY,
      event,
      distinct_id: "system:taxineo",
      properties: { ...props, $process_person_profile: false, env: process.env.VERCEL_ENV || "local", commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) },
    }),
    signal: AbortSignal.timeout(3000),
  }).catch(() => {});
  waitUntil(p);
}

// Plafond par instance : une boucle d'erreurs ne doit pas inonder PostHog.
let windowStart = 0;
let sentInWindow = 0;
function allowed(): boolean {
  const now = Date.now();
  if (now - windowStart > 60_000) { windowStart = now; sentInWindow = 0; }
  return ++sentInWindow <= 30;
}

/** Une erreur serveur à suivre. `where` : la route ou la tâche (« api/bookings », « cron:radar-alerts »). */
export function reportError(where: string, error: unknown, extra: Props = {}) {
  const d = describe(error);
  console.warn("[monitor]", JSON.stringify({ kind: "server_error", where, ...d, ...extra }));
  if (allowed()) sendMonitorEvent("server_error", { where, error_name: d.name, message: d.message, at: d.at, ...extra });
}

/** Branché une fois au démarrage (src/instrumentation.ts) : tout console.error du serveur, y compris
 *  les 50 déjà présents dans les routes et les erreurs de rendu de Next, est aussi suivi. */
export function forwardConsoleErrors() {
  const original = console.error;
  let inside = false;
  console.error = (...args: unknown[]) => {
    original(...args);
    if (inside) return;
    inside = true;
    try {
      const error = args.find((a) => a instanceof Error);
      const text = args.filter((a) => !(a instanceof Error)).map((a) => (typeof a === "string" ? a : "")).join(" ").trim();
      const d = describe(error ?? text);
      if (allowed()) sendMonitorEvent("server_error", { where: scrub(text.slice(0, 80)) || "server", error_name: d.name, message: error ? d.message : scrub(text), at: d.at });
    } finally {
      inside = false;
    }
  };
}

/** Enveloppe une tâche planifiée : durée, réussite ou échec de chaque passage. */
export function monitoredCron<A extends unknown[]>(name: string, handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    const start = Date.now();
    try {
      const res = await handler(...args);
      const props = { name, ok: res.status < 400, status: res.status, ms: Date.now() - start };
      console.warn("[monitor]", JSON.stringify({ kind: "cron_run", ...props }));
      if (res.status !== 401) sendMonitorEvent("cron_run", props);
      return res;
    } catch (error) {
      reportError(`cron:${name}`, error);
      sendMonitorEvent("cron_run", { name, ok: false, status: 500, ms: Date.now() - start });
      throw error;
    }
  };
}
