"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { PlacesAutocomplete } from "./PlacesAutocomplete";
import { emailError, phoneError, isValidEmail, formatPrice } from "@/lib/validation";
import { trackSearch, trackViewResults, trackSearchHasResults, trackSearchNoResults, trackSelectTaxi, trackBeginBooking, trackBookingComplete, trackContactRequest, trackError } from "@/lib/analytics";

import TurnstileWidget from "@/components/TurnstileWidget";
import { NATIONAL_TARIFFS } from "@/data/departmental-tariffs";

interface TaxiResult {
  id: string;
  firstName: string;
  lastName: string;
  companyName: string | null;
  slug: string;
  photoUrl: string | null;
  vehicleBrand: string | null;
  vehicleModel: string | null;
  zoneAddress: string | null;
  baseFare: number;
  pricePerKm: number;
  minimumFare: number;
  estimatedPrice?: number;
  distance?: number;
}

// variant « app » (page /app, celle de l'application) : le prix se calcule dès que
// les deux adresses sont posées, le meilleur taxi s'affiche en grand avec un seul
// bouton, les autres restent à un appui. Les pages publiques gardent le défaut.
// prefill (pages trajet) : départ et arrivée du trajet déjà posés, avec leurs coordonnées. Rien n'est
// lancé d'office hors variant « app » : le visiteur précise son adresse ou appuie lui-même sur le bouton.
export interface BookingPrefill { from: string; fromLat: number; fromLng: number; to: string; toLat: number; toLng: number }
export function BookingForm({ variant = "default", prefill }: { variant?: "default" | "app"; prefill?: BookingPrefill } = {}) {
  const isApp = variant === "app";
  const t = useTranslations("booking");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const { data: session } = useSession();
  const [departure, setDeparture] = useState(prefill?.from ?? "");
  const [departureLat, setDepartureLat] = useState<number | undefined>(prefill?.fromLat);
  const [departureLng, setDepartureLng] = useState<number | undefined>(prefill?.fromLng);
  const [arrival, setArrival] = useState(prefill?.to ?? "");
  const [arrivalLat, setArrivalLat] = useState<number | undefined>(prefill?.toLat);
  const [arrivalLng, setArrivalLng] = useState<number | undefined>(prefill?.toLng);
  const [passengers, setPassengers] = useState(1);
  const [scheduleLater, setScheduleLater] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [results, setResults] = useState<TaxiResult[]>([]);
  // Forfait réglementé Paris ↔ CDG / Orly renvoyé par /api/taxis (src/lib/forfait-aeroport.ts).
  const [forfait, setForfait] = useState<{ aeroport: "CDG" | "ORY"; rive: "droite" | "gauche"; forfait: number; supplement: number; reservation: "immediate" | "avance"; total: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"search" | "results" | "booking">("search");
  const [selectedTaxi, setSelectedTaxi] = useState<TaxiResult | null>(null);
  const [showAllTaxis, setShowAllTaxis] = useState(false);

  // Client info
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientComments, setClientComments] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Contact request (no drivers available)
  const [contactSent, setContactSent] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactError, setContactError] = useState(false);

  // Anti-bot
  const [turnstileToken, setTurnstileToken] = useState("");
  const [hp, setHp] = useState("");

  const isLoggedIn = Boolean(session?.user?.email);

  // Pre-fill client info from session + fetch phone
  useEffect(() => {
    if (session?.user) {
      if (session.user.name) setClientName(session.user.name);
      if (session.user.email) setClientEmail(session.user.email);

      // Fetch phone from profile
      const role = (session.user as { role?: string }).role;
      const endpoint = role === "organization" ? "/api/org/profile" : "/api/driver/profile";
      fetch(endpoint)
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data?.phone) setClientPhone(data.phone);
        })
        .catch(() => {});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // App : recherche lancée d'office quand départ et arrivée sont choisis dans la liste.
  useEffect(() => {
    if (!isApp || step !== "search" || !departureLat || !arrivalLat) return;
    const timer = setTimeout(() => searchTaxis(), 300);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isApp, departureLat, departureLng, arrivalLat, arrivalLng]);

  async function searchTaxis() {
    if (!departure || !arrival || !departureLat || !departureLng || !arrivalLat || !arrivalLng) return;
    setLoading(true);

    try {
      const params = new URLSearchParams();
      if (departureLat) params.set("departureLat", departureLat.toString());
      if (departureLng) params.set("departureLng", departureLng.toString());
      if (arrivalLat) params.set("arrivalLat", arrivalLat.toString());
      if (arrivalLng) params.set("arrivalLng", arrivalLng.toString());
      const requestedTime = scheduleLater && scheduledDate
        ? new Date(scheduledDate).toISOString()
        : new Date().toISOString();
      params.set("requestedTime", requestedTime);

      trackSearch({ departure, arrival, passengers });
      const res = await fetch(`/api/taxis?${params}`);
      const data = await res.json();
      const drivers = data.drivers || [];
      const tripDuration = data.tripDuration || 0;
      setResults(drivers);
      setForfait(data.forfait ?? null);
      setShowAllTaxis(false);
      setStep("results");
      trackViewResults({ departure, arrival, resultCount: drivers.length });
      if (drivers.length > 0) {
        trackSearchHasResults({ departure, arrival, resultCount: drivers.length });
      } else {
        trackSearchNoResults({ departure, arrival });
      }

      // Notify HeroIllustration with real data
      if (drivers.length > 0) {
        const first = drivers[0];
        window.dispatchEvent(new CustomEvent("booking-results", {
          detail: {
            departure,
            arrival,
            tripDuration,
            price: first.estimatedPrice,
            driverName: first.companyName || `${first.firstName} ${first.lastName ? first.lastName.charAt(0) + "." : ""}`.trim(),
            driverPhoto: first.photoUrl,
          }
        }));
      }
    } catch {
      trackError({ errorType: "search_failed", context: "booking_search" });
    } finally {
      setLoading(false);
    }
  }

  function chooseTaxi(taxi: TaxiResult) {
    trackSelectTaxi({ driverName: `${taxi.firstName} ${taxi.lastName}`, price: taxi.estimatedPrice, slug: taxi.slug });
    trackBeginBooking({ driverName: `${taxi.firstName} ${taxi.lastName}`, departure, arrival, price: taxi.estimatedPrice });
    setSelectedTaxi(taxi);
    setStep("booking");
  }

  const best = results[0];

  // Texte tapé sans adresse choisie dans la liste, ou un seul des deux lieux posé.
  const searchHint =
    departure && !departureLat ? t("pickFromList", { field: t("departurePlaceholder") })
    : arrival && !arrivalLat ? t("pickFromList", { field: t("destinationPlaceholder") })
    : departure && !arrival ? t("fillOther", { field: t("destinationPlaceholder") })
    : arrival && !departure ? t("fillOther", { field: t("departurePlaceholder") })
    : "";

  async function handleBooking() {
    if (!selectedTaxi || !clientName || !clientEmail) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          clientPhone,
          clientComments,
          departureName: departure,
          departureLat: departureLat || 0,
          departureLng: departureLng || 0,
          arrivalName: arrival,
          arrivalLat: arrivalLat || 0,
          arrivalLng: arrivalLng || 0,
          requestedDate: scheduleLater && scheduledDate
            ? new Date(scheduledDate).toISOString()
            : new Date().toISOString(),
          passengerCount: passengers,
          driverId: selectedTaxi.id,
          estimatedPrice: selectedTaxi.estimatedPrice,
          source: "LANDING",
          locale,
          turnstileToken,
          _hp: hp,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        trackBookingComplete({ reference: data.reference, price: selectedTaxi.estimatedPrice, driverName: `${selectedTaxi.firstName} ${selectedTaxi.lastName}`, source: "landing" });
        router.push(`/confirmation?ref=${data.reference}` as never);
      }
    } catch {
      trackError({ errorType: "booking_failed", context: "booking_confirm" });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleContactRequest() {
    if (!clientName || !clientEmail || !clientPhone) return;
    setContactSubmitting(true);
    setContactError(false);

    try {
      const res = await fetch("/api/contact-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          clientPhone,
          departure,
          arrival,
          departureLat: departureLat ?? 0,
          departureLng: departureLng ?? 0,
          arrivalLat: arrivalLat ?? 0,
          arrivalLng: arrivalLng ?? 0,
          scheduledDate: scheduleLater && scheduledDate
            ? new Date(scheduledDate).toISOString()
            : undefined,
          passengers,
          locale,
          turnstileToken,
          _hp: hp,
        }),
      });

      if (res.ok) {
        setContactSent(true);
        trackContactRequest({ departure, arrival, passengers });
      } else {
        setContactError(true);
        trackError({ errorType: "contact_request_failed", context: "booking_contact" });
      }
    } catch {
      setContactError(true);
      trackError({ errorType: "contact_request_failed", context: "booking_contact" });
    } finally {
      setContactSubmitting(false);
    }
  }

  return (
    // RECETTE §5 (2026-10-11) : le simulateur est un <form> ; les tarifs s'affichent
    // à la place des champs, dans la même carte : c'est le bloc du résultat.
    <form
      noValidate
      onSubmit={(e) => { e.preventDefault(); if (step === "search") searchTaxis(); }}
      className="bg-white border border-neutral-200 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] p-4 md:p-6 overflow-hidden max-w-full"
    >
      <div data-resultat aria-live="polite">
      {step === "search" && (
        <>
          {/* §8.4 (2026-10-15) : plus de date en haut de page ; l'année des
              tarifs réglementés se lit près du simulateur. */}
          <div className="flex items-baseline justify-between gap-3 mb-5">
            <h2 className="text-lg font-semibold tracking-tight">
              {t("title")}
            </h2>
            {!isApp && (
              <span className="text-xs text-neutral-500 font-light whitespace-nowrap">
                {locale === "en" ? `${NATIONAL_TARIFFS.year} fares` : `Tarifs ${NATIONAL_TARIFFS.year}`}
              </span>
            )}
          </div>

          <div className="relative space-y-3">
            <div className="absolute left-[1.15rem] top-6 bottom-6 w-0.5 bg-neutral-200 z-0" />

            <PlacesAutocomplete
              placeholder={t("departurePlaceholder")}
              value={departure}
              onChange={(val, lat, lng) => {
                setDeparture(val);
                setDepartureLat(lat);
                setDepartureLng(lng);
              }}
              icon="solar:record-circle-linear"
              showGeolocation
              inputId="departure-input"
            />

            <button
              type="button"
              onClick={() => {
                setDeparture(arrival);
                setDepartureLat(arrivalLat);
                setDepartureLng(arrivalLng);
                setArrival(departure);
                setArrivalLat(departureLat);
                setArrivalLng(departureLng);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white border border-neutral-200 rounded-full flex items-center justify-center hover:bg-neutral-50 hover:border-neutral-400 transition-all shadow-sm"
              title={t("swapTooltip")}
              aria-label={t("swapTooltip")}
            >
              <Icon icon="solar:sort-vertical-linear" className="text-neutral-500 text-base" />
            </button>

            <PlacesAutocomplete
              placeholder={t("destinationPlaceholder")}
              value={arrival}
              onChange={(val, lat, lng) => {
                setArrival(val);
                setArrivalLat(lat);
                setArrivalLng(lng);
              }}
              icon="solar:map-point-linear"
            />
          </div>

          <div className="flex gap-3 mt-4">
            <button
              type="button"
              onClick={() => setScheduleLater(!scheduleLater)}
              className={`flex-1 flex items-center justify-center gap-2 border rounded-xl py-3 transition-colors ${
                scheduleLater
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-neutral-50 border-neutral-200 hover:bg-neutral-100"
              }`}
            >
              <Icon icon="solar:clock-circle-linear" className={scheduleLater ? "text-white" : "text-neutral-600"} />
              <span className="text-sm font-medium">
                {scheduleLater ? t("scheduled") : t("now")}
              </span>
              <Icon icon="solar:alt-arrow-down-linear" className={scheduleLater ? "text-neutral-300" : "text-neutral-400"} />
            </button>

            <div className="w-24 flex items-center justify-center gap-2 bg-neutral-50 border border-neutral-200 rounded-xl py-3">
              <button
                type="button"
                onClick={() => setPassengers(Math.max(1, passengers - 1))}
                className="text-neutral-500 hover:text-neutral-900"
                aria-label={t("removePassenger")}
              >
                <Icon icon="solar:minus-circle-linear" />
              </button>
              <span className="text-sm font-medium">{passengers}</span>
              <button
                type="button"
                onClick={() => setPassengers(Math.min(8, passengers + 1))}
                className="text-neutral-500 hover:text-neutral-900"
                aria-label={t("addPassenger")}
              >
                <Icon icon="solar:add-circle-linear" />
              </button>
            </div>
          </div>

          {scheduleLater && (
            <div className="mt-3 w-full">
              <div className="relative w-full">
                <Icon
                  icon="solar:calendar-linear"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 text-lg z-10 pointer-events-none"
                />
                <input
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  onClick={(e) => (e.target as HTMLInputElement).showPicker()}
                  min={new Date().toISOString().slice(0, 16)}
                  className="block w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all cursor-pointer"
                  style={{ WebkitAppearance: "none", MozAppearance: "none" }}
                />
              </div>
              {!scheduledDate && (
                <p className="text-xs text-neutral-400 mt-1.5 ml-1">
                  {t("selectDateTime")}
                </p>
              )}
            </div>
          )}

          {/* Bouton grisé : dire pourquoi. N'apparaît qu'après une saisie : rien de plus dans le texte affiché au chargement. */}
          {searchHint && (
            <p id="booking-search-hint" role="status" className="text-xs text-neutral-600 mt-4 -mb-2 ml-1">
              {searchHint}
            </p>
          )}

          <button
            type="submit"
            aria-describedby={searchHint ? "booking-search-hint" : undefined}
            disabled={!departure || !arrival || !departureLat || !arrivalLat || loading}
            className="w-full mt-6 bg-neutral-950 text-white rounded-xl py-4 text-sm font-medium hover:bg-neutral-800 transition-colors focus:ring-4 focus:ring-neutral-200 btn-lift disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t("searching") : t("seePrices")}
          </button>
        </>
      )}

      {step === "results" && (
        <>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold tracking-tight">
              {t("availableTaxis")}
            </h2>
            <button type="button"
              onClick={() => { setStep("search"); setContactSent(false); }}
              className="text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              {tc("edit")}
            </button>
          </div>

          <div className="text-xs text-neutral-500 mb-4 space-y-1">
            <div className="flex items-start gap-2">
              <Icon icon="solar:map-point-linear" className="text-neutral-400 shrink-0 mt-0.5" />
              <span className="break-words min-w-0 break-all">{departure} → {arrival}</span>
            </div>
            <div className="flex items-center gap-2 pl-[18px]">
              <Icon icon="solar:clock-circle-linear" className="text-neutral-400 shrink-0" />
              <span>
                {scheduleLater && scheduledDate
                  ? new Date(scheduledDate).toLocaleDateString(locale === "en" ? "en-US" : "fr-FR", { weekday: "short", day: "numeric", month: "long" }) +
                    (locale === "en" ? " at " : " à ") +
                    new Date(scheduledDate).toLocaleTimeString(locale === "en" ? "en-US" : "fr-FR", { hour: "2-digit", minute: "2-digit" })
                  : t("now")}
              </span>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="py-4">
              {contactSent ? (
                <div className="text-center py-6">
                  <Icon icon="solar:check-circle-bold" className="text-4xl text-green-500 mx-auto mb-3" />
                  <p className="text-sm font-medium text-neutral-900 mb-1">
                    {t("contactRequestSent")}
                  </p>
                  <p className="text-xs text-neutral-500 font-light">
                    {t("driverWillContact")}
                  </p>
                </div>
              ) : (
                <>
                  <div className="text-center mb-4">
                    <Icon icon="solar:car-linear" className="text-3xl text-neutral-300 mx-auto mb-2" />
                    <p className="text-sm text-neutral-500 font-light mb-1">
                      {t("noTaxisAvailable")}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {t("leaveYourDetails")}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <input
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={t("fullName")}
                      className="w-full bg-neutral-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all"
                    />
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder={t("yourPhone")}
                      className={`w-full bg-neutral-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all ${phoneError(clientPhone) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`}
                    />
                    {phoneError(clientPhone) && (
                      <p className="text-xs text-red-500 -mt-2">{phoneError(clientPhone)}</p>
                    )}
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder={t("yourEmail")}
                      className={`w-full bg-neutral-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all ${emailError(clientEmail) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`}
                    />
                    {emailError(clientEmail) && (
                      <p className="text-xs text-red-500 -mt-2">{emailError(clientEmail)}</p>
                    )}
                  </div>
                  <TurnstileWidget onToken={setTurnstileToken} />
                  <button type="button"
                    onClick={handleContactRequest}
                    disabled={!clientName || !clientEmail || !clientPhone || !isValidEmail(clientEmail) || !!phoneError(clientPhone) || contactSubmitting}
                    className="w-full mt-4 bg-neutral-950 text-white rounded-xl py-3.5 text-sm font-medium hover:bg-neutral-800 transition-colors btn-lift disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {contactSubmitting ? t("sending") : t("sendContactRequest")}
                  </button>
                  {contactError && (
                    <p className="text-xs text-red-500 text-center mt-2">
                      {t("contactRequestError")}
                    </p>
                  )}
                </>
              )}
            </div>
          ) : (
            <>
              {isApp && best && (
                <div className="bg-neutral-950 text-white rounded-2xl p-5 mb-3">
                  <div className="flex items-baseline justify-between gap-3 text-xs text-neutral-400">
                    <span>{t("appGuaranteedPrice")}</span>
                    {best.distance != null && <span>{t("appDistance", { km: Math.max(1, Math.round(best.distance)) })}</span>}
                  </div>
                  <p className="text-5xl font-extrabold tracking-tight leading-none mt-3">
                    {best.estimatedPrice ? formatPrice(best.estimatedPrice) : `${tc("from")} ${formatPrice(best.minimumFare)}`}
                  </p>
                  <div className="flex items-center gap-3 mt-4">
                    <div className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center overflow-hidden relative shrink-0">
                      {best.photoUrl ? (
                        <Image src={best.photoUrl} alt={best.firstName} fill sizes="40px" className="object-cover" />
                      ) : (
                        <Icon icon="solar:user-linear" className="text-neutral-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {best.companyName || `${best.firstName} ${best.lastName ? best.lastName.charAt(0) + "." : ""}`.trim()}
                      </p>
                      <p className="text-xs text-neutral-400 truncate">{best.vehicleBrand} {best.vehicleModel}</p>
                    </div>
                  </div>
                  <ul className="mt-4 space-y-1.5 text-sm text-neutral-200">
                    {[t("appPoint1"), t("appPoint2"), t("appPoint3")].map((point) => (
                      <li key={point} className="flex items-center gap-2">
                        <Icon icon="solar:check-read-linear" className="text-amber-400 shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {isApp && best && (
                <button
                  type="button"
                  onClick={() => chooseTaxi(best)}
                  className="w-full bg-amber-500 text-neutral-950 rounded-xl py-4 text-base font-bold hover:bg-amber-400 transition-colors"
                >
                  {best.estimatedPrice ? t("appBookThis", { price: formatPrice(best.estimatedPrice) }) : t("appBookThisNoPrice")}
                </button>
              )}
              {isApp && results.length > 1 && (
                <button
                  type="button"
                  onClick={() => setShowAllTaxis(!showAllTaxis)}
                  aria-expanded={showAllTaxis}
                  className="w-full mt-3 py-2 text-sm font-semibold text-neutral-900 underline underline-offset-4"
                >
                  {showAllTaxis ? t("appHideOthers") : t("appChooseOther", { count: results.length - 1 })}
                </button>
              )}
              {(!isApp || showAllTaxis) && (
              <div className={`space-y-2 max-h-[400px] overflow-y-auto -mx-1 px-1${isApp ? " mt-2" : ""}`}>
                {(isApp ? results.slice(1) : results).map((taxi) => (
                  <div
                    key={taxi.id}
                    className="w-full text-left p-3 border rounded-xl transition-all border-neutral-200 hover:border-neutral-300"
                  >
                    <div className="flex items-center gap-3">
                      {/* Avatar - clickable to see profile */}
                      <Link
                        href={`/taxi/${taxi.slug}`}
                        target="_blank"
                        className="shrink-0"
                        title={t("viewProfile")}
                      >
                        <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-neutral-900 transition-all cursor-pointer relative">
                          {taxi.photoUrl ? (
                            <Image src={taxi.photoUrl} alt={taxi.firstName} fill sizes="40px" className="object-cover" />
                          ) : (
                            <Icon icon="solar:user-linear" className="text-neutral-400" />
                          )}
                        </div>
                      </Link>

                      {/* Driver info */}
                      <div className="min-w-0 flex-1">
                        <Link href={`/taxi/${taxi.slug}`} target="_blank" className="text-sm font-medium truncate hover:underline">
                          {taxi.companyName || `${taxi.firstName} ${taxi.lastName ? taxi.lastName.charAt(0) + "." : ""}`.trim()}
                        </Link>
                        <p className="text-xs text-neutral-500 font-light truncate">
                          {taxi.vehicleBrand} {taxi.vehicleModel}
                        </p>
                      </div>

                      {/* Price */}
                      <div className="text-right shrink-0">
                        {taxi.estimatedPrice ? (
                          <p className="text-sm font-semibold">
                            {formatPrice(taxi.estimatedPrice)}
                          </p>
                        ) : (
                          <p className="text-xs text-neutral-500">
                            {tc("from")} {formatPrice(taxi.minimumFare)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Choose button - full width below */}
                    <button
                      type="button"
                      onClick={() => chooseTaxi(taxi)}
                      className="w-full mt-2.5 bg-neutral-900 text-white text-xs font-medium py-2.5 rounded-lg hover:bg-neutral-700 transition-colors"
                    >
                      {tc("choose")}
                    </button>
                  </div>
                ))}
              </div>
              )}

              <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-neutral-400">
                <Icon icon="solar:shield-check-linear" className="text-green-500" />
                <span>{forfait
                  ? t("forfaitAeroport", { aeroport: forfait.aeroport === "CDG" ? "CDG" : "Orly", rive: forfait.rive === "droite" ? t("riveDroite") : t("riveGauche"), forfait: formatPrice(forfait.forfait), supplement: formatPrice(forfait.supplement) })
                  : t("fixedPriceGuaranteed")}</span>
              </div>
            </>
          )}
        </>
      )}

      {step === "booking" && selectedTaxi && (
        <>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold tracking-tight">
              {isLoggedIn ? t("confirmation") : t("yourDetails")}
            </h2>
            <button type="button"
              onClick={() => setStep("results")}
              className="text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              {tc("back")}
            </button>
          </div>

          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center overflow-hidden relative">
                {selectedTaxi.photoUrl ? (
                  <Image src={selectedTaxi.photoUrl} alt={selectedTaxi.firstName} fill sizes="32px" className="object-cover" />
                ) : (
                  <Icon icon="solar:user-linear" className="text-neutral-500 text-sm" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium">
                  {selectedTaxi.companyName || `${selectedTaxi.firstName} ${selectedTaxi.lastName ? selectedTaxi.lastName.charAt(0) + "." : ""}`.trim()}
                </p>
                <p className="text-xs text-neutral-500 font-light">
                  {selectedTaxi.vehicleBrand} {selectedTaxi.vehicleModel}
                </p>
              </div>
              {selectedTaxi.estimatedPrice && (
                <p className="ml-auto text-sm font-semibold">
                  {formatPrice(selectedTaxi.estimatedPrice)}
                </p>
              )}
            </div>
          </div>

          {isLoggedIn ? (
            <div className="space-y-3">
              <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3">
                <div className="flex items-center gap-2 text-sm">
                  <Icon icon="solar:user-check-linear" className="text-green-500" />
                  <span className="font-medium">{clientName}</span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500 mt-1.5 pl-6">
                  <span>{clientEmail}</span>
                  {clientPhone && <span>{clientPhone}</span>}
                </div>
              </div>

              <textarea
                value={clientComments}
                onChange={(e) => setClientComments(e.target.value)}
                placeholder={t("driverNote")}
                rows={2}
                className="w-full bg-neutral-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all resize-none"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder={t("fullName")}
                className="w-full bg-neutral-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all"
              />
              <div>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder={t("yourEmail")}
                  className={`w-full bg-neutral-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all ${emailError(clientEmail) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`}
                />
                {emailError(clientEmail) && (
                  <p className="text-xs text-red-500 mt-1">{emailError(clientEmail)}</p>
                )}
              </div>
              <div>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder={t("yourPhone")}
                  className={`w-full bg-neutral-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all ${phoneError(clientPhone) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`}
                />
                {phoneError(clientPhone) && (
                  <p className="text-xs text-red-500 mt-1">{phoneError(clientPhone)}</p>
                )}
              </div>
              <textarea
                value={clientComments}
                onChange={(e) => setClientComments(e.target.value)}
                placeholder={t("comments")}
                rows={2}
                className="w-full bg-neutral-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all resize-none"
              />
            </div>
          )}

          <input
            type="text"
            name="company_url"
            value={hp}
            onChange={(e) => setHp(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute opacity-0 h-0 w-0 overflow-hidden pointer-events-none"
          />
          <TurnstileWidget onToken={setTurnstileToken} />

          <button type="button"
            onClick={handleBooking}
            disabled={!clientName || !clientEmail || !isValidEmail(clientEmail) || !!phoneError(clientPhone) || submitting}
            className="w-full mt-6 bg-neutral-950 text-white rounded-xl py-4 text-sm font-medium hover:bg-neutral-800 transition-colors btn-lift disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? t("bookingInProgress") : t("confirmBooking")}
          </button>
        </>
      )}
    </div>
    </form>
  );
}
