"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { bookingCookieName, canClientCancel, clientBookingToken, sameToken } from "@/lib/booking-link";
import { cancelBookingByClient } from "@/lib/booking-cancel";

export async function cancelReservation(id: string, locale: string) {
  const back = `${locale === "fr" ? "" : `/${locale}`}/reservation/${encodeURIComponent(id)}`;
  // Même contrôle que la page : seul le détenteur du lien signé reçu par e-mail peut annuler.
  if (!sameToken((await cookies()).get(bookingCookieName(id))?.value, clientBookingToken(id))) redirect(back);

  const booking = await prisma.booking.findUnique({ where: { id }, select: { status: true, requestedDate: true } });
  if (booking && canClientCancel(booking)) {
    await cancelBookingByClient(id, "annulée par le client depuis son lien");
  }
  redirect(back);
}
