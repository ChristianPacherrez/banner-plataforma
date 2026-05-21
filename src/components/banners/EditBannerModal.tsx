"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Banner } from "@/types";
import { useBannerStore } from "@/store/bannerStore";

const schema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100, "Máximo 100 caracteres"),
});

type FormData = z.infer<typeof schema>;

interface EditBannerModalProps {
  banner: Banner | null;
  onClose: () => void;
  onUpdated: () => void;
}

export function EditBannerModal({ banner, onClose, onUpdated }: EditBannerModalProps) {
  const [loading, setLoading] = useState(false);
  const { optimisticUpdate } = useBannerStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (banner) reset({ name: banner.name });
  }, [banner, reset]);

  const onSubmit = async (data: FormData) => {
    if (!banner) return;
    setLoading(true);

    optimisticUpdate(banner.id, { name: data.name });

    try {
      const res = await fetch(`/api/banners/${banner.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.name }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.message ?? "Error al actualizar el banner");
        onUpdated(); // revert via refresh
        return;
      }

      toast.success("Banner actualizado correctamente");
      onUpdated();
      onClose();
    } catch {
      toast.error("Error de conexión. Intenta de nuevo.");
      onUpdated();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!banner} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent title="Editar banner" description="Modifica el nombre del banner.">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nombre del banner
            </label>
            <input
              {...register("name")}
              type="text"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Guardar cambios
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
