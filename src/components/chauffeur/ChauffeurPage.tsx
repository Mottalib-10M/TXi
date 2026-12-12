// Page /chauffeur (QR code des cartes de visite), dans la charte du site (blanc, neutres, Inter,
// boutons noirs arrondis, sections grises) : le Radar en vitrine dès l'écran d'accueil, sur une
// vraie gare et expliqué ; le reste tient en lignes courtes.
// Mobile : une colonne. Ordinateur (lg) : texte à gauche et Radar à droite, sections en colonnes.
import { Icon } from "@iconify/react";
import { hero, app, reasons, tools, steps, bottom } from "./content";
import { ChauffeurCta, ChauffeurView } from "./Track";
import { RadarBoard, FaqList } from "./Parts";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollAnimation } from "@/components/ui/ScrollAnimation";

const btn =
  "btn-lift flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-4 text-base font-medium text-white transition-colors hover:bg-neutral-800 md:inline-flex md:w-auto md:py-3 md:text-sm";
const wrap = "max-w-7xl mx-auto px-6";
const kicker = "text-sm font-medium text-neutral-500 mb-2 uppercase tracking-wider";
const h2 = "text-3xl md:text-4xl font-semibold tracking-tight";

export function ChauffeurPage({ version }: { version: string }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <ChauffeurView version={version} />
      <Navbar />
      <ScrollAnimation />

      <main className="flex-grow pt-20 pb-12 md:pt-28 md:pb-24">
        <div className={`${wrap} grid items-center gap-12 md:grid-cols-2`}>
          <div className="md:max-w-xl fade-up">
            <div className="mb-5 flex w-fit items-center gap-2 rounded-full bg-neutral-100 px-4 py-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-xs font-medium text-neutral-600">{hero.kicker}</span>
            </div>
            <h1 className="mb-4 text-4xl font-semibold leading-[1.1] tracking-tight md:text-5xl">{hero.title}</h1>
            <p className="mb-8 max-w-md text-base font-light leading-relaxed text-neutral-500 md:text-lg">{hero.subtitle}</p>
            <ChauffeurCta version={version} position="haut" label={hero.cta} className={btn} />
            <p className="mt-3 text-center text-xs text-neutral-500 md:text-left">{hero.ctaNote}</p>
          </div>

          <div className="fade-up fade-up-delay-2">
            <h2 className="mb-1 text-lg font-medium tracking-tight">Le Radar, ce que vous voyez</h2>
            <p className="mb-4 text-sm font-light text-neutral-500">
              Les trains des 3 prochaines heures dans vos gares, celles de votre zone et celles que vous ajoutez.
            </p>
            <div className="shadow-xl shadow-black/10 rounded-2xl">
              <RadarBoard tone="light" legend />
            </div>
          </div>
        </div>
      </main>

      <section className="border-t border-neutral-100 py-20 md:py-28">
        <div className={wrap}>
          <div className="mb-12 max-w-2xl fade-up">
            <p className={kicker}>{app.kicker}</p>
            <h2 className={h2}>{app.title}</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3 md:gap-12">
            {app.points.map((p, i) => (
              <div key={p.title} className={`fade-up fade-up-delay-${i + 1}`}>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-900">
                  <Icon icon={p.icon} className="text-2xl text-white" aria-hidden />
                </div>
                <h3 className="mb-2 text-lg font-medium tracking-tight">{p.title}</h3>
                <p className="text-sm font-light leading-relaxed text-neutral-500">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-neutral-100 bg-neutral-50 py-20 md:py-28">
        <div className={wrap}>
          <div className="mb-12 fade-up">
            <p className={kicker}>Vos avantages</p>
            <h2 className={h2}>Et en plus</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {reasons.slice(0, 2).map((r, i) => (
              <div key={r.title} className={`card-hover rounded-2xl border border-neutral-200 bg-white p-6 fade-up fade-up-delay-${i + 1}`}>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50">
                  <Icon icon={r.icon} className="text-2xl text-neutral-900" aria-hidden />
                </div>
                <h3 className="mb-2 text-lg font-medium tracking-tight">{r.title}</h3>
                <p className="text-sm font-light leading-relaxed text-neutral-500">{r.text}</p>
              </div>
            ))}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 fade-up fade-up-delay-3">
              <h3 className="mb-4 text-lg font-medium tracking-tight">Outils inclus</h3>
              <ul className="space-y-3">
                {tools.slice(1).map((t) => (
                  <li key={t.title} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-900">
                      <Icon icon="solar:check-read-linear" className="text-xs text-white" aria-hidden />
                    </span>
                    <span className="text-sm font-light text-neutral-600">{t.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className={wrap}>
          <div className="mb-12 fade-up">
            <p className={kicker}>Comment ça marche</p>
            <h2 className={h2}>3 étapes pour commencer</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3 md:gap-12">
            {steps.map((s, i) => (
              <div key={s.title} className={`flex items-start gap-5 fade-up fade-up-delay-${i + 1}`}>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-neutral-900 text-lg font-semibold text-white">{i + 1}</div>
                <div>
                  <h3 className="mb-2 text-lg font-medium tracking-tight">{s.title}</h3>
                  <p className="text-sm font-light leading-relaxed text-neutral-500">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-neutral-100 bg-neutral-50 py-20 md:py-28">
        <div className={wrap}>
          <div className="mb-12 text-center fade-up">
            <p className={kicker}>Questions fréquentes</p>
            <h2 className={h2}>Tout savoir avant de vous inscrire</h2>
          </div>
          <div className="mx-auto max-w-3xl"><FaqList /></div>
        </div>
      </section>

      <section className="bg-neutral-950 py-20 md:py-28">
        <div className={`${wrap} text-center`}>
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-white md:text-4xl fade-up">{bottom.title}</h2>
          <p className="mb-8 font-light text-neutral-400 fade-up fade-up-delay-1">{bottom.text}</p>
          <div className="flex justify-center fade-up fade-up-delay-2">
            <ChauffeurCta
              version={version}
              position="bas"
              label={hero.cta}
              className="btn-lift flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-base font-medium text-neutral-950 transition-colors hover:bg-neutral-100 md:inline-flex md:w-auto md:py-3 md:text-sm"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
