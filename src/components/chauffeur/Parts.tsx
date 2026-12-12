import { Icon } from "@iconify/react";
import { faq } from "./content";

/** Emplacement à remplir par l'éditeur : bien visible, jamais pris pour du vrai contenu. */
export function Todo({ children }: { children: React.ReactNode }) {
  return (
    <span className="block rounded-lg border-2 border-dashed border-amber-500 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
      {children}
    </span>
  );
}

/** Aperçu d'écran du Radar, sur une vraie gare. Exemple illustratif, signalé comme tel.
 *  « Forte demande » = règle de src/lib/radar.ts : bien plus d'arrivées que d'habitude sur 30 min. */
export function RadarBoard({ tone = "dark", legend = false }: { tone?: "dark" | "light"; legend?: boolean }) {
  const rows = [
    { time: "18:42", train: "TGV", from: "Paris", state: "À l'heure", kind: "ok" },
    { time: "18:49", train: "TGV", from: "Marseille", state: "+15 min", kind: "late" },
    { time: "18:56", train: "TGV", from: "Lille", state: "À l'heure", kind: "ok" },
    { time: "19:04", train: "TER", from: "Grenoble", state: "Supprimé", kind: "off" },
  ];
  const dark = tone === "dark";
  const color = (k: string) =>
    k === "late" ? "text-orange-400" : k === "off" ? "text-red-400" : "text-neutral-400";
  return (
    <figure className={`rounded-2xl p-4 text-[13px] ${dark ? "bg-black border border-neutral-800" : "bg-neutral-950"} text-neutral-100`}>
      <figcaption className="mb-3 flex items-start justify-between gap-2 text-xs">
        <span>
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <Icon icon="solar:radar-2-linear" className="text-amber-400" aria-hidden /> Lyon Part-Dieu
          </span>
          <span className="text-neutral-500">Arrivées · source SNCF</span>
        </span>
        <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-neutral-400">exemple</span>
      </figcaption>
      <p className="mb-2 flex items-center gap-2 rounded-xl bg-amber-400 px-3 py-2 text-[13px] font-semibold text-neutral-950">
        <Icon icon="solar:bell-bing-bold" aria-hidden /> Forte demande dès 18 h 40
      </p>
      <ul className="divide-y divide-neutral-800 font-mono">
        {rows.map((r) => (
          <li key={r.time} className="flex items-center gap-3 py-2">
            <span className="text-amber-300 tabular-nums">{r.time}</span>
            <span className="flex-1 truncate">{r.train} <span className="text-neutral-500">de {r.from}</span></span>
            <span className={`${color(r.kind)} text-xs`}>{r.state}</span>
          </li>
        ))}
      </ul>
      {legend && (
        <dl className="mt-3 space-y-1.5 border-t border-neutral-800 pt-3 text-xs text-neutral-400">
          <div><dt className="font-semibold text-amber-400">Forte demande</dt><dd>plus de trains que d&apos;habitude arrivent en même temps : beaucoup de voyageurs à la sortie. Vous êtes prévenu sur votre téléphone.</dd></div>
          <div><dt className="font-semibold text-orange-400">Retard, suppression</dt><dd>en direct, pour ne pas attendre pour rien.</dd></div>
        </dl>
      )}
    </figure>
  );
}

export function FaqList({ dark = false }: { dark?: boolean }) {
  return (
    <div className="space-y-3">
      {faq.map((f) => (
        <details
          key={f.q}
          className={`group rounded-2xl border px-4 py-3 ${dark ? "border-neutral-800 bg-neutral-900" : "border-neutral-200 bg-white"}`}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-1 text-[15px] font-medium">
            {f.q}
            <Icon icon="solar:alt-arrow-down-linear" className="shrink-0 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className={`mt-2 text-sm leading-relaxed ${dark ? "text-neutral-400" : "text-neutral-600"}`}>{f.a}</p>
          {f.todo && <div className="mt-2"><Todo>{f.todo}</Todo></div>}
        </details>
      ))}
    </div>
  );
}
