import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cancelBookingByClient } from "@/lib/booking-cancel";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "organization") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { status } = body;

    if (status !== "CANCELLED") {
      return NextResponse.json({ error: "Action non autorisée" }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      select: { id: true, status: true, organizationId: true },
    });

    if (!booking || booking.organizationId !== session.user.id) {
      return NextResponse.json({ error: "Course non trouvée" }, { status: 404 });
    }

    if (!["PENDING", "ACCEPTED"].includes(booking.status)) {
      return NextResponse.json(
        { error: "Seules les courses en attente ou acceptées peuvent être annulées" },
        { status: 400 }
      );
    }

    if (!(await cancelBookingByClient(booking.id, "annulée par l'organisation"))) {
      return NextResponse.json({ error: "Seules les courses en attente ou acceptées peuvent être annulées" }, { status: 400 });
    }

    return NextResponse.json({ message: "Course annulée" });
  } catch (error) {
    console.error("Booking cancel error:", error);
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
