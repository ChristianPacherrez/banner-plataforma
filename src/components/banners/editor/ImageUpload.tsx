"use client";

import { useCallback, useRef, useState } from "react";
import { Paperclip, X, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  label: string;
  hint: string;
  value?: string | null;
  onChange: (dataUrl: string | null) => void;
  maxKb?: number;
}

export function ImageUpload({ label, hint, value, onChange, maxKb = 300 }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(
    (file: File) => {
      setError(null);
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Solo se permiten JPG, PNG o WEBP");
        return;
      }
      if (file.size > maxKb * 1024) {
        setError(`El archivo debe pesar menos de ${maxKb} kb`);
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => onChange(e.target?.result as string);
      reader.readAsDataURL(file);
    },
    [maxKb, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-1">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleChange}
      />

      {value ? (
        <div className="relative rounded-lg border border-gray-200 overflow-hidden group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt={label} className="w-full h-28 object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-3 py-1.5 bg-white text-gray-700 text-xs font-medium rounded-md hover:bg-gray-50"
            >
              Cambiar
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="p-1.5 bg-white text-red-500 rounded-md hover:bg-red-50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "rounded-lg border-2 border-dashed cursor-pointer transition-all",
            "flex items-center justify-between px-4 py-3.5 gap-3",
            isDragging
              ? "border-blue-400 bg-blue-50"
              : "border-blue-200 bg-blue-50/40 hover:border-blue-300 hover:bg-blue-50"
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-md bg-white border border-gray-200 flex items-center justify-center flex-shrink-0 shadow-sm">
              <ImageIcon className="h-4 w-4 text-gray-400" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{hint}</p>
            </div>
          </div>
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-blue-400 text-blue-600 text-xs font-medium hover:bg-blue-50 bg-white flex-shrink-0 transition-colors"
          >
            <Paperclip className="h-3 w-3" />
            Adjuntar
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
