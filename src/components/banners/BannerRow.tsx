"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Trash2, Pencil, AlignJustify } from "lucide-react";
import Link from "next/link";
import { Switch } from "@/components/ui/switch";
import { Banner } from "@/types";
import { formatDate, cn } from "@/lib/utils";

interface BannerRowProps {
  banner: Banner;
  onToggle: (id: string, isActive: boolean) => void;
  onDelete: (id: string) => void;
  isUpdating?: boolean;
}

export function BannerRow({ banner, onToggle, onDelete, isUpdating }: BannerRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: banner.id,
    disabled: !banner.isActive,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={cn(
        "border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors",
        isDragging && "opacity-50 bg-blue-50/60 shadow-sm z-10",
        isUpdating && "opacity-60"
      )}
    >
      {/* Drag handle */}
      <td className="pl-5 pr-2 py-0 w-10">
        <button
          {...attributes}
          {...listeners}
          className={cn(
            "flex items-center justify-center h-[52px] w-6 transition-colors",
            banner.isActive
              ? "text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing"
              : "text-gray-200 cursor-not-allowed"
          )}
          disabled={!banner.isActive}
          title={
            banner.isActive
              ? "Arrastrar para reordenar"
              : "Solo se pueden reordenar banners activos"
          }
        >
          <AlignJustify className="h-4 w-4" />
        </button>
      </td>

      {/* Name */}
      <td className="px-4 py-4">
        <Link
          href={`/banners/${banner.id}/edit`}
          className={cn(
            "text-sm font-medium leading-snug hover:underline underline-offset-2",
            banner.isActive
              ? "text-gray-800 hover:text-gray-900"
              : "text-gray-400 hover:text-gray-500"
          )}
        >
          {banner.name}
        </Link>
      </td>

      {/* Last modified */}
      <td className="px-4 py-4 w-52">
        <span className={cn("text-sm", banner.isActive ? "text-gray-500" : "text-gray-400")}>
          {formatDate(banner.updatedAt)}
        </span>
      </td>

      {/* Toggle */}
      <td className="px-4 py-4 w-36">
        <Switch
          checked={banner.isActive}
          onCheckedChange={(checked) => onToggle(banner.id, checked)}
          disabled={isUpdating}
        />
      </td>

      {/* Actions — always visible */}
      <td className="px-4 py-4 w-28">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onDelete(banner.id)}
            className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Eliminar banner"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <Link
            href={`/banners/${banner.id}/edit`}
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            title="Editar banner"
          >
            <Pencil className="h-4 w-4" />
          </Link>
        </div>
      </td>
    </tr>
  );
}
