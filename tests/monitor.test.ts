/**
 * Suivi des erreurs (src/lib/monitor.ts) : rien de personnel ne part vers PostHog. Lancer : npm run test:unit
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { scrub } from "../src/lib/monitor";

test("e-mails et téléphones masqués, le reste lisible", () => {
  assert.equal(scrub("Échec envoi à jean.dupont+x@gmail.com"), "Échec envoi à [email]");
  assert.equal(scrub("SMS refusé pour +33 7 59 59 29 34"), "SMS refusé pour [tel]");
  assert.equal(scrub("appel 06.12.34.56.78 ok"), "appel [tel] ok");
  assert.equal(scrub("Booking #A1B2 introuvable (code 404)"), "Booking #A1B2 introuvable (code 404)");
});

test("coupé à 300 caractères", () => {
  assert.equal(scrub("x".repeat(1000)).length, 300);
});
