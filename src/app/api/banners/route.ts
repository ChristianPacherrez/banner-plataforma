import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const MAX_ACTIVE = 6;

const createSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100),
});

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
    console.error("GET /api/banners error:", error);
    return NextResponse.json({ error: "Error al obtener banners" }, { status: 500 });
  }
}

// POST /api/banners
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const { name } = parsed.data;

    // Get the max order for inactive banners (new banners start inactive)
    const maxOrder = await prisma.banner.aggregate({ _max: { order: true } });
    const newOrder = (maxOrder._max.order ?? -1) + 1;

    const banner = await prisma.banner.create({
      data: { name, isActive: false, order: newOrder },
    });

    return NextResponse.json(banner, { status: 201 });
  } catch (error) {
    console.error("POST /api/banners error:", error);
    return NextResponse.json({ error: "Error al crear banner" }, { status: 500 });
  }
}
