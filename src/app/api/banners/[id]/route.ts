import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const MAX_ACTIVE = 6;

function errorBody(error: unknown) {
  if (error instanceof Error) return { message: error.message, type: error.constructor.name };
  return { message: String(error), type: "UnknownError" };
}

const updateSchema = z.object({
  // List operations
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  // Banner constructor fields
  imageDesktop: z.string().nullable().optional(),
  imageMobile: z.string().nullable().optional(),
  mobileTitle: z.string().max(200).nullable().optional(),
  mobileText: z.string().max(500).nullable().optional(),
  showCta: z.boolean().optional(),
  ctaText: z.string().max(100).nullable().optional(),
  ctaActionType: z.enum(["link", "modal"]).nullable().optional(),
  ctaUrl: z.string().nullable().optional(),
  ctaOpenNewTab: z.boolean().optional(),
  // Modal design
  modalImageDesktop: z.string().nullable().optional(),
  modalImageMobile: z.string().nullable().optional(),
  // Modal content
  modalTitle: z.string().max(200).nullable().optional(),
  modalText: z.string().max(120).nullable().optional(),
  modalAttributes: z.string().nullable().optional(), // JSON string[]
  modalAdditionalText: z.string().max(120).nullable().optional(),
  // Modal Button 1
  modalBtn1Style: z.enum(["primary", "secondary", "tertiary"]).nullable().optional(),
  modalBtn1Action: z.enum(["link", "video"]).nullable().optional(),
  modalBtn1Text: z.string().max(100).nullable().optional(),
  modalBtn1Url: z.string().nullable().optional(),
  modalBtn1OpenNewTab: z.boolean().optional(),
  // Modal Button 2
  showModalBtn2: z.boolean().optional(),
  modalBtn2Style: z.enum(["primary", "secondary", "tertiary"]).nullable().optional(),
  modalBtn2Action: z.enum(["link", "video"]).nullable().optional(),
  modalBtn2Text: z.string().max(100).nullable().optional(),
  modalBtn2Url: z.string().nullable().optional(),
  modalBtn2OpenNewTab: z.boolean().optional(),
});

// PATCH /api/banners/[id]
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const existing = await prisma.banner.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Banner no encontrado" }, { status: 404 });
    }

    const { isActive, name, ...rest } = parsed.data;

    // Business rule: max 6 active banners
    if (isActive === true && !existing.isActive) {
      const activeCount = await prisma.banner.count({ where: { isActive: true } });
      if (activeCount >= MAX_ACTIVE) {
        return NextResponse.json(
          {
            error: "Límite de banners activos alcanzado",
            message: `No puedes tener más de ${MAX_ACTIVE} banners activos al mismo tiempo.`,
          },
          { status: 422 }
        );
      }
    }

    // Build base update data
    const baseData: Record<string, unknown> = { ...rest };
    if (name !== undefined) baseData.name = name;

    // ── Toggle logic ────────────────────────────────────────────────────────
    if (isActive !== undefined) {
      baseData.isActive = isActive;

      if (isActive === false && existing.isActive === true) {
        // DEACTIVATING (active → inactive):
        // Insert at the BEGINNING of the inactive group so the banner stays visible
        // on the first page instead of being buried at the end of all data.
        // Uses a transaction to atomically shift existing inactive banners and
        // place the newly deactivated one with the lowest inactive order.
        const banner = await prisma.$transaction(async (tx) => {
          const minResult = await tx.banner.aggregate({
            _min: { order: true },
            where: { isActive: false, id: { not: id } },
          });

          // Order to assign to this banner (same as the current minimum, or 0)
          const insertOrder = minResult._min.order ?? 0;

          // Shift all existing inactive banners by +1 to make room at the top
          await tx.banner.updateMany({
            where: { isActive: false, id: { not: id } },
            data: { order: { increment: 1 } },
          });

          return tx.banner.update({
            where: { id },
            data: { ...baseData, order: insertOrder },
          });
        });

        return NextResponse.json(banner);
      }

      if (isActive === true && !existing.isActive) {
        // ACTIVATING (inactive → active): append to end of active group
        const maxActive = await prisma.banner.aggregate({
          _max: { order: true },
          where: { isActive: true },
        });
        baseData.order = (maxActive._max.order ?? -1) + 1;
      }
    }

    // All other updates (no isActive change, editor saves, activation, etc.)
    const banner = await prisma.banner.update({
      where: { id },
      data: baseData,
    });

    return NextResponse.json(banner);
  } catch (error) {
    const info = errorBody(error);
    console.error("[PATCH /api/banners/[id]]", info.type, info.message, error);
    return NextResponse.json({ error: "Error al actualizar banner", detail: info.message }, { status: 500 });
  }
}

// DELETE /api/banners/[id]
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.banner.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Banner no encontrado" }, { status: 404 });
    }

    await prisma.banner.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    const info = errorBody(error);
    console.error("[DELETE /api/banners/[id]]", info.type, info.message, error);
    return NextResponse.json({ error: "Error al eliminar banner", detail: info.message }, { status: 500 });
  }
}

// GET /api/banners/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const banner = await prisma.banner.findUnique({ where: { id } });
    if (!banner) {
      return NextResponse.json({ error: "Banner no encontrado" }, { status: 404 });
    }
    return NextResponse.json(banner);
  } catch (error) {
    const info = errorBody(error);
    console.error("[GET /api/banners/[id]]", info.type, info.message, error);
    return NextResponse.json({ error: "Error al obtener banner", detail: info.message }, { status: 500 });
  }
}
