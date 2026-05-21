import { notFound } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { BannerEditor } from "@/components/banners/editor/BannerEditor";
import { prisma } from "@/lib/prisma";
import { Banner } from "@/types";

export const metadata = { title: "Editar Banner — Prestamype" };

export default async function EditBannerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const raw = await prisma.banner.findUnique({ where: { id } });

  if (!raw) notFound();

  // Map Prisma model to our Banner type (dates as ISO strings)
  const banner: Banner = {
    ...raw,
    createdAt: raw.createdAt.toISOString(),
    updatedAt: raw.updatedAt.toISOString(),
    ctaActionType: raw.ctaActionType as Banner["ctaActionType"],
    modalBtn1Style: raw.modalBtn1Style as Banner["modalBtn1Style"],
    modalBtn1Action: raw.modalBtn1Action as Banner["modalBtn1Action"],
    modalBtn2Style: raw.modalBtn2Style as Banner["modalBtn2Style"],
    modalBtn2Action: raw.modalBtn2Action as Banner["modalBtn2Action"],
  };

  return (
    <AppLayout noPadding>
      <BannerEditor mode="edit" initialData={banner} />
    </AppLayout>
  );
}
