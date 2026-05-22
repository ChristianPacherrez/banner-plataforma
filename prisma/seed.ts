import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Idempotent: skip if banners already exist
  const existing = await prisma.banner.count();
  if (existing > 0) {
    console.log(`⚡ ${existing} banner(s) already exist — skipping seed.`);
    return;
  }

  // ── Banner 1 — activo ────────────────────────────────────────────────────
  await prisma.banner.create({
    data: {
      name: "Banner Gestora",
      isActive: true,
      order: 0,
      mobileTitle: "Gestiona tu dinero",
      mobileText: "Con Prestamype es muy fácil",
      showCta: true,
      ctaText: "Ver más",
      ctaActionType: "link",
      ctaUrl: "https://prestamype.com",
      ctaOpenNewTab: true,
    },
  });

  // ── Banner 2 — inactivo ──────────────────────────────────────────────────
  await prisma.banner.create({
    data: {
      name: "Banner Campaña Navidad",
      isActive: false,
      order: 1,
      mobileTitle: "Navidad con Prestamype",
      mobileText: "Financiamiento especial",
      showCta: false,
    },
  });

  console.log("✅ Seeded 2 banners (1 activo, 1 inactivo)");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
