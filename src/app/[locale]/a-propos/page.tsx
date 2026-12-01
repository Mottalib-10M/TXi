import type { Metadata } from "next";
import { Icon } from "@iconify/react";
import { canonicalUrl, alternateUrls, ajusterTitre, ajusterDescription } from "@/lib/seo";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Link } from "@/i18n/navigation";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const title =
    locale === "en"
      ? "TaxiNeo: Who Publishes the Site and How It Works (About)"
      : "TaxiNeo : qui édite le site et comment il fonctionne";
  const description =
    locale === "en"
      ? "TaxiNeo is published by Radif Partners. Who we are, how drivers are selected, how prices are calculated and who is answerable for what we publish here."
      : "TaxiNeo est édité par Radif Partners. Qui nous sommes, comment les chauffeurs sont sélectionnés, comment les prix sont calculés et qui répond de nos contenus.";
  return {
    title: title,
    description: description,
    openGraph: { title: title, description: description },
    alternates: {
      canonical: canonicalUrl(locale, "/a-propos"),
      languages: alternateUrls("/a-propos"),
    },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const isFr = locale === "fr";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: isFr ? "À propos de TaxiNeo" : "About TaxiNeo",
    url: `https://www.taxineo.fr${locale === "fr" ? "" : `/${locale}`}/a-propos`,
    mainEntity: {
      "@type": "Organization",
      name: "TaxiNeo",
      url: "https://www.taxineo.fr",
      publisher: {
        "@type": "Organization",
        name: "Radif Partners",
        knowsAbout: isFr
          ? ["tarifs des taxis en France", "mobilité urbaine", "transport médical", "transferts aéroport"]
          : ["taxi fares in France", "urban mobility", "medical transport", "airport transfers"],
        foundingDate: "2025-01-01",
        publishingPrinciples: "https://www.taxineo.fr/a-propos",
        description: isFr
          ? "Radif Partners édite TaxiNeo, service de réservation de taxis agréés. La société est spécialisée dans la mobilité urbaine et le transport de personnes."
          : "Radif Partners publishes TaxiNeo, a booking service for licensed taxis. The company specialises in urban mobility and passenger transport.",
      },
    },
  };

  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="flex-grow pt-24 pb-20">
        <div className="max-w-4xl mx-auto px-6">
          {/* Hero */}
          <div className="text-center mb-16">
            <p className="text-sm font-medium text-neutral-500 mb-2 uppercase tracking-wider">
              {isFr ? "Qui sommes-nous" : "Who we are"}
            </p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-4">
              {isFr ? "À propos de TaxiNeo" : "About TaxiNeo"}
            </h1>
            <p className="text-lg text-neutral-500 font-light max-w-2xl mx-auto leading-relaxed">
              {isFr
                ? "TaxiNeo est la plateforme française qui simplifie la réservation de taxis agréés à prix fixe. Notre mission : rendre chaque trajet transparent, fiable et accessible."
                : "TaxiNeo is the French platform that simplifies booking licensed taxis at fixed prices. Our mission: make every ride transparent, reliable and accessible."}
            </p>
          </div>

          {/* Founder Section */}
          <section className="mb-16">
            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-8 md:p-10">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div>
                  <h2 className="text-xl font-semibold mb-1">Radif Partners</h2>
                  <p className="text-sm text-neutral-500 font-light mb-1">
                    {isFr ? "Expert en mobilité urbaine et transport" : "Urban Mobility and Transportation Expert"}
                  </p>
                                    <p className="text-sm text-neutral-600 font-light leading-relaxed">
                    {isFr
                      ? "Radif Partners édite TaxiNeo, service de réservation de taxis agréés. Nous avons créé TaxiNeo pour offrir une alternative simple et transparente aux plateformes VTC."
                      : "Radif Partners publishes TaxiNeo, a booking service for licensed taxis. We created TaxiNeo to offer a simple and transparent alternative to ride-hailing platforms."}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Urban Mobility Challenges */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">
              {isFr ? "Les défis de la mobilité urbaine en France" : "Urban mobility challenges in France"}
            </h2>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "Le secteur du transport de personnes en France a connu une transformation profonde au cours de la dernière décennie. L'émergence des plateformes VTC a bouleversé le marché, créant de nouvelles attentes chez les passagers en matière de simplicité de réservation et de transparence tarifaire. Pourtant, les chauffeurs de taxi agréés — professionnels titulaires d'une licence officielle, formés et assurés — restent souvent en marge de cette révolution numérique."
                : "The passenger transport sector in France has undergone a profound transformation over the past decade. The emergence of ride-hailing platforms has disrupted the market, creating new passenger expectations around booking simplicity and pricing transparency. Yet licensed taxi drivers — professionals holding official permits, trained and insured — often remain on the margins of this digital revolution."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "Les passagers font face à plusieurs frustrations récurrentes : l'incertitude sur le prix final de la course (compteur au kilomètre), la difficulté à trouver un taxi disponible aux heures de pointe, le manque de visibilité sur l'identité et les qualifications du chauffeur, et l'absence d'un processus de réservation simple et rapide. De leur côté, les chauffeurs de taxi peinent à rivaliser avec les plateformes VTC en termes de visibilité en ligne et de facilité de réservation."
                : "Passengers face several recurring frustrations: uncertainty about the final fare (metered pricing), difficulty finding an available taxi during peak hours, lack of visibility into driver identity and qualifications, and the absence of a simple, fast booking process. On their side, taxi drivers struggle to compete with ride-hailing platforms in terms of online visibility and booking convenience."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "TaxiNeo est né de ce constat : il manquait une plateforme qui combine les avantages du taxi agréé (professionnalisme, licence, assurance, véhicules contrôlés) avec la simplicité d'utilisation des applications modernes. C'est exactement ce que nous proposons."
                : "TaxiNeo was born from this observation: there was a missing platform that combines the advantages of licensed taxis (professionalism, licensing, insurance, inspected vehicles) with the user-friendliness of modern apps. That is exactly what we offer."}
            </p>
          </section>

          {/* How TaxiNeo Innovates */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">
              {isFr ? "Comment TaxiNeo innove" : "How TaxiNeo innovates"}
            </h2>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "TaxiNeo repense l'expérience de réservation de taxi en France en s'appuyant sur trois piliers : le prix fixe, la technologie et le réseau de chauffeurs agréés."
                : "TaxiNeo rethinks the taxi booking experience in France by building on three pillars: fixed pricing, technology, and a network of licensed drivers."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "Le prix fixe est au cœur de notre proposition de valeur. Contrairement au système traditionnel du compteur kilométrique, TaxiNeo calcule et affiche un prix ferme avant la réservation. Ce prix inclut tout : pas de supplément pour les bagages, pas de majoration surprise à l'arrivée, pas de frais cachés. Le passager sait exactement combien il va payer avant de confirmer sa course. Cette transparence élimine l'anxiété liée à l'incertitude tarifaire et renforce la confiance entre le passager et le chauffeur."
                : "Fixed pricing is at the heart of our value proposition. Unlike the traditional metered system, TaxiNeo calculates and displays a firm price before booking. This price includes everything: no luggage surcharges, no surprise markups on arrival, no hidden fees. The passenger knows exactly how much they will pay before confirming their ride. This transparency eliminates fare uncertainty anxiety and strengthens trust between passenger and driver."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Notre algorithme de tarification prend en compte la distance, le temps de trajet estimé (en intégrant les conditions de circulation en temps réel), le type de véhicule et les éventuels péages. Le prix est calculé instantanément et garanti : même si le trajet prend plus de temps que prévu en raison d'embouteillages, le passager paie le prix convenu."
                : "Our pricing algorithm takes into account the distance, estimated travel time (incorporating real-time traffic conditions), vehicle type, and any tolls. The price is calculated instantly and guaranteed: even if the trip takes longer than expected due to traffic, the passenger pays the agreed price."}
            </p>
          </section>

          {/* Values */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-8 text-center">
              {isFr ? "Nos valeurs" : "Our values"}
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: "solar:shield-check-linear",
                  title: isFr ? "Transparence" : "Transparency",
                  desc: isFr
                    ? "Prix fixe annoncé avant la réservation. Pas de surprise, pas de frais cachés. Chaque détail du prix est affiché clairement."
                    : "Fixed price announced before booking. No surprises, no hidden fees. Every pricing detail is displayed clearly.",
                },
                {
                  icon: "solar:verified-check-linear",
                  title: isFr ? "Qualité" : "Quality",
                  desc: isFr
                    ? "Chauffeurs agréés, véhicules entretenus, service professionnel garanti. Tous nos chauffeurs sont titulaires d'une licence officielle."
                    : "Licensed drivers, maintained vehicles, guaranteed professional service. All our drivers hold an official taxi license.",
                },
                {
                  icon: "solar:users-group-rounded-linear",
                  title: isFr ? "Accessibilité" : "Accessibility",
                  desc: isFr
                    ? "Disponible 24h/24, 7j/7 dans plus de 50 villes françaises. Réservation possible à l'avance ou pour un départ immédiat."
                    : "Available 24/7 in over 50 French cities. Booking available in advance or for immediate departure.",
                },
              ].map((v) => (
                <div
                  key={v.title}
                  className="bg-white border border-neutral-200 rounded-2xl p-6"
                >
                  <div className="w-10 h-10 bg-neutral-50 border border-neutral-200 rounded-xl flex items-center justify-center mb-4">
                    <Icon icon={v.icon} className="text-neutral-900 text-xl" />
                  </div>
                  <h3 className="text-base font-medium mb-2">{v.title}</h3>
                  <p className="text-sm text-neutral-500 font-light leading-relaxed">
                    {v.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Booking Technology */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">
              {isFr ? "Technologie de réservation" : "Booking technology"}
            </h2>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "La plateforme TaxiNeo a été conçue pour offrir une expérience de réservation fluide et rapide, aussi bien sur ordinateur que sur mobile. Le processus est simple : le passager indique son point de départ, sa destination et l'horaire souhaité. En quelques secondes, TaxiNeo affiche un prix fixe et les véhicules disponibles."
                : "The TaxiNeo platform was designed to deliver a smooth and fast booking experience, on both desktop and mobile. The process is simple: the passenger enters their pickup location, destination, and preferred time. Within seconds, TaxiNeo displays a fixed price and available vehicles."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "Une fois la réservation confirmée, le passager reçoit les coordonnées de son chauffeur (nom, numéro de téléphone, type et couleur du véhicule, numéro d'immatriculation). Le chauffeur, de son côté, reçoit toutes les informations nécessaires sur la course : lieu de prise en charge, destination, coordonnées du passager."
                : "Once the booking is confirmed, the passenger receives their driver's details (name, phone number, vehicle type and color, license plate). The driver, in turn, receives all necessary trip information: pickup location, destination, passenger contact details."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Notre technologie intègre la géolocalisation, le calcul d'itinéraire en temps réel et l'estimation du temps de trajet pour fournir des prix précis et des heures d'arrivée fiables. La plateforme est optimisée pour les performances : les pages se chargent en moins de deux secondes, et la réservation complète peut être effectuée en moins d'une minute."
                : "Our technology integrates geolocation, real-time route calculation, and travel time estimation to provide accurate prices and reliable arrival times. The platform is optimized for performance: pages load in under two seconds, and the complete booking can be done in under a minute."}
            </p>
          </section>

          {/* Coverage Areas */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">
              {isFr ? "Zones de couverture" : "Coverage areas"}
            </h2>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "TaxiNeo est disponible dans plus de 50 villes et agglomérations en France. Notre réseau couvre les principales métropoles (Paris, Lyon, Marseille, Toulouse, Bordeaux, Nantes, Lille, Strasbourg, Nice) ainsi que de nombreuses villes moyennes et zones périurbaines. Nous proposons également des trajets inter-villes et des transferts vers les aéroports et gares."
                : "TaxiNeo is available in over 50 cities and metropolitan areas across France. Our network covers major cities (Paris, Lyon, Marseille, Toulouse, Bordeaux, Nantes, Lille, Strasbourg, Nice) as well as numerous mid-sized cities and suburban areas. We also offer inter-city trips and transfers to airports and train stations."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Les transferts aéroport représentent une part importante de notre activité. Que ce soit vers Paris-Charles de Gaulle, Paris-Orly, Lyon-Saint Exupéry, Nice Côte d'Azur ou Marseille-Provence, TaxiNeo permet de réserver un taxi à l'avance à prix fixe, évitant ainsi le stress de chercher un taxi à l'arrivée ou la surprise d'un compteur qui monte dans les embouteillages."
                : "Airport transfers represent a significant part of our activity. Whether to Paris-Charles de Gaulle, Paris-Orly, Lyon-Saint Exupéry, Nice Cote d'Azur, or Marseille-Provence, TaxiNeo lets you book a taxi in advance at a fixed price, avoiding the stress of finding a taxi on arrival or the surprise of a rising meter in traffic."}
            </p>
          </section>

          {/* Driver Quality and Safety */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">
              {isFr ? "Qualité des chauffeurs et sécurité" : "Driver quality and safety"}
            </h2>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "Tous les chauffeurs du réseau TaxiNeo sont des professionnels agréés, titulaires d'une licence de taxi délivrée par la préfecture. Cette licence garantit que le chauffeur a passé avec succès les examens requis (connaissance de la réglementation, sécurité routière, premiers secours) et que son véhicule est conforme aux normes en vigueur (contrôle technique à jour, assurance professionnelle, hygiène)."
                : "All drivers in the TaxiNeo network are licensed professionals holding a taxi permit issued by the prefecture. This license guarantees that the driver has passed required examinations (knowledge of regulations, road safety, first aid) and that their vehicle complies with current standards (up-to-date technical inspection, professional insurance, hygiene)."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "La sécurité des passagers est une priorité absolue. Les véhicules sont régulièrement inspectés, les chauffeurs sont assurés pour le transport de personnes, et la plateforme conserve un historique de chaque course pour assurer la traçabilité. Contrairement à certaines plateformes VTC, les chauffeurs de taxi agréés sont soumis à une réglementation stricte qui protégé les passagers."
                : "Passenger safety is an absolute priority. Vehicles are regularly inspected, drivers carry professional passenger transport insurance, and the platform maintains a record of every trip for traceability. Unlike some ride-hailing platforms, licensed taxi drivers are subject to strict regulations that protect passengers."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Nous mettons également en place un système d'évaluation des chauffeurs par les passagers. Ces retours nous permettent de maintenir un niveau de qualité de service élevé et d'identifier rapidement tout problème éventuel."
                : "We also implement a driver rating system by passengers. This feedback allows us to maintain a high level of service quality and quickly identify any potential issues."}
            </p>
          </section>

          {/* Pricing Transparency */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">
              {isFr ? "Transparence des prix" : "Pricing transparency"}
            </h2>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "Le modèle de prix fixe de TaxiNeo repose sur un principe simple : le passager connaît le prix exact de sa course avant de réserver. Ce prix est définitif et garanti, quelles que soient les conditions de circulation. Il n'y a pas de compteur, pas de majoration dynamique (surge pricing) et pas de frais supplémentaires non annonces."
                : "TaxiNeo's fixed-price model is built on a simple principle: the passenger knows the exact fare before booking. This price is final and guaranteed, regardless of traffic conditions. There is no meter, no dynamic surge pricing, and no unannounced additional fees."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Cette approche profite aussi aux chauffeurs : ils savent exactement combien ils vont percevoir pour chaque course, ce qui leur permet de mieux planifier leur activité. Le prix fixe élimine les situations conflictuelles liées au compteur et crée une relation de confiance entre le passager et le chauffeur. C'est un système gagnant-gagnant."
                : "This approach also benefits drivers: they know exactly how much they will earn for each trip, allowing them to better plan their activity. Fixed pricing eliminates conflict situations related to the meter and creates a trust-based relationship between passenger and driver. It is a win-win system."}
            </p>
          </section>

          {/* How it works summary */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-6 text-center">
              {isFr ? "Comment ça fonctionne" : "How it works"}
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: "1",
                  title: isFr ? "Réservez en ligne" : "Book online",
                  desc: isFr
                    ? "Indiquez votre départ, destination et horaire. Recevez un prix fixe instantanément."
                    : "Enter your pickup, destination and time. Get a fixed price instantly.",
                },
                {
                  step: "2",
                  title: isFr ? "Confirmez votre trajet" : "Confirm your ride",
                  desc: isFr
                    ? "Un chauffeur agréé est assigné à votre course. Vous recevez ses coordonnées."
                    : "A licensed driver is assigned to your ride. You receive their contact details.",
                },
                {
                  step: "3",
                  title: isFr ? "Voyagez sereinement" : "Travel peacefully",
                  desc: isFr
                    ? "Votre chauffeur vous attend au point de rendez-vous. Payez le prix convenu."
                    : "Your driver awaits at the meeting point. Pay the agreed price.",
                },
              ].map((s) => (
                <div key={s.step} className="text-center">
                  <div className="w-10 h-10 bg-neutral-900 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-sm font-semibold">
                    {s.step}
                  </div>
                  <h3 className="text-base font-medium mb-2">{s.title}</h3>
                  <p className="text-sm text-neutral-500 font-light leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* About Radif Partners */}
          <section className="mb-16">
            <h2 className="text-2xl font-semibold tracking-tight mb-6">
              {isFr ? "À propos de Radif Partners" : "About Radif Partners"}
            </h2>
            <p className="text-neutral-600 font-light leading-relaxed mb-4">
              {isFr
                ? "Radif Partners est une société d'édition spécialisée dans la mobilité urbaine et le transport de personnes. Son expertise couvre les modèles de plateforme, la logistique du dernier kilomètre et l'innovation dans le transport de voyageurs."
                : "Radif Partners is a publishing company specialising in urban mobility and passenger transport. Its expertise covers platform business models, last-mile logistics, and innovation in the passenger transport sector."}
            </p>
            <p className="text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "L'idée de TaxiNeo est née d'un constat simple : les chauffeurs de taxi agréés en France offrent un service de qualité supérieure (formation, licence, assurance, véhicules contrôlés), mais manquent d'outils numériques modernes pour rivaliser avec les plateformes VTC. TaxiNeo a été créé pour combler ce fossé, en donnant aux taxis agréés la visibilité et la facilité de réservation qu'ils méritent, tout en offrant aux passagers la transparence et la fiabilité qu'ils attendent."
                : "The idea for TaxiNeo was born from a simple observation: licensed taxi drivers in France offer superior service quality (training, licensing, insurance, inspected vehicles), but lack modern digital tools to compete with ride-hailing platforms. TaxiNeo was created to bridge this gap, giving licensed taxis the visibility and booking convenience they deserve, while offering passengers the transparency and reliability they expect."}
            </p>
          </section>

          {/* CTA */}
          <div className="text-center">
            <Link
              href="/#reserver"
              className="inline-flex items-center gap-2 bg-neutral-950 text-white text-sm font-medium px-8 py-3 rounded-full hover:bg-neutral-800 transition-colors"
            >
              {isFr ? "Réserver un taxi maintenant" : "Book a taxi now"}
              <Icon icon="solar:arrow-right-linear" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
