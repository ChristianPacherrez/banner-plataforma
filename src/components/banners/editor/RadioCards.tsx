"use client";

import { cn } from "@/lib/utils";

export interface RadioOption<T extends string> {
  value: T;
  label: string;
  description: string;
}

interface RadioCardsProps<T extends string> {
  value: T | null | undefined;
  onChange: (value: T) => void;
  options: RadioOption<T>[];
}

export function RadioCards<T extends string>({ value, onChange, options }: RadioCardsProps<T>) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "text-left rounded-lg border-2 p-3 transition-all",
              selected
                ? "border-teal-500 bg-teal-50/60"
                : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
            )}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <div
                className={cn(
                  "w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 flex items-center justify-center",
                  selected ? "border-teal-500" : "border-gray-300"
                )}
              >
                {selected && <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />}
              </div>
              <span className={cn("text-xs font-semibold", selected ? "text-teal-700" : "text-gray-600")}>
                {opt.label}
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-snug pl-5">{opt.description}</p>
          </button>
        );
      })}
    </div>
  );
}
