import { readFileSync } from "node:fs";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: { ignoreBuildErrors: true },
  // src/instrumentation.ts : suivi des erreurs serveur (Next 14 demande ce drapeau).
  experimental: { instrumentationHook: true },
  eslint: { ignoreDuringBuilds: true },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async headers() {
    return [
      // Tout sauf /embed/... : ce widget est fait pour l'iframe des sites partenaires.
      {
        source: "/((?!embed/).*)",
        headers: [{ key: "X-Frame-Options", value: "DENY" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          // CSP report-only — monitors violations without blocking anything.
          // Review reports at /api/csp-report (or browser console) then promote to Content-Security-Policy.
          {
            key: "Content-Security-Policy-Report-Only",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://maps.googleapis.com https://challenges.cloudflare.com https://www.clarity.ms https://www.googletagmanager.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://res.cloudinary.com https://maps.googleapis.com https://maps.gstatic.com https://*.google.com https://*.googleusercontent.com https://www.google-analytics.com https://www.googletagmanager.com",
              "font-src 'self'",
              "connect-src 'self' https://maps.googleapis.com https://challenges.cloudflare.com https://api.resend.com https://*.upstash.io https://www.clarity.ms https://*.clarity.ms https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
              "frame-src https://challenges.cloudflare.com https://www.google.com",
              "object-src 'none'",
              "base-uri 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
  // Trajets decrits deux fois sous deux adresses : une seule reste (sitemap), l'autre redirige.
  async redirects() {
    const doublons = ["toulouse-perpignan", "rennes-saint-brieuc", "tours-chenonceau", "perpignan-narbonne"];
    // Rubriques supprimees lors de l'elagage (9da2169) : Google les explore encore et la
    // redirection /fr/... aboutissait sur une 404. Chaque ancienne adresse va vers la page vivante la plus proche.
    // Villes conservees (activeCitySlugs) : l'ancienne page va vers la page de la ville, les autres vers /villes.
    const bloc = readFileSync("./src/data/page-whitelists.ts", "utf8").match(/activeCitySlugs = new Set\(\[([\s\S]*?)\]\)/)[1];
    const villes = [...bloc.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    const rubriques = [
      ...villes.flatMap((v) => [
        [`/mise-a-disposition/${v}`, `/taxi-${v}`],
        [`/assistance/${v}`, `/taxi-${v}`],
      ]),
      ["/mise-a-disposition/:slug", "/villes"],
      ["/assistance/:slug", "/villes"],
      ["/autoroute/:slug", "/trajets"],
      ["/departement/:slug", "/villes"],
      ["/departements", "/villes"],
      ["/solutions/assistance-depannage", "/services"],
      ["/solutions/assistance/:path*", "/services"],
      ["/solutions/mise-a-disposition/:path*", "/services"],
      ["/solutions/hotel", "/services"],
      ["/solutions/hopital", "/solutions/taxi-medical"],
      ["/solutions/entreprise", "/services"],
      // Liens d'articles du blog qui pointaient vers /guides/<slug> au lieu de /guide/<slug>.
      ["/guides/:slug", "/guide/:slug"],
    ];
    return [
      ...doublons.flatMap((slug) => [
        { source: `/trajet/taxi-${slug}`, destination: `/trajet/${slug}`, permanent: true },
        { source: `/en/trajet/taxi-${slug}`, destination: `/en/trajet/${slug}`, permanent: true },
      ]),
      ...rubriques.flatMap(([source, destination]) => [
        { source, destination, permanent: true },
        { source: `/fr${source}`, destination, permanent: true },
        { source: `/en${source}`, destination: `/en${destination}`, permanent: true },
      ]),
    ];
  },
  async rewrites() {
    return [
      // Logo fallback — serve /apple-icon for legacy /logo.png references
      {
        source: "/logo.png",
        destination: "/apple-icon",
      },
      // French locale
      {
        source: "/fr/taxi-aeroport-:slug",
        destination: "/fr/aeroport/:slug",
      },
      {
        source: "/fr/taxi-gare-:slug",
        destination: "/fr/gare/:slug",
      },
      {
        source: "/fr/taxi-:slug((?!partage|vs-vtc|medical).*)",
        destination: "/fr/:slug",
      },
      // English locale
      {
        source: "/en/taxi-aeroport-:slug",
        destination: "/en/aeroport/:slug",
      },
      {
        source: "/en/taxi-gare-:slug",
        destination: "/en/gare/:slug",
      },
      {
        source: "/en/taxi-:slug((?!partage|vs-vtc|medical).*)",
        destination: "/en/:slug",
      },
      // No prefix (fallback)
      {
        source: "/taxi-aeroport-:slug",
        destination: "/aeroport/:slug",
      },
      {
        source: "/taxi-gare-:slug",
        destination: "/gare/:slug",
      },
      {
        source: "/taxi-:slug((?!partage|vs-vtc|medical).*)",
        destination: "/:slug",
      },
    ];
  },
};

export default withNextIntl(nextConfig);
