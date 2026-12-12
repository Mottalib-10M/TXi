/**
 * Annulation en ligne par le client (src/lib/booking-link.ts, canClientCancel) :
 * demande en attente à tout moment, course acceptée jusqu'à 6 h avant. Lancer : npm run test:unit
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { canClientCancel } from "../src/lib/booking-link";

const now = Date.parse("2026-12-12T10:00:00Z");
const inH = (h: number) => new Date(now + h * 3600_000);

test("course acceptée : annulable à 6 h ou plus, pas en dessous", () => {
  assert.equal(canClientCancel({ status: "ACCEPTED", requestedDate: inH(6) }, now), true);
  assert.equal(canClientCancel({ status: "ACCEPTED", requestedDate: inH(5.99) }, now), false);
});

test("demande en attente : annulable même à moins de 6 h", () => {
  assert.equal(canClientCancel({ status: "PENDING", requestedDate: inH(1) }, now), true);
});

test("course terminée, refusée ou déjà annulée : jamais", () => {
  for (const status of ["COMPLETED", "REJECTED", "CANCELLED"]) {
    assert.equal(canClientCancel({ status, requestedDate: inH(48) }, now), false);
  }
});
