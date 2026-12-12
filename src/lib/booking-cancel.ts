// Annulation par le client (organisation ou particulier via son lien de réservation) :
// passe la course en CANCELLED si elle est encore en attente ou acceptée, puis prévient
// l'admin et, si un chauffeur l'avait acceptée, le chauffeur (e-mail et notification).
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { prisma } from "@/lib/prisma";
import { notifyDriver } from "@/lib/push";
import { createNotification } from "@/lib/notifications";
import { sendEmail, buildCancelledByClientDriverEmail } from "@/lib/email";

/** Renvoie false si la course n'était plus annulable (déjà annulée, terminée, refusée). */
export async function cancelBookingByClient(bookingId: string, adminLabel: string): Promise<boolean> {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      driver: { select: { firstName: true, email: true, notifyEmail: true } },
      organization: { select: { name: true } },
    },
  });
  if (!booking) return false;

  // Conditionnel : deux clics simultanés n'envoient qu'une seule série de notifications.
  const { count } = await prisma.booking.updateMany({
    where: { id: bookingId, status: { in: ["PENDING", "ACCEPTED"] } },
    data: { status: "CANCELLED", cancelledBy: "CLIENT" },
  });
  if (count === 0) return false;

  const wasAccepted = booking.status === "ACCEPTED";

  createNotification({
    type: "BOOKING_CANCELLED",
    title: `Annulation #${booking.reference}`,
    body: `${booking.clientName} — ${adminLabel}`,
    metadata: { bookingId: booking.id, reference: booking.reference },
  });

  if (wasAccepted && booking.driver && booking.driver.notifyEmail) {
    try {
      const mail = buildCancelledByClientDriverEmail({
        driverName: booking.driver.firstName,
        clientName: booking.organization ? `${booking.clientName} (${booking.organization.name})` : booking.clientName,
        departure: booking.departureName,
        arrival: booking.arrivalName,
        date: format(booking.requestedDate, "dd MMM yyyy 'à' HH:mm", { locale: fr }),
        reference: booking.reference,
        price: booking.lockedPrice,
      });
      await sendEmail({ to: booking.driver.email, ...mail });
    } catch (error) {
      console.error("Failed to send cancellation email to driver:", error);
    }
  }
  if (wasAccepted && booking.driverId) {
    await notifyDriver(booking.driverId, "rideCancelledByClient", { from: booking.departureName, to: booking.arrivalName, date: booking.requestedDate });
  }
  return true;
}
