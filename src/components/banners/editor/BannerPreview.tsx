"use client";

import { useState } from "react";
import { Monitor, Smartphone, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { BannerFormValues } from "./BannerEditor";
import { ModalPreview } from "./ModalPreview";

// Checkered placeholder pattern
const CHECKERED: React.CSSProperties = {
  backgroundImage: `
    linear-gradient(45deg, #e2e8f0 25%, transparent 25%),
    linear-gradient(-45deg, #e2e8f0 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e2e8f0 75%),
    linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)
  `,
  backgroundSize: "20px 20px",
  backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
  backgroundColor: "#f8fafc",
};

type ViewMode = "desktop" | "mobile";

interface BannerPreviewProps {
  values: BannerFormValues;
  activeTab: "banner" | "modal";
}

export function BannerPreview({ values, activeTab }: BannerPreviewProps) {
  const [mode, setMode] = useState<ViewMode>("desktop");

  const showCta = values.showCta;
  // CTA button: always show when active (ctaText required by form validation)
  const ctaText = values.ctaText?.trim() ?? "";
  // Required — always show; optional — hide preview block when user clears it
  const mobileTitle = values.mobileTitle?.trim() ?? "";
  const mobileText  = values.mobileText?.trim()  ?? "";

  return (
    <div className="flex flex-col flex-1 min-h-0 border-l border-gray-200">
      {/* ── Header ────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
        <span className="text-sm text-gray-500 font-medium">Vista previa</span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setMode("desktop")}
            className={cn(
              "p-2 rounded-md transition-colors",
              mode === "desktop"
                ? "text-gray-700 bg-gray-100"
                : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
            )}
            title="Vista desktop"
          >
            <Monitor className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => setMode("mobile")}
            className={cn(
              "p-2 rounded-md transition-colors",
              mode === "mobile"
                ? "text-gray-700 bg-gray-100"
                : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
            )}
            title="Vista mobile"
          >
            <Smartphone className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {/* ── Preview area ──────────────────────────────────── */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-white flex items-start justify-center px-10 py-10">
        {activeTab === "modal" ? (
          <ModalPreview values={values} viewMode={mode} />
        ) : mode === "desktop" ? (
          <DesktopPreview
            image={values.imageDesktop}
            showCta={showCta}
            ctaText={ctaText}
          />
        ) : (
          <MobilePreview
            image={values.imageMobile}
            title={mobileTitle}
            text={mobileText}
            showCta={showCta}
          />
        )}
      </div>
    </div>
  );
}

// ── Desktop banner preview ─────────────────────────────────────────────────────

function DesktopPreview({
  image,
  showCta,
  ctaText,
}: {
  image?: string | null;
  showCta: boolean;
  ctaText: string;
}) {
  return (
    <div className="w-full max-w-[300px]">
      <div
        className="relative w-full rounded-2xl overflow-hidden shadow-sm border border-gray-200"
        style={{ aspectRatio: "200 / 232" }}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="Banner desktop" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full" style={CHECKERED} />
        )}

        {showCta && (
          <div className="absolute inset-x-0 bottom-0 p-4 flex justify-center">
            <button
              type="button"
              className="px-5 py-2 bg-green-500 text-white text-sm font-semibold rounded-lg shadow hover:bg-green-600 transition-colors"
            >
              {ctaText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Mobile banner preview ──────────────────────────────────────────────────────

function MobilePreview({
  image,
  title,
  text,
  showCta,
}: {
  image?: string | null;
  title: string;
  text: string;
  showCta: boolean;
}) {
  return (
    <div className="w-full max-w-[400px]">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 p-3">
          {/* Thumbnail */}
          <div
            className="w-10 h-10 flex-shrink-0 rounded-lg overflow-hidden border border-gray-100"
            style={image ? undefined : CHECKERED}
          >
            {image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="thumbnail" className="w-full h-full object-cover" />
            )}
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 leading-snug truncate">{title}</p>
            {/* mobileText is optional — hide the line when field is empty */}
            {text && <p className="text-xs text-gray-400 truncate mt-0.5">{text}</p>}
          </div>

          {/* Chevron: only when CTA is active */}
          {showCta && <ChevronRight className="h-4 w-4 flex-shrink-0 text-gray-400" />}
        </div>
      </div>
    </div>
  );
}
