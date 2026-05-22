import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const MAX_ACTIVE = 6;

const createSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100),
});

// ── Helpers ────────────────────────────────────────────────────────────────────

function errorBody(error: unknown): { message: string; detail?: string } {
  if (error instanceof Error) {
    return { message: error.message, detail: error.constructor.name };
  }
  return { message: String(error) };
}

// GET /api/banners
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const pageSize = Math.max(1, Math.min(50, Number(searchParams.get("pageSize") ?? "10")));
    const skip = (page - 1) * pageSize;

    const [banners, total] = await Promise.all([
      prisma.banner.findMany({
        orderBy: [{ isActive: "desc" }, { order: "asc" }, { createdAt: "asc" }],
        skip,
        take: pageSize,
      }),
      prisma.banner.count(),
    ]);

    return NextResponse.json({
      data: banners,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    const info = errorBody(error);
    console.error("[GET /api/banners]", info.detail ?? "", info.message, error);
    return NextResponse.json(
      { error: "Error al obtener banners", detail: info.message },
      { status: 500 }
    );
  }
}

// POST /api/banners
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    if (body === null) {
      return NextResponse.json(
        { error: "Cuerpo de la petición inválido o vacío" },
        { status: 400 }
      );
    }

    const parsed = createSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const { name } = parsed.data;

    // New banners start inactive; append after all existing banners
    const maxOrder = await prisma.banner.aggregate({ _max: { order: true } });
    const newOrder = (maxOrder._max.order ?? -1) + 1;

    const banner = await prisma.banner.create({
      data: { name, isActive: false, order: newOrder },
    });

    return NextResponse.json(banner, { status: 201 });
  } catch (error) {
    const info = errorBody(error);
    console.error("[POST /api/banners]", info.detail ?? "", info.message, error);
    return NextResponse.json(
      { error: "Error al crear banner", detail: info.message },
      { status: 500 }
    );
  }
}
