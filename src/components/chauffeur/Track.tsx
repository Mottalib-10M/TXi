"use client";

// Mesure de la page /chauffeur dans GA4 (déjà chargé par le layout). GA envoie l'adresse sans
// paramètres : la source (?src=carte) passe donc par ces deux événements, sans donnée personnelle.
// La source suit aussi vers l'inscription (événement serveur signed_up, propriété source).
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { SIGNUP_HREF } from "./content";

type Gtag = (...args: unknown[]) => void;

export function readSource(search: string): string {
  const raw = new URLSearchParams(search).get("src");
  if (!raw) return "direct";
  return /^[a-z0-9_-]{1,32}$/i.test(raw) ? raw.toLowerCase() : "autre";
}

function send(event: string, props: Record<string, string>) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", event, props);
}

export function ChauffeurView({ version }: { version: string }) {
  useEffect(() => {
    send("chauffeur_page_view", { src: readSource(location.search), version });
  }, [version]);
  return null;
}

export function ChauffeurCta({
  version,
  position,
  label,
  className,
}: {
  version: string;
  position: "haut" | "bas";
  label: string;
  className: string;
}) {
  const [src, setSrc] = useState("direct");
  useEffect(() => setSrc(readSource(location.search)), []);
  return (
    <a
      href={`${SIGNUP_HREF}&src=${src}`}
      onClick={() => send("chauffeur_cta_click", { src, version, position })}
      className={className}
    >
      {label}
      <Icon icon="solar:arrow-right-linear" aria-hidden />
    </a>
  );
}
