"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useBannerStore } from "@/store/bannerStore";
import { Banner } from "@/types";

const schema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100, "Máximo 100 caracteres"),
});

type FormData = z.infer<typeof schema>;

interface CreateBannerModalProps {
  onCreated: (banner: Banner) => void;
}

export function CreateBannerModal({ onCreated }: CreateBannerModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { addBanner } = useBannerStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await fetch("/api/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.message ?? "Error al crear el banner");
        return;
      }

      const banner: Banner = await res.json();
      addBanner(banner);
      onCreated(banner);
      toast.success(`Banner "${banner.name}" creado correctamente`);
      reset();
      setOpen(false);
    } catch {
      toast.error("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-1.5">
          <Plus className="h-4 w-4" />
          Crear banner
        </Button>
      </DialogTrigger>
      <DialogContent title="Crear banner" description="Ingresa el nombre del nuevo banner. Podrás editarlo después.">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nombre del banner
            </label>
            <input
              {...register("name")}
              type="text"
              placeholder="Ej. Banner Navidad 2025"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setOpen(false); reset(); }}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Crear banner
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
