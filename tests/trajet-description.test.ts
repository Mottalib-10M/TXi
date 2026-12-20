/**
 * Pages trajet : la description ne laisse jamais passer une valeur manquante (« en undefined min »,
 * relevé du 2026-10-03 puis avis du testeur du 2026-12-19), et le formulaire prérempli reçoit des
 * coordonnées plausibles pour les deux villes.
 * Lancer : npm run test:unit
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { trajets } from "../src/data/trajets";
import { descriptionTrajet } from "../src/lib/seo-trajet";

test("aucune description de trajet ne contient « undefined », « NaN » ou « null »", () => {
  for (const t of trajets) for (const loc of ["fr", "en"] as const) {
    assert.doesNotMatch(descriptionTrajet(t, loc), /undefined|NaN|\bnull\b/, `${t.slug} (${loc})`);
  }
});

test("coordonnées de préremplissage : absentes ou plausibles (Europe), jamais à zéro", () => {
  for (const t of trajets) for (const [lat, lng] of [[t.fromLat, t.fromLng], [t.toLat, t.toLng]]) {
    if (lat === undefined && lng === undefined) continue;
    assert.ok(lat! > 35 && lat! < 60 && lng! > -10 && lng! < 20, `${t.slug} : ${lat}, ${lng}`);
  }
});
