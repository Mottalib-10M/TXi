"use client";
// Envoie une erreur du navigateur à /api/monitor (voir src/lib/monitor.ts). Au plus 5 par page,
// rien en local, et pas le bruit des extensions ni des scripts tiers illisibles.

let sent = 0;

export function reportClientError(message: string, extra: { source?: string; digest?: string } = {}) {
  if (typeof window === "undefined" || sent >= 5) return;
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  if (!message || message === "Script error." || /ResizeObserver loop|extension:\/\//.test(message + (extra.source || ""))) return;
  sent++;
  const body = JSON.stringify({ message: message.slice(0, 500), path: location.pathname, ...extra });
  if (!navigator.sendBeacon?.("/api/monitor", new Blob([body], { type: "application/json" }))) {
    fetch("/api/monitor", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
  }
}
