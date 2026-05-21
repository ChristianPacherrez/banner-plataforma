import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const reorderSchema = z.object({
  orderedIds: z.array(z.string()).min(1),
});

// POST /api/banners/reorder
// Only active banners can be reordered
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = reorderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }

    const { orderedIds } = parsed.data;

    // Verify all IDs are active banners
    const banners = await prisma.banner.findMany({
      where: { id: { in: orderedIds }, isActive: true },
    });

    if (banners.length !== orderedIds.length) {
      return NextResponse.json(
        { error: "Solo se pueden reordenar banners activos" },
        { status: 422 }
      );
    }

    // Update orders in a transaction
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.banner.update({ where: { id }, data: { order: index } })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/banners/reorder error:", error);
    return NextResponse.json({ error: "Error al reordenar banners" }, { status: 500 });
  }
}
