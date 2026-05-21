import { AppLayout } from "@/components/layout/AppLayout";
import { BannerEditor } from "@/components/banners/editor/BannerEditor";

export const metadata = { title: "Crear Banner — Prestamype" };

export default function NewBannerPage() {
  return (
    <AppLayout noPadding>
      <BannerEditor mode="create" />
    </AppLayout>
  );
}
