// Page /chauffeur (cartes de visite avec QR code) : un seul texte pour toutes les versions.
// Chaque promesse renvoie à ce que fait le produit (voir les commentaires) ; rien d'inventé.
import type { Metadata } from "next";

export const SIGNUP_HREF = "/inscription?type=driver";

export const hero = {
  kicker: "Pour les chauffeurs de taxi",
  title: "Sachez quand les trains arrivent. Soyez à la gare quand les clients sortent.",
  subtitle: "TaxiNeo vous montre les arrivées de votre gare, vous prévient des pics de voyageurs et vous envoie des courses. Gratuit, sans exclusivité.",
  cta: "Devenir taxi partenaire",
  ctaNote: "Inscription gratuite · quelques minutes",
};

// 1. platformRidesFilter (src/lib/driver-verification.ts) : recherche, organisations, taxi partagé, courses transmises.
// 2. /api/taxis + /taxi/[slug] : fiche publique et réservation directe.
// 3. src/lib/radar.ts, radar-events.ts, cron radar-alerts.
export const reasons = [
  {
    icon: "solar:route-linear",
    title: "Recevez des clients",
    text: "Les réservations faites sur TaxiNeo près de chez vous, celles des hôtels et entreprises clientes, et les courses que des collègues vous transmettent. Vous acceptez seulement celles qui vous conviennent.",
  },
  {
    icon: "solar:map-point-search-linear",
    title: "Soyez référencé",
    text: "Votre fiche (photo, véhicule, zone) apparaît quand un client cherche un taxi dans votre secteur. Il vous réserve directement, en ligne.",
  },
  {
    icon: "solar:radar-2-linear",
    title: "Le Radar des trains",
    text: "Les arrivées des 3 prochaines heures dans vos gares, avec les trains en retard ou supprimés en direct (SNCF). Le Radar signale les moments de forte demande probable et vous alerte sur votre téléphone.",
  },
];

export const tools = [
  { icon: "solar:radar-2-linear", title: "Radar gares et évènements", text: "Trains, mais aussi matchs, concerts et salons dans les grandes salles près de vous." },
  { icon: "solar:qr-code-linear", title: "Carte de visite avec QR code", text: "En PDF, prête à imprimer. Vos clients scannent et vous réservent." },
  { icon: "solar:clipboard-list-linear", title: "Tableau de bord des courses", text: "Acceptez ou refusez en un geste, suivez vos courses." },
  { icon: "solar:calendar-linear", title: "Agenda synchronisé", text: "Vos courses dans Google Agenda, Outlook ou Apple Calendrier." },
  { icon: "solar:hand-money-linear", title: "Transmettre une course", text: "Indisponible ? Passez la course à un collègue et gardez une commission." },
  { icon: "solar:users-group-rounded-linear", title: "Taxi partagé", text: "Proposez des places sur un trajet et remplissez votre taxi." },
];

// src/lib/radar.ts (zoneStations : gares triées de la plus proche ; forte demande 15 à 75 min avant)
// et cron radar-alerts (toutes les 5 min, push iPhone et Android via src/lib/push.ts, radarMaxPerDay).
export const app = {
  kicker: "Dans l'app TaxiNeo",
  title: "Le bon moment pour aller à votre gare, et l'alerte quand il arrive",
  points: [
    { icon: "solar:map-point-linear", title: "Votre gare la plus proche en premier", text: "Le Radar suit les gares de votre zone, de la plus proche à la plus lointaine. Ajoutez ou retirez celles que vous voulez." },
    { icon: "solar:clock-circle-linear", title: "Les meilleurs moments, à l'avance", text: "Quand beaucoup plus de trains que d'habitude arrivent sur 30 minutes, le Radar vous le dit 15 à 75 minutes avant : le temps d'y aller." },
    { icon: "solar:bell-bing-linear", title: "Averti en temps réel", text: "Une notification sur votre téléphone (iPhone et Android) dès qu'un pic se prépare, qu'un train a un gros retard ou est supprimé. Vérifié toutes les 5 minutes, et vous choisissez combien d'alertes par jour." },
  ],
};

// Parcours réel : inscription → e-mail à confirmer (src/lib/auth.ts) → compte actif ;
// courses TaxiNeo après validation de la carte pro, « sous 24 h » (dashboard.cartePro.pendingBody24h).
export const steps = [
  { title: "Inscrivez-vous", text: "Nom, e-mail, ville et véhicule. C'est gratuit." },
  { title: "Confirmez votre e-mail", text: "Votre compte est actif : Radar, fiche et carte QR sont à vous tout de suite." },
  { title: "Envoyez votre carte professionnelle", text: "Après vérification, sous 24 h, vous recevez les courses TaxiNeo." },
];

export const faq = [
  {
    q: "Combien ça coûte ?",
    a: "Rien. L'inscription et les outils (Radar, fiche, carte QR, tableau de bord) sont gratuits, et aucune commission n'est prélevée sur vos courses : vos clients vous paient directement.",
    todo: null,
  },
  {
    q: "Suis-je engagé ?",
    a: "Non. Aucune exclusivité : vous gardez vos clients, votre centrale et vos autres applications, et vous n'acceptez que les courses qui vous conviennent. Vous pouvez supprimer votre compte à tout moment.",
    todo: null,
  },
  {
    q: "En combien de temps suis-je actif ?",
    a: "Dès que vous confirmez votre e-mail pour le Radar, votre fiche et votre carte QR. Pour recevoir les courses TaxiNeo, comptez 24 h après l'envoi de votre carte professionnelle.",
    todo: null,
  },
];

export const bottom = {
  title: "Prêt à rouler avec nous ?",
  text: "Inscription gratuite, sans exclusivité.",
};

export const META = {
  title: "Taxi partenaire TaxiNeo : plus de courses, inscription gratuite",
  description: "Chauffeur de taxi ? Recevez des courses, soyez référencé et suivez les arrivées de trains dans vos gares avec le Radar. Inscription gratuite, sans exclusivité.",
};

export function chauffeurMetadata(path: string, preview: boolean): Metadata {
  const url = `https://www.taxineo.fr${path}`;
  return {
    title: { absolute: META.title },
    description: META.description,
    alternates: { canonical: url },
    openGraph: {
      title: META.title,
      description: META.description,
      url,
      siteName: "TaxiNeo",
      type: "website",
      locale: "fr_FR",
      images: [{ url: "https://www.taxineo.fr/opengraph-image", width: 1200, height: 630, alt: META.title }],
    },
    ...(preview ? { robots: { index: false, follow: false } } : {}),
  };
}
