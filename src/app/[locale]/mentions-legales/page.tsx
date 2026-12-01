import type { Metadata } from "next";
import { canonicalUrl, alternateUrls, ajusterTitre, ajusterDescription } from "@/lib/seo";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const title =
    locale === "en"
      ? "Legal notice for TaxiNeo: publisher, host and contact"
      : "Mentions légales de TaxiNeo : éditeur, hébergeur, contact";
  const description =
    locale === "en"
      ? "Identity of the publisher of the TaxiNeo website, person responsible for publication, contact details, hosting provider and terms of use, under French law."
      : "Identité de l'éditeur du site TaxiNeo, responsable de publication, coordonnées de contact, hébergeur et conditions d'utilisation, au titre de la LCEN.";
  return {
    title: title,
    description: description,
    openGraph: { title: title, description: description },
    alternates: {
      canonical: canonicalUrl(locale, "/mentions-legales"),
      languages: alternateUrls("/mentions-legales"),
    },
  };
}

export default async function LegalPage({ params }: Props) {
  const { locale } = await params;
  const isFr = locale === "fr";

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-6 prose prose-neutral prose-sm">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-8">
            {isFr ? "Mentions légales" : "Legal Notice"}
          </h1>

          {/* Editeur */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr ? "1. Éditeur du site" : "1. Site Publisher"}
            </h2>
            <div className="text-sm text-neutral-600 font-light leading-relaxed space-y-1">
              <p>
                <strong>{isFr ? "Raison sociale" : "Company name"} :</strong>{" "}
                TaxiNeo
              </p>
              <p>
                <strong>{isFr ? "Responsable de publication" : "Publication manager"} :</strong>{" "}
                Radif Partners
              </p>
              <p>
                <strong>{isFr ? "Contact" : "Contact"} :</strong>{" "}
                <a href="mailto:contact@taxineo.fr" className="underline">
                  contact@taxineo.fr
                </a>
              </p>
              <p>
                <strong>{isFr ? "Téléphone" : "Phone"} :</strong>{" "}
                <a href="tel:+33759592934" className="underline">
                  07 59 59 29 34
                </a>
              </p>
              <p>
                <strong>Site web :</strong>{" "}
                <a href="https://www.taxineo.fr" className="underline">
                  www.taxineo.fr
                </a>
              </p>
            </div>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mt-3">
              {isFr
                ? "L'éditeur assume la responsabilité éditoriale de l'ensemble des contenus publiés sur le site, à l'exception des résultats de calcul de prix qui dépendent des données saisies par l'utilisateur et des paramètres tarifaires en vigueur à la date de la consultation."
                : "The publisher assumes editorial responsibility for all content published on the website, with the exception of price calculation results which depend on data entered by the user and tariff parameters in effect at the date of consultation."}
            </p>
          </section>

          {/* Hebergement */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr ? "2. Hébergement" : "2. Hosting"}
            </h2>
            <div className="text-sm text-neutral-600 font-light leading-relaxed space-y-1">
              <p>
                <strong>{isFr ? "Hébergeur" : "Host"} :</strong> Vercel Inc.
              </p>
              <p>
                <strong>{isFr ? "Adresse" : "Address"} :</strong> 440 N Barranca
                Ave #4133, Covina, CA 91723, USA
              </p>
              <p>
                <strong>Site web :</strong>{" "}
                <a
                  href="https://vercel.com"
                  className="underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  vercel.com
                </a>
              </p>
            </div>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mt-3">
              {isFr
                ? "Vercel est une plateforme cloud de déploiement statique et serverless. L'infrastructure repose sur un réseau edge mondial qui sert les pages depuis le serveur le plus proche de chaque visiteur. Le protocole HTTPS est utilisé pour chiffrer toutes les données en transit. En tant qu'hébergeur technique, Vercel n'exerce aucun contrôle éditorial sur le contenu du site."
                : "Vercel is a cloud platform for static and serverless deployment. The infrastructure relies on a global edge network that serves pages from the server closest to each visitor. HTTPS is used to encrypt all data in transit. As a technical hosting provider, Vercel does not exercise editorial control over the website's content."}
            </p>
          </section>

          {/* Propriete intellectuelle */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr
                ? "3. Propriété intellectuelle"
                : "3. Intellectual Property"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "L'ensemble du contenu de ce site (textes, images, logos, éléments graphiques, logiciels, algorithmes de calcul) est protégé par le droit d'auteur et le droit de la propriété intellectuelle, conformément aux articles L.111-1 et suivants du Code de la Propriété Intellectuelle. Toute reproduction, représentation, modification ou adaptation, totale ou partielle, est interdite sans autorisation préalable écrite de TaxiNeo."
                : "All content on this site (texts, images, logos, graphics, software, calculation algorithms) is protected by copyright and intellectual property law under Articles L.111-1 et seq. of the French Intellectual Property Code. Any reproduction, representation, modification or adaptation, in whole or in part, is prohibited without prior written authorization from TaxiNeo."}
            </p>
            <p className="text-sm text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Les utilisateurs sont autorisés à consulter le site pour un usage personnel et non commercial. Les citations brèves à des fins informatives sont autorisées sous réserve de mention de la source."
                : "Users are authorized to browse the website for personal, non-commercial use. Brief quotations for informational purposes are permitted provided the source is credited."}
            </p>
          </section>

          {/* Donnees personnelles */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr
                ? "4. Protection des données personnelles"
                : "4. Personal Data Protection"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et Libertés du 6 janvier 1978 modifiée, vous disposez d'un droit d'accès, de rectification, de suppression, de limitation du traitement, de portabilité et d'opposition concernant vos données personnelles."
                : "In accordance with the General Data Protection Regulation (GDPR) and the French Data Protection Act of January 6, 1978, you have the right to access, rectify, delete, restrict processing, data portability, and object to processing of your personal data."}
            </p>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "Les données collectées sur ce site (nom, email, téléphone, adresses de départ et d'arrivée) sont utilisées exclusivement pour le traitement de vos réservations de taxi et la gestion de votre compte. Ces données ne sont jamais vendues, échangées ou transférées à des tiers à des fins commerciales."
                : "Data collected on this site (name, email, phone, pickup and drop-off addresses) is used exclusively for processing your taxi bookings and managing your account. This data is never sold, traded, or transferred to third parties for commercial purposes."}
            </p>

            <h3 className="text-base font-semibold mb-2 mt-4">
              {isFr ? "4.1 Responsable du traitement" : "4.1 Data Controller"}
            </h3>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "Le responsable du traitement des données est Radif Partners, joignable à l'adresse contact@taxineo.fr. Compte tenu de la nature du site et de l'absence de traitement à grande échelle de données sensibles, la désignation d'un Délégué à la Protection des Données (DPO) n'est pas légalement requise au titre de l'article 37 du RGPD."
                : "The data controller is Radif Partners, reachable at contact@taxineo.fr. Given the nature of the website and the absence of large-scale processing of sensitive data, the appointment of a Data Protection Officer (DPO) is not legally required under Article 37 of the GDPR."}
            </p>

            <h3 className="text-base font-semibold mb-2 mt-4">
              {isFr ? "4.2 Base légale du traitement" : "4.2 Legal Basis"}
            </h3>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "Le traitement des données repose sur les bases légales suivantes au titre de l'article 6 du RGPD : la nécessité contractuelle (Art. 6(1)(b)) pour le traitement des réservations, et l'intérêt légitime (Art. 6(1)(f)) pour la mesure anonyme de la stabilité du site, sa sécurité et les fichiers journaux."
                : "Data processing is based on the following legal bases under Article 6 of the GDPR: contractual necessity (Art. 6(1)(b)) for processing bookings, and legitimate interest (Art. 6(1)(f)) for the anonymous stability check, site security and server log files."}
            </p>

            <h3 className="text-base font-semibold mb-2 mt-4">
              {isFr ? "4.3 Durée de conservation" : "4.3 Data Retention"}
            </h3>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "Les données de réservation sont conservées pendant la durée nécessaire à l'exécution du service, puis archivées conformément aux obligations légales. Les données de contact sont conservées pendant 3 ans à compter du dernier contact. Les fichiers journaux sont automatiquement supprimés après 30 jours."
                : "Booking data is retained for the duration necessary to perform the service, then archived in accordance with legal obligations. Contact data is retained for 3 years from last contact. Server log files are automatically deleted after 30 days."}
            </p>

            <h3 className="text-base font-semibold mb-2 mt-4">
              {isFr ? "4.4 Vos droits RGPD" : "4.4 Your GDPR Rights"}
            </h3>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "Conformément au RGPD, vous disposez des droits suivants : droit d'accès (Art. 15), droit de rectification (Art. 16), droit à l'effacement (Art. 17), droit à la limitation du traitement (Art. 18), droit à la portabilité (Art. 20), droit d'opposition (Art. 21) et droit d'introduire une réclamation auprès d'une autorité de contrôle (Art. 77)."
                : "Under the GDPR, you have the following rights: right of access (Art. 15), right to rectification (Art. 16), right to erasure (Art. 17), right to restriction of processing (Art. 18), right to data portability (Art. 20), right to object (Art. 21), and right to lodge a complaint with a supervisory authority (Art. 77)."}
            </p>
            <p className="text-sm text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Pour exercer vos droits, contactez-nous à : contact@taxineo.fr. Nous nous engageons à répondre dans un délai de 30 jours. Vous disposez également du droit de déposer une réclamation auprès de la CNIL (Commission Nationale de l'Informatique et des Libertés) : www.cnil.fr"
                : "To exercise your rights, contact us at: contact@taxineo.fr. We undertake to respond within 30 days. You also have the right to lodge a complaint with the CNIL (French data protection authority): www.cnil.fr"}
            </p>
          </section>

          {/* Cookies */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr ? "5. Cookies" : "5. Cookies"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "La consultation du site dépose deux cookies de mesure d'audience Google Analytics (_ga et _ga_2Z22GS67QY, 13 mois au plus), sans publicité, fournis par Google Ireland Limited ; vous pouvez les bloquer dans votre navigateur ou avec le module tools.google.com/dlpage/gaoptout. Les utilisateurs qui se connectent à un compte reçoivent en plus un cookie de session strictement nécessaire, supprimé à la déconnexion."
                : "Browsing the site sets two Google Analytics audience measurement cookies (_ga and _ga_2Z22GS67QY, 13 months at most), with no advertising, provided by Google Ireland Limited; you can block them in your browser or with the tools.google.com/dlpage/gaoptout add-on. Users who sign in to an account also receive a strictly necessary session cookie, removed when they sign out."}
            </p>
            <p className="text-sm text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "La stabilité des pages est suivie de façon anonyme avec Microsoft Clarity en mode sans cookie, contenu des pages et saisies masqués. Le détail figure dans la politique de confidentialité."
                : "Page stability is monitored anonymously with Microsoft Clarity in its cookie-free mode, with page content and inputs masked. Details are in the privacy policy."}
            </p>
          </section>

          {/* Sous-traitants */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr ? "6. Sous-traitants" : "6. Data Processors"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "Les sous-traitants suivants peuvent traiter des données pour notre compte :"
                : "The following processors may handle data on our behalf:"}
            </p>
            <ul className="text-sm text-neutral-600 font-light leading-relaxed list-disc pl-6 space-y-1">
              <li>
                <strong>Vercel Inc.</strong> &mdash; {isFr ? "Hébergement du site (États-Unis, clauses contractuelles types UE)" : "Website hosting (United States, EU standard contractual clauses)"}
              </li>
              <li>
                <strong>Google Ireland Limited</strong> &mdash; {isFr ? "Google Analytics, mesure d'audience avec cookies, sans publicité (Irlande ; transfert possible à Google LLC sous Data Privacy Framework)" : "Google Analytics, audience measurement with cookies, no advertising (Ireland; possible transfer to Google LLC under the Data Privacy Framework)"}
              </li>
              <li>
                <strong>Microsoft Ireland Operations Limited</strong> &mdash; {isFr ? "Microsoft Clarity sans cookie, mesure anonyme de la stabilité (Irlande)" : "Cookie-free Microsoft Clarity, anonymous stability check (Ireland)"}
              </li>
              <li>
                <strong>Resend</strong> &mdash; {isFr ? "Envoi des e-mails de confirmation (États-Unis, clauses contractuelles types UE)" : "Confirmation emails (United States, EU standard contractual clauses)"}
              </li>
              <li>
                <strong>Supabase, Inc.</strong> &mdash; {isFr ? "Base de données des comptes et des réservations (serveurs en Irlande)" : "Accounts and bookings database (servers in Ireland)"}
              </li>
              <li>
                <strong>Google Ireland Limited</strong> &mdash; {isFr ? "Saisie assistée des adresses et calcul d'itinéraire (Google Maps)" : "Address suggestions and route calculation (Google Maps)"}
              </li>
              <li>
                <strong>Apple Inc.</strong> &mdash; {isFr ? "Notifications de l'app iPhone (Apple Push Notification service)" : "iPhone app notifications (Apple Push Notification service)"}
              </li>
              <li>
                <strong>Google Ireland Limited</strong> &mdash; {isFr ? "Notifications de l'app Android (Firebase Cloud Messaging)" : "Android app notifications (Firebase Cloud Messaging)"}
              </li>
              <li>
                <strong>Cloudflare, Inc.</strong> &mdash; {isFr ? "Contrôle anti-robot Turnstile sur les formulaires (États-Unis, clauses contractuelles types UE)" : "Turnstile anti-bot check on forms (United States, EU standard contractual clauses)"}
              </li>
            </ul>
          </section>

          {/* Conditions d'utilisation */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr
                ? "7. Conditions d'utilisation"
                : "7. Terms of Use"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "TaxiNeo est une plateforme de mise en relation entre passagers et chauffeurs de taxi agréés. Les chauffeurs exercent en tant que professionnels indépendants titulaires d'une licence de taxi."
                : "TaxiNeo is a platform connecting passengers with licensed taxi drivers. Drivers operate as independent professionals holding a taxi license."}
            </p>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "Les prix affichés sont des prix fixes, convenus avant la réservation. Ils incluent la prise en charge, le trajet et les péages éventuels sauf indication contraire."
                : "Displayed prices are fixed prices, agreed upon before booking. They include pickup, the journey and any tolls unless otherwise stated."}
            </p>
            <p className="text-sm text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "L'utilisation du site implique l'acceptation pleine et entière des présentes conditions. L'utilisateur s'engage à utiliser le site conformément à sa destination et aux réglementations en vigueur."
                : "Use of the site implies full acceptance of these terms. Users agree to use the site in accordance with its intended purpose and applicable regulations."}
            </p>
            <p id="contenus" className="text-sm text-neutral-600 font-light leading-relaxed mt-3">
              {isFr
                ? "Contenus et comportements : aucune tolérance n'est accordée aux contenus choquants ou injurieux (photo, présentation, messages) ni aux comportements abusifs, menaçants ou discriminatoires. Chacun peut signaler un chauffeur (lien « Signaler » de son profil et de chaque course) ; une organisation ou un chauffeur connecté peut aussi le bloquer. Notre équipe examine chaque signalement sous 2 heures, retiré le contenu en cause et peut suspendre le compte concerné. En cas d'urgence, appelez le 17 ou le 112."
                : "Content and conduct: there is no tolerance for objectionable or abusive content (photo, profile text, messages) or for abusive, threatening or discriminatory behaviour. Anyone can report a driver (\"Report\" link on their profile and on each ride); a signed-in organisation or driver can also block them. Our team reviews every report within 2 hours, removes the content concerned and can suspend the account. In an emergency, call 17 or 112."}
            </p>
          </section>

          {/* Responsabilite */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr ? "8. Limitation de responsabilité" : "8. Limitation of Liability"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed mb-3">
              {isFr
                ? "TaxiNeo s'efforce de fournir des informations exactes et à jour. Toutefois, nous ne pouvons garantir l'exactitude ou l'exhaustivité des informations publiées sur le site. Les estimations de prix sont fournies à titre indicatif et peuvent varier en fonction des conditions de circulation, des déviations et des événements imprévus."
                : "TaxiNeo strives to provide accurate and up-to-date information. However, we cannot guarantee the accuracy or completeness of information published on the site. Price estimates are provided for guidance and may vary depending on traffic conditions, detours, and unforeseen events."}
            </p>
            <p className="text-sm text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "TaxiNeo ne saurait être tenu responsable des dommages directs ou indirects résultant de l'utilisation du site, y compris la perte de données, les interruptions de service ou les dommages aux équipements des utilisateurs. Le site est fourni \"en l'état\" sans garantie d'aucune sorte."
                : "TaxiNeo shall not be held liable for any direct or indirect damages resulting from the use of the site, including data loss, service interruptions, or damages to user equipment. The site is provided \"as is\" without warranties of any kind."}
            </p>
          </section>

          {/* Liens externes */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr ? "9. Liens externes" : "9. External Links"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Le site peut contenir des liens vers des sites externes. L'éditeur n'exerce aucun contrôle sur le contenu de ces sites tiers et décline toute responsabilité quant à leur contenu, leurs pratiques de confidentialité ou leur disponibilité."
                : "The site may contain links to external websites. The publisher has no control over the content of these third-party sites and disclaims all responsibility for their content, privacy practices, or availability."}
            </p>
          </section>

          {/* Droit applicable */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr ? "10. Droit applicable" : "10. Applicable Law"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Les présentes mentions légales sont soumises au droit français. En cas de litige, une solution amiable sera recherchée préalablement à toute action judiciaire. À défaut, les tribunaux français seront seuls compétents. La nullité éventuelle d'une clause n'affectera pas les dispositions restantes."
                : "These legal notices are subject to French law. In the event of a dispute, an amicable resolution will be sought before any legal action. Failing that, the French courts shall have sole jurisdiction. The potential invalidity of any clause shall not affect the remaining provisions."}
            </p>
          </section>

          {/* Contact */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">
              {isFr ? "11. Contact" : "11. Contact"}
            </h2>
            <p className="text-sm text-neutral-600 font-light leading-relaxed">
              {isFr
                ? "Pour toute question relative aux présentes mentions légales, contactez-nous à :"
                : "For any questions regarding these legal notices, contact us at:"}
              <br />
              <a href="mailto:contact@taxineo.fr" className="underline">
                contact@taxineo.fr
              </a>
              <br />
              <a href="tel:+33759592934" className="underline">
                07 59 59 29 34
              </a>
            </p>
          </section>

          <p className="text-xs text-neutral-400 font-light mt-12">
            {isFr
              ? "Dernière mise à jour : octobre 2026"
              : "Last updated: October 2026"}
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
