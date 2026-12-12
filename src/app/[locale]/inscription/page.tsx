"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@iconify/react";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { PlacesAutocomplete } from "@/components/booking/PlacesAutocomplete";
import { emailError, phoneError, isValidEmail, isValidPhone } from "@/lib/validation";
import { trackSignUp } from "@/lib/analytics";
import TurnstileWidget from "@/components/TurnstileWidget";
import { ComboBox } from "@/components/ui/ComboBox";
import { VEHICLE_BRANDS, BRAND_NAMES } from "@/data/vehicle-models";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FaqAuth } from "@/components/seo/FaqAuth";

type ProfileType = "driver" | "particulier" | "hotel" | "hospital" | "enterprise";

export default function InscriptionPage() {
  const t = useTranslations("auth");
  const tCartePro = useTranslations("dashboard.cartePro");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawType = searchParams.get("type");
  const initialType = rawType && ["driver", "particulier", "hotel", "hospital", "enterprise"].includes(rawType)
    ? (rawType as ProfileType)
    : null;
  const referralCode = searchParams.get("ref");
  const source = searchParams.get("src") || undefined; // page /chauffeur : ?src=carte pour mesurer les cartes de visite
  const redirect = searchParams.get("redirect");
  const isFromBooking = initialType === "particulier" && searchParams.get("from") === "booking";
  const [prefillName, setPrefillName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileType, setProfileType] = useState<ProfileType | null>(referralCode ? "driver" : initialType);
  const [referrerName, setReferrerName] = useState("");
  const [showReferralLanding, setShowReferralLanding] = useState(!!referralCode);
  const [orgAddress, setOrgAddress] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [cityAddress, setCityAddress] = useState("");
  const [cityLat, setCityLat] = useState<number | undefined>();
  const [cityLng, setCityLng] = useState<number | undefined>();
  const [driverStep, setDriverStep] = useState<1 | 2>(1);
  const [driverFirstName, setDriverFirstName] = useState("");
  const [driverCompanyName, setDriverCompanyName] = useState("");
  const [driverPassword, setDriverPassword] = useState("");
  const [vehicleBrand, setVehicleBrand] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [vehiclePhotoBase64, setVehiclePhotoBase64] = useState("");
  const [vehiclePhotoPreview, setVehiclePhotoPreview] = useState("");
  const [carteProBase64, setCarteProBase64] = useState("");
  const [carteProPreview, setCarteProPreview] = useState("");
  const [carteProFileName, setCarteProFileName] = useState("");
  const [carteProIsPdf, setCarteProIsPdf] = useState(false);

  // Coordonnées saisies à la réservation, transmises hors de l'URL (voir ProfileBookingForm).
  useEffect(() => {
    if (!isFromBooking) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem("taxineo_signup_prefill") || "null");
      if (!saved) return;
      setPrefillName(saved.name || "");
      setFormEmail(saved.email || "");
      setFormPhone(saved.phone || "");
    } catch {
      // Stockage indisponible ou illisible : formulaire vide.
    }
  }, [isFromBooking]);

  useEffect(() => {
    if (!referralCode) return;
    fetch(`/api/auth/referrer?code=${encodeURIComponent(referralCode)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setReferrerName(data.firstName || data.companyName || "");
      })
      .catch(() => {});
  }, [referralCode]);

  const bookingOptions: { type: ProfileType; label: string; icon: string; description: string }[] = [
    { type: "particulier", label: t("particulier"), icon: "solar:user-linear", description: t("particulierDesc") },
    { type: "hotel", label: t("hotel"), icon: "mdi:hotel", description: t("hotelDesc") },
    { type: "hospital", label: t("hospital"), icon: "solar:health-linear", description: t("hospitalDesc") },
    { type: "enterprise", label: t("enterprise"), icon: "solar:buildings-2-linear", description: t("enterpriseDesc") },
  ];

  const [emailExists, setEmailExists] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [hp, setHp] = useState("");

  async function handleDriverStep1(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setEmailExists(false);
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;

    // Check if email already exists
    try {
      const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const { exists } = await res.json();
      if (exists) {
        setEmailExists(true);
        setFormEmail(email);
        return;
      }
    } catch {
      // If check fails, continue anyway — register API will catch it
    }

    setDriverFirstName(formData.get("firstName") as string);
    setDriverCompanyName(formData.get("companyName") as string);
    setFormEmail(email);
    setFormPhone(formData.get("phone") as string);
    setDriverPassword(formData.get("password") as string);
    setDriverStep(2);
  }

  async function convertHeicIfNeeded(file: File): Promise<File> {
    const isHeic = ["image/heic", "image/heif"].includes(file.type) ||
      /\.(heic|heif)$/i.test(file.name);
    if (!isHeic) return file;
    try {
      const heic2any = (await import("heic2any")).default;
      const blob = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
      const result = Array.isArray(blob) ? blob[0] : blob;
      return new File([result], file.name.replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" });
    } catch {
      return file;
    }
  }

  async function compressImage(file: File): Promise<string> {
    const converted = await convertHeicIfNeeded(file);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX = 800;
          let w = img.width;
          let h = img.height;
          if (w > MAX || h > MAX) {
            if (w > h) { h = (h / w) * MAX; w = MAX; }
            else { w = (w / h) * MAX; h = MAX; }
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.7));
        };
        img.src = ev.target?.result as string;
      };
      reader.readAsDataURL(converted);
    });
  }

  async function handleVehiclePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    setVehiclePhotoBase64(compressed);
    setVehiclePhotoPreview(compressed);
  }

  async function handleCarteProUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    // Au-delà, l'inscription dépasserait la limite d'envoi de l'hébergeur.
    if (isPdf && file.size > 3 * 1024 * 1024) {
      e.target.value = "";
      setError(tCartePro("tooBig"));
      return;
    }
    setError("");
    setCarteProIsPdf(isPdf);
    setCarteProFileName(file.name);

    if (isPdf) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        setCarteProBase64(result);
        setCarteProPreview("");
      };
      reader.readAsDataURL(file);
    } else {
      const compressed = await compressImage(file);
      setCarteProBase64(compressed);
      setCarteProPreview(compressed);
    }
  }

  async function handleDriverSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const data = {
      profileType: "driver",
      firstName: driverFirstName,
      companyName: driverCompanyName,
      email: formEmail,
      phone: formPhone,
      password: driverPassword,
      cityAddress,
      cityLat,
      cityLng,
      vehicleBrand: vehicleBrand || undefined,
      vehicleModel: vehicleModel || undefined,
      vehiclePlate: vehiclePlate || undefined,
      vehiclePhotoBase64: vehiclePhotoBase64 || undefined,
      carteProBase64: carteProBase64 || undefined,
      referredByCode: referralCode || undefined,
      source,
      locale,
      turnstileToken,
      _hp: hp,
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || t("signupError"));
        return;
      }

      trackSignUp({ method: "credentials", role: "driver" });
      const redirectParam = redirect ? `&redirect=${encodeURIComponent(redirect)}` : "";
      router.push(`/connexion?registered=true${redirectParam}` as "/connexion");
    } catch {
      setError(tc("serverError"));
    } finally {
      setLoading(false);
    }
  }

  async function handleParticulierSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      profileType: "particulier",
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      password: formData.get("password") as string,
      locale,
      turnstileToken,
      _hp: hp,
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || t("signupError"));
        return;
      }

      trackSignUp({ method: "credentials", role: "particulier" });
      const redirectParam = redirect ? `&redirect=${encodeURIComponent(redirect)}` : "";
      router.push(`/connexion?registered=true${redirectParam}` as "/connexion");
    } catch {
      setError(tc("serverError"));
    } finally {
      setLoading(false);
    }
  }

  async function handleOrgSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      profileType,
      name: formData.get("name") as string,
      contactName: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      address: orgAddress,
      password: formData.get("password") as string,
      locale,
      turnstileToken,
      _hp: hp,
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || t("signupError"));
        return;
      }

      trackSignUp({ method: "credentials", role: profileType || "unknown" });
      const redirectParam = redirect ? `&redirect=${encodeURIComponent(redirect)}` : "";
      router.push(`/connexion?registered=true${redirectParam}` as "/connexion");
    } catch {
      setError(tc("serverError"));
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full bg-neutral-100 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all";

  // Referral landing screen — full page, shown before the form
  if (showReferralLanding && referrerName) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-violet-100/80 via-white to-blue-50/50 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-10">
            <Link href="/" className="text-2xl inline-block">
              <span className="font-normal text-neutral-600">Taxi</span>
              <span className="font-bold text-neutral-950">Neo</span>
            </Link>
          </div>

          {/* Invitation card */}
          <div className="bg-white rounded-3xl shadow-xl shadow-neutral-200/50 border border-neutral-100 overflow-hidden mb-6">
            {/* Referrer highlight */}
            <div className="flex flex-col items-center p-7 pb-5">
              <div className="w-[72px] h-[72px] bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-violet-300/50 mb-4">
                <span className="text-2xl font-bold text-white">{referrerName.charAt(0).toUpperCase()}</span>
              </div>
              <p className="text-lg font-bold text-neutral-900 mb-0.5">
                {referrerName}
              </p>
              <p className="text-sm text-neutral-500">
                {t("referralInviteSubheading")}
              </p>
            </div>

            {/* Premium perks grid */}
            <div className="px-5 pb-5">
              <div className="rounded-2xl overflow-hidden border border-neutral-200">
                <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Icon icon="solar:star-shine-bold" className="text-amber-400 text-base" />
                    <p className="text-xs font-semibold text-white">
                      {t("referralInviteSubtitle1")}
                    </p>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    {t("referralInviteSubtitle2")}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-px bg-neutral-200">
                  {[
                    { icon: "solar:smartphone-2-bold", color: "text-blue-600", bg: "bg-blue-50", iconBg: "bg-blue-100", text: t("referralBenefit1") },
                    { icon: "solar:hand-money-bold", color: "text-green-600", bg: "bg-green-50", iconBg: "bg-green-100", text: t("referralBenefit2") },
                    { icon: "solar:eye-bold", color: "text-violet-600", bg: "bg-violet-50", iconBg: "bg-violet-100", text: t("referralBenefit3") },
                    { icon: "solar:qr-code-bold", color: "text-amber-600", bg: "bg-amber-50", iconBg: "bg-amber-100", text: t("referralBenefit4") },
                  ].map((item) => (
                    <div key={item.text} className={`${item.bg} p-3.5 flex flex-col items-center text-center`}>
                      <div className={`w-10 h-10 ${item.iconBg} rounded-xl flex items-center justify-center mb-2`}>
                        <Icon icon={item.icon} className={`${item.color} text-lg`} />
                      </div>
                      <span className="text-[11px] font-semibold text-neutral-900 leading-snug">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={() => setShowReferralLanding(false)}
            className="w-full bg-neutral-950 text-white rounded-2xl py-4 text-[15px] font-semibold hover:bg-neutral-800 active:scale-[0.98] transition-all shadow-lg shadow-neutral-400/30 btn-lift"
          >
            {t("referralCta")}
          </button>
          <p className="text-center text-xs text-neutral-400 mt-3">
            {t("referralTrust")}
          </p>

          {/* Login link */}
          <p className="text-center text-sm text-neutral-500 mt-6">
            {t("alreadyHaveAccount")}{" "}
            <Link href="/connexion" className="text-neutral-900 font-medium hover:underline">
              {t("loginLink")}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // §10.1 : l'en-tête et le pied doivent être présents sur toutes les pages,
  // y compris l'inscription, pour la navigation et l'accès aux pages légales.
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow bg-white flex flex-col items-center justify-center px-6 py-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-5">
          <Link href="/" className="text-2xl">
            <span className="font-normal text-neutral-600">Taxi</span>
            <span className="font-bold text-neutral-950">Neo</span>
          </Link>
          <h1 className="text-xl font-semibold tracking-tight mt-4 mb-1">
            {t("signupTitle")}
          </h1>
          <p className="text-sm text-neutral-500 font-light">
            {t("signupSubtitle")}
          </p>
        </div>

        {/* Profile selector */}
        {!profileType && (
          <div className="space-y-4">
            {/* Zone 1: Chauffeur */}
            <div>
              <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-2">
                {t("taxiDriverLabel")}
              </p>
              <button
                onClick={() => setProfileType("driver")}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50 transition-all"
              >
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="text-amber-600"><path fill="currentColor" d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.04 3H5.81l1.04-3zM19 17H5v-4.66l.12-.34h13.77l.11.34V17z"/><circle fill="currentColor" cx="7.5" cy="14.5" r="1.5"/><circle fill="currentColor" cx="16.5" cy="14.5" r="1.5"/><path fill="currentColor" d="M10 4h4v2h-4z" opacity="0.6"/></svg>
                </div>
                <div className="text-left">
                  <span className="text-sm font-semibold block">{t("taxiLabel")}</span>
                  <span className="text-xs text-neutral-500 font-light">{t("taxiDriverSubLabel")}</span>
                </div>
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-neutral-200" />
              <span className="text-xs text-neutral-400 font-medium">{tc("or")}</span>
              <div className="flex-1 h-px bg-neutral-200" />
            </div>

            {/* Zone 2: Je réserve */}
            <div>
              <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-2">
                {t("iBookTaxis")}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {bookingOptions.map((opt) => (
                  <button
                    key={opt.type}
                    onClick={() => setProfileType(opt.type)}
                    className={`${opt.type === "particulier" ? "signup-particulier" : "signup-business"} flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50 transition-all`}
                  >
                    <Icon icon={opt.icon} className="text-2xl text-neutral-700" />
                    <span className="text-sm font-semibold">{opt.label}</span>
                    <span className="text-[11px] text-neutral-500 font-light leading-tight">{opt.description}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Driver form - Step 1 */}
        {profileType === "driver" && driverStep === 1 && (
          <>
            {!initialType && !referralCode && (
              <button
                onClick={() => { setProfileType(null); setError(""); setFormEmail(""); setFormPhone(""); setCityAddress(""); setCityLat(undefined); setCityLng(undefined); setDriverStep(1); }}
                className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 mb-2"
              >
                <Icon icon="solar:arrow-left-linear" />
                {t("backToProfileChoice")}
              </button>
            )}

            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 bg-neutral-900 text-white rounded-full flex items-center justify-center text-xs font-semibold">1</div>
              <div className="flex-1 h-1 bg-neutral-200 rounded-full">
                <div className="h-full w-1/2 bg-neutral-900 rounded-full" />
              </div>
              <span className="text-xs text-neutral-400">{t("step", { current: 1, total: 2 })}</span>
            </div>

            <form onSubmit={handleDriverStep1} className="space-y-3">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
                  {error}
                </div>
              )}

              {emailExists && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-3 rounded-xl">
                  <p className="font-medium">{t("emailAlreadyExists")}</p>
                  <p className="text-xs mt-1 text-amber-700">
                    {t("emailAlreadyExistsHint")}{" "}
                    <Link href="/connexion" className="font-semibold underline hover:text-amber-900">
                      {t("loginLink")}
                    </Link>
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="companyName" className="block text-sm font-medium mb-1">
                  {t("companyName")}
                </label>
                <input id="companyName" name="companyName" type="text" required className={inputClass} placeholder="Taxi Jean Express" defaultValue={driverCompanyName} />
              </div>

              <div>
                <label htmlFor="firstName" className="block text-sm font-medium mb-1">
                  {t("firstName")}
                </label>
                <input id="firstName" name="firstName" type="text" required className={inputClass} placeholder="Jean Dupont" defaultValue={driverFirstName} />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1">{t("email")}</label>
                <input id="email" name="email" type="email" required className={`${inputClass} ${emailError(formEmail) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`} placeholder="jean.dupont@email.com" defaultValue={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
                {emailError(formEmail) && <p className="text-xs text-red-500 mt-1">{emailError(formEmail)}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-1">{t("phone")}</label>
                <input id="phone" name="phone" type="tel" required className={`${inputClass} ${phoneError(formPhone) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`} placeholder="06 12 34 56 78" defaultValue={formPhone} onChange={(e) => setFormPhone(e.target.value)} />
                {phoneError(formPhone) && <p className="text-xs text-red-500 mt-1">{phoneError(formPhone)}</p>}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1">{t("password")}</label>
                <input id="password" name="password" type="password" required minLength={8} className={inputClass} placeholder={t("passwordMinLength")} defaultValue={driverPassword} />
              </div>

              <button
                type="submit"
                disabled={(!!formEmail && !isValidEmail(formEmail)) || (!!formPhone && !isValidPhone(formPhone))}
                className="w-full bg-neutral-950 text-white rounded-xl py-3 text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed btn-lift"
              >
                {tc("next")}
              </button>
            </form>
          </>
        )}

        {/* Driver form - Step 2 */}
        {profileType === "driver" && driverStep === 2 && (
          <>
            <button
              onClick={() => { setDriverStep(1); setError(""); }}
              className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 mb-4"
            >
              <Icon icon="solar:arrow-left-linear" />
              {tc("back")}
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-neutral-900 text-white rounded-full flex items-center justify-center text-xs font-semibold">2</div>
              <div className="flex-1 h-1 bg-neutral-900 rounded-full" />
              <span className="text-xs text-neutral-400">{t("step", { current: 2, total: 2 })}</span>
            </div>

            <form onSubmit={handleDriverSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1.5">{t("cityOfActivity")}</label>
                <PlacesAutocomplete
                  placeholder={t("cityPlaceholder")}
                  value={cityAddress}
                  onChange={(val, lat, lng) => {
                    setCityAddress(val);
                    setCityLat(lat);
                    setCityLng(lng);
                  }}
                  icon="solar:map-point-linear"
                />
                <p className="text-xs text-neutral-400 mt-1">{t("radiusCovered")}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    {t("vehicleBrand")}
                  </label>
                  <ComboBox
                    value={vehicleBrand}
                    onChange={(val) => { setVehicleBrand(val); setVehicleModel(""); }}
                    options={BRAND_NAMES}
                    placeholder={t("vehicleBrandPlaceholder")}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    {t("vehicleModelLabel")}
                  </label>
                  <ComboBox
                    value={vehicleModel}
                    onChange={setVehicleModel}
                    options={VEHICLE_BRANDS[vehicleBrand] || []}
                    placeholder={t("vehicleModelPlaceholder")}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="vehiclePlate" className="block text-sm font-medium mb-1.5">
                  {t("licensePlate")}
                </label>
                <input
                  id="vehiclePlate"
                  type="text"
                  className={inputClass}
                  placeholder={t("licensePlatePlaceholder")}
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-0.5">
                  {t("photo")}
                </label>
                <p className="text-xs text-green-600 mb-1.5">{t("photoHint")}</p>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,.heic,.heif"
                    onChange={handleVehiclePhoto}
                    className="w-full text-sm text-neutral-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-neutral-100 file:text-neutral-700 hover:file:bg-neutral-200 cursor-pointer"
                  />
                </div>
                {vehiclePhotoPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={vehiclePhotoPreview} alt={t("preview")} className="mt-2 w-full h-32 object-cover rounded-xl border border-neutral-200" loading="lazy" decoding="async" />
                )}
              </div>

              {/* Carte professionnelle */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <label className="block text-sm font-medium mb-0.5">
                  {t("cartePro")}
                </label>
                <p className="text-xs text-blue-600 mb-2">{t("carteProHint")}</p>
                <input
                  type="file"
                  accept="image/*,.heic,.heif,.pdf,application/pdf"
                  onChange={handleCarteProUpload}
                  className="w-full text-sm text-neutral-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 cursor-pointer"
                />
                {carteProPreview && !carteProIsPdf && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={carteProPreview} alt={t("preview")} className="mt-2 w-full h-32 object-cover rounded-xl border border-blue-200" loading="lazy" decoding="async" />
                )}
                {carteProIsPdf && carteProFileName && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-blue-700">
                    <Icon icon="solar:check-circle-bold" className="text-green-500" />
                    <span className="truncate">{carteProFileName}</span>
                  </div>
                )}
              </div>

              <input type="text" name="company_url" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute opacity-0 h-0 w-0 overflow-hidden pointer-events-none" />
              <TurnstileWidget onToken={setTurnstileToken} />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-neutral-950 text-white rounded-xl py-3.5 text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed btn-lift"
              >
                {loading ? t("signingUp") : t("signupAsDriver")}
              </button>
            </form>
          </>
        )}

        {/* Particulier form */}
        {profileType === "particulier" && (
          <>
            {!isFromBooking && (
              <button
                onClick={() => { setProfileType(null); setError(""); setFormEmail(""); setFormPhone(""); }}
                className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 mb-4"
              >
                <Icon icon="solar:arrow-left-linear" />
                {t("backToProfileChoice")}
              </button>
            )}

            {isFromBooking && (
              <div className="space-y-3 mb-4">
                <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                  <Icon icon="solar:check-circle-linear" className="text-lg shrink-0" />
                  <span>{t("bookingConfirmedMessage")}</span>
                </div>
                <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                  <Icon icon="solar:info-circle-linear" className="text-lg shrink-0" />
                  <span>{t("signupToTrack")}</span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 mb-4 px-1">
              <Icon icon="solar:user-linear" className="text-lg text-neutral-600" />
              <span className="text-sm font-medium text-neutral-600">{t("signupParticulier")}</span>
            </div>

            <form onSubmit={handleParticulierSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1.5">
                  {t("firstName")}
                </label>
                <input id="name" name="name" type="text" required className={inputClass} placeholder="Marie Martin" key={prefillName} defaultValue={prefillName} />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1.5">{t("email")}</label>
                <input id="email" name="email" type="email" required className={`${inputClass} ${emailError(formEmail) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`} placeholder="marie.martin@email.com" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
                {emailError(formEmail) && <p className="text-xs text-red-500 mt-1">{emailError(formEmail)}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-1.5">{t("phone")}</label>
                <input id="phone" name="phone" type="tel" required className={`${inputClass} ${phoneError(formPhone) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`} placeholder="06 12 34 56 78" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} />
                {phoneError(formPhone) && <p className="text-xs text-red-500 mt-1">{phoneError(formPhone)}</p>}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1.5">{t("password")}</label>
                <input id="password" name="password" type="password" required minLength={8} className={inputClass} placeholder={t("passwordMinLength")} />
              </div>

              <input type="text" name="company_url" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute opacity-0 h-0 w-0 overflow-hidden pointer-events-none" />
              <TurnstileWidget onToken={setTurnstileToken} />
              <button
                type="submit"
                disabled={loading || (!!formEmail && !isValidEmail(formEmail)) || (!!formPhone && !isValidPhone(formPhone))}
                className="w-full bg-neutral-950 text-white rounded-xl py-3.5 text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed btn-lift"
              >
                {loading ? t("signingUp") : t("createAccount")}
              </button>
            </form>
          </>
        )}

        {/* Organization form (hotel, hospital, enterprise) */}
        {profileType && !["driver", "particulier"].includes(profileType) && (
          <>
            <button
              onClick={() => { setProfileType(null); setError(""); setOrgAddress(""); }}
              className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 mb-4"
            >
              <Icon icon="solar:arrow-left-linear" />
              {t("backToProfileChoice")}
            </button>

            <div className="flex items-center gap-2 mb-4 px-1">
              <Icon
                icon={bookingOptions.find((o) => o.type === profileType)?.icon || "solar:buildings-2-linear"}
                className="text-lg text-neutral-600"
              />
              <span className="text-sm font-medium text-neutral-600">
                {bookingOptions.find((o) => o.type === profileType)?.label}
              </span>
            </div>

            <form onSubmit={handleOrgSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1.5">
                  {t("establishmentName")}
                </label>
                <input id="name" name="name" type="text" required className={inputClass} placeholder="Hôtel Le Grand Paris" />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1.5">{t("email")}</label>
                <input id="email" name="email" type="email" required className={`${inputClass} ${emailError(formEmail) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`} placeholder="contact@hotel.com" onChange={(e) => setFormEmail(e.target.value)} />
                {emailError(formEmail) && <p className="text-xs text-red-500 mt-1">{emailError(formEmail)}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-1.5">{t("phone")}</label>
                <input id="phone" name="phone" type="tel" required className={`${inputClass} ${phoneError(formPhone) ? "ring-2 ring-red-300 bg-red-50/50" : ""}`} placeholder="01 23 45 67 89" onChange={(e) => setFormPhone(e.target.value)} />
                {phoneError(formPhone) && <p className="text-xs text-red-500 mt-1">{phoneError(formPhone)}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">{t("address")}</label>
                <PlacesAutocomplete
                  placeholder="12 rue de la Paix, 75002 Paris"
                  value={orgAddress}
                  onChange={(val) => setOrgAddress(val)}
                  icon="solar:map-point-linear"
                  showGeolocation
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1.5">{t("password")}</label>
                <input id="password" name="password" type="password" required minLength={8} className={inputClass} placeholder={t("passwordMinLength")} />
              </div>

              <input type="text" name="company_url" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute opacity-0 h-0 w-0 overflow-hidden pointer-events-none" />
              <TurnstileWidget onToken={setTurnstileToken} />
              <button
                type="submit"
                disabled={loading || (!!formEmail && !isValidEmail(formEmail)) || (!!formPhone && !isValidPhone(formPhone))}
                className="w-full bg-neutral-950 text-white rounded-xl py-3.5 text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed btn-lift"
              >
                {loading ? t("signingUp") : t("createOrgAccount")}
              </button>
            </form>
          </>
        )}

        <p className="text-center text-sm text-neutral-500 mt-4">
          {t("alreadyHaveAccount")}{" "}
          <Link href="/connexion" className="text-neutral-900 font-medium hover:underline">
            {t("loginLink")}
          </Link>
        </p>
      </div>
        <div className="w-full mt-8">
          <FaqAuth />
        </div>
      </main>
      <Footer />
    </div>
  );
}
