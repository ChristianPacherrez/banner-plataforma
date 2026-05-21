import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const bannerNames = [
  "Banner gestora",
  "Banner Cambio",
  "Banner Factoring",
  "Banner Canal de difusión",
  "Banner PGH",
  "Banner Informativo 1",
  "Banner Informativo 2",
  "Banner Informativo 3",
  "Banner Informativo 4",
  "Banner Informativo 5",
  "Banner Informativo 6",
  "Banner Campaña Navidad",
];

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.banner.deleteMany();

  const activeBanners = bannerNames.slice(0, 5);
  const inactiveBanners = bannerNames.slice(5);
  const baseDate = new Date("2025-01-12");

  for (let i = 0; i < activeBanners.length; i++) {
    await prisma.banner.create({
      data: {
        name: activeBanners[i],
        isActive: true,
        order: i,
        createdAt: baseDate,
        updatedAt: baseDate,
      },
    });
  }

  for (let i = 0; i < inactiveBanners.length; i++) {
    await prisma.banner.create({
      data: {
        name: inactiveBanners[i],
        isActive: false,
        order: activeBanners.length + i,
        createdAt: baseDate,
        updatedAt: baseDate,
      },
    });
  }

  console.log(`✅ Seeded ${bannerNames.length} banners`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
