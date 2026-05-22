"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { LayoutDashboard, Plus } from "lucide-react";
import { toast } from "sonner";
import { useBannerStore } from "@/store/bannerStore";
import { BannerRow } from "./BannerRow";
import { MAX_ACTIVE_BANNERS } from "@/lib/utils";

interface BannerTableProps {
  onRefresh: () => void;
}

export function BannerTable({ onRefresh }: BannerTableProps) {
  const { banners, optimisticToggle, optimisticReorder, optimisticDelete } = useBannerStore();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const activeBanners = banners.filter((b) => b.isActive);
  const inactiveBanners = banners.filter((b) => !b.isActive);

  const handleToggle = useCallback(
    async (id: string, isActive: boolean) => {
      const banner = banners.find((b) => b.id === id);
      if (!banner) return;

      if (isActive) {
        const currentActive = banners.filter((b) => b.isActive && b.id !== id).length;
        if (currentActive >= MAX_ACTIVE_BANNERS) {
          toast.error(`Límite alcanzado`, {
            description: `No puedes tener más de ${MAX_ACTIVE_BANNERS} banners activos al mismo tiempo.`,
          });
          return;
        }
      }

      optimisticToggle(id, isActive);
      setUpdatingId(id);

      try {
        const res = await fetch(`/api/banners/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive }),
        });

        if (!res.ok) {
          const data = await res.json();
          optimisticToggle(id, !isActive);
          toast.error(data.message ?? "Error al actualizar el banner");
          return;
        }

        toast.success(isActive ? "Banner activado correctamente" : "Banner desactivado");
        onRefresh();
      } catch {
        optimisticToggle(id, !isActive);
        toast.error("Error de conexión. Intenta de nuevo.");
      } finally {
        setUpdatingId(null);
      }
    },
    [banners, optimisticToggle, onRefresh]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      const banner = banners.find((b) => b.id === id);
      if (!banner) return;

      if (!confirm(`¿Eliminar "${banner.name}"? Esta acción no se puede deshacer.`)) return;

      optimisticDelete(id);
      try {
        const res = await fetch(`/api/banners/${id}`, { method: "DELETE" });
        if (!res.ok) {
          toast.error("Error al eliminar el banner");
          onRefresh();
          return;
        }
        toast.success("Banner eliminado");
      } catch {
        toast.error("Error de conexión.");
        onRefresh();
      }
    },
    [banners, optimisticDelete, onRefresh]
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = activeBanners.findIndex((b) => b.id === active.id);
      const newIndex = activeBanners.findIndex((b) => b.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;

      const reordered = arrayMove(activeBanners, oldIndex, newIndex);
      const orderedIds = reordered.map((b) => b.id);

      optimisticReorder(orderedIds);

      try {
        const res = await fetch("/api/banners/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderedIds }),
        });
        if (!res.ok) {
          toast.error("Error al reordenar los banners");
          onRefresh();
        }
      } catch {
        toast.error("Error de conexión al reordenar.");
        onRefresh();
      }
    },
    [activeBanners, optimisticReorder, onRefresh]
  );

  // DndContext must live OUTSIDE the <table> to avoid rendering its LiveRegion
  // <div> directly inside <tbody>, which produces invalid HTML and hydration errors.
  // SortableContext is a pure React context provider (zero DOM output) — safe inside <tbody>.
  return (
    <DndContext
      id="banners-dnd"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      modifiers={[restrictToVerticalAxis]}
    >
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full table-fixed">
          <colgroup>
            <col className="w-10" />
            <col />
            <col className="w-52" />
            <col className="w-36" />
            <col className="w-28" />
          </colgroup>
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/40">
              <th className="pl-5 pr-2 py-3" />
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 tracking-wide">
                Nombre del banner
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 tracking-wide">
                Última modificación
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 tracking-wide">
                Activada
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {/* SortableContext renders no DOM — valid inside <tbody> */}
            <SortableContext
              items={activeBanners.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              {activeBanners.map((banner) => (
                <BannerRow
                  key={banner.id}
                  banner={banner}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  isUpdating={updatingId === banner.id}
                />
              ))}
            </SortableContext>

            {inactiveBanners.map((banner) => (
              <BannerRow
                key={banner.id}
                banner={banner}
                onToggle={handleToggle}
                onDelete={handleDelete}
                isUpdating={updatingId === banner.id}
              />
            ))}

            {banners.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gray-100 flex items-center justify-center">
                      <LayoutDashboard className="h-6 w-6 text-gray-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">No hay banners creados</p>
                      <p className="text-xs text-gray-400 mt-0.5">Crea tu primer banner para comenzar</p>
                    </div>
                    <Link
                      href="/banners/new"
                      className="inline-flex items-center gap-1.5 mt-1 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Crear banner
                    </Link>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DndContext>
  );
}
