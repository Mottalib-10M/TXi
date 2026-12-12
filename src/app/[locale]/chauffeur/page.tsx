// Page d'acquisition des chauffeurs de taxi : adresse imprimée sur les cartes de visite
// (QR code vers /chauffeur?src=carte). Ne pas renommer.
import { notFound } from "next/navigation";
import { chauffeurMetadata } from "@/components/chauffeur/content";
import { ChauffeurPage } from "@/components/chauffeur/ChauffeurPage";

export const metadata = chauffeurMetadata("/chauffeur", false);

export default function Page({ params }: { params: { locale: string } }) {
  if (params.locale !== "fr") notFound();
  return <ChauffeurPage version="v1" />;
}
