"use client";

import { X, Check, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BannerFormValues } from "./BannerEditor";

// ── Checkered placeholder ──────────────────────────────────────────────────────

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

// ── Modal button ───────────────────────────────────────────────────────────────

function ModalBtn({
  style,
  text,
  action,
  fullWidth = false,
}: {
  style?: string | null;
  text?: string | null;
  action?: string | null;
  fullWidth?: boolean;
}) {
  const label = text?.trim() || "Ingresar texto";
  const showPlay = action === "video";

  const base = cn(
    "inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-semibold py-2.5 px-4 transition-colors",
    fullWidth && "w-full"
  );

  const content = (
    <>
      {showPlay && <Play className="h-3.5 w-3.5 fill-current flex-shrink-0" />}
      {label}
    </>
  );

  if (style === "secondary")
    return (
      <button type="button" className={cn(base, "border border-green-500 text-gray-900 bg-white hover:bg-green-50")}>
        {content}
      </button>
    );
  if (style === "tertiary")
    return (
      <button type="button" className={cn(base, "text-gray-600 underline underline-offset-2 hover:text-gray-800")}>
        {content}
      </button>
    );
  // primary (default)
  return (
    <button type="button" className={cn(base, "bg-green-500 text-white hover:bg-green-600")}>
      {content}
    </button>
  );
}

// ── Shared props ───────────────────────────────────────────────────────────────

interface ModalPreviewProps {
  values: BannerFormValues;
  viewMode: "desktop" | "mobile";
}

interface ModalContentProps {
  image?: string | null;
  title: string;
  text: string;
  attributes: string[];
  additionalText: string;
  btn1Style?: string | null;
  btn1Text?: string | null;
  btn1Action?: string | null;
  btn2Style?: string | null;
  btn2Text?: string | null;
  btn2Action?: string | null;
  showBtn2: boolean;
}

// ── Main component ─────────────────────────────────────────────────────────────

export function ModalPreview({ values, viewMode }: ModalPreviewProps) {
  // Required fields always shown; optional fields hidden when user clears them.
  // Fields come pre-filled in create mode, so preview looks real from the start.
  // When the user explicitly clears an optional field → hide that section.
  const title          = values.modalTitle?.trim()           ?? "";
  const text           = values.modalText?.trim()            ?? "";
  const additionalText = values.modalAdditionalText?.trim()  ?? "";

  // Only show attributes that have actual content — empty entries are hidden
  const attributes = (values.modalAttributes ?? [])
    .map((a) => a.value?.trim())
    .filter(Boolean) as string[];

  const showBtn2  = values.showModalBtn2;

  const sharedProps: ModalContentProps = {
    title,
    text,
    attributes,
    additionalText,
    btn1Style:  values.modalBtn1Style,
    btn1Text:   values.modalBtn1Text,
    btn1Action: values.modalBtn1Action,
    btn2Style:  values.modalBtn2Style,
    btn2Text:   values.modalBtn2Text,
    btn2Action: values.modalBtn2Action,
    showBtn2,
  };

  if (viewMode === "desktop") {
    return <DesktopModal {...sharedProps} image={values.modalImageDesktop} />;
  }
  return <MobileModal {...sharedProps} image={values.modalImageMobile} />;
}

// ── Desktop modal ──────────────────────────────────────────────────────────────
//
//  ┌─────────────────────────────────────────────────────────────┐
//  │  [  IMAGE 346×336  ]  │  Title                          [×] │
//  │  (with 12px padding)  │  Text                               │
//  │  (rounded-lg image)   │  ✓ attr …                           │
//  │                       │  Additional text                    │
//  │                       │  [btn2 secondary]  [btn1 primary]   │
//  └─────────────────────────────────────────────────────────────┘

function DesktopModal({
  image, title, text, attributes, additionalText,
  btn1Style, btn1Text, btn1Action,
  btn2Style, btn2Text, btn2Action,
  showBtn2,
}: ModalContentProps) {
  return (
    <div className="relative flex w-full max-w-[640px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden min-h-[272px]">

      {/* ── X button — fixed top-right, above columns ── */}
      <button
        type="button"
        className="absolute top-3.5 right-3.5 z-10 p-1 text-gray-400 hover:text-gray-500 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>

      {/* ── LEFT: image column with 12px internal padding + 8px radius ── */}
      <div className="w-[280px] flex-shrink-0 flex flex-col p-3">
        {/*
          relative + flex-1 so it fills the column height.
          overflow-hidden + rounded-lg clip the image/checkered.
        */}
        <div className="relative flex-1 rounded-lg overflow-hidden">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt="modal"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0" style={CHECKERED} />
          )}
        </div>
      </div>

      {/* ── RIGHT: content column ── */}
      <div className="flex flex-col flex-1 min-w-0 px-5 pt-5 pb-5 pr-12">

        {/* Body — stacked with consistent spacing */}
        <div className="flex-1 space-y-2.5">
          {/* Title always shown (required field) */}
          <p className="text-[17px] font-bold text-gray-900 leading-snug">
            {title}
          </p>
          {/* Optional fields: hidden when user clears them */}
          {text && <p className="text-sm text-gray-500 leading-relaxed">{text}</p>}
          {attributes.length > 0 && (
            <div className="space-y-1.5 pt-0.5">
              {attributes.map((attr, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                  <span className="text-sm text-gray-600">{attr}</span>
                </div>
              ))}
            </div>
          )}
          {additionalText && (
            <p className="text-xs text-gray-400 leading-relaxed">{additionalText}</p>
          )}
        </div>

        {/*
          Buttons:
          • 2 buttons  → [btn2 adicional / LEFT]  [btn1 principal / RIGHT]
          • 1 button   → [btn1 full-width]
        */}
        <div className="mt-5 flex items-center gap-2.5">
          {showBtn2 && (
            <div className="flex-1">
              <ModalBtn style={btn2Style} text={btn2Text} action={btn2Action} fullWidth />
            </div>
          )}
          <div className={showBtn2 ? "flex-1" : "w-full"}>
            <ModalBtn style={btn1Style} text={btn1Text} action={btn1Action} fullWidth />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Mobile modal ───────────────────────────────────────────────────────────────
//
//  ┌──────────────────────────┐
//  │ Title                [×] │
//  │ [IMAGE 296×180]          │
//  │ Text                     │
//  │ ✓ attr …                 │
//  │ Additional text          │
//  │ [btn1 primary — full]    │
//  │ [btn2 secondary — full]  │
//  └──────────────────────────┘

function MobileModal({
  image, title, text, attributes, additionalText,
  btn1Style, btn1Text, btn1Action,
  btn2Style, btn2Text, btn2Action,
  showBtn2,
}: ModalContentProps) {
  return (
    <div className="w-full max-w-[340px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

      {/* Header: title + X */}
      <div className="flex items-start justify-between px-4 pt-4 pb-3">
        <p className="text-[15px] font-bold text-gray-900 leading-snug pr-3">{title}</p>
        <button
          type="button"
          className="p-0.5 text-gray-400 hover:text-gray-500 flex-shrink-0 mt-0.5 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Image — 296×180 landscape with 8px radius */}
      <div
        className="mx-4 rounded-lg overflow-hidden"
        style={{ ...(image ? {} : CHECKERED), aspectRatio: "296 / 180" }}
      >
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="modal" className="w-full h-full object-cover" />
        )}
      </div>

      {/* Body — only renders when there's something to show */}
      {(text || attributes.length > 0 || additionalText) && (
        <div className="px-4 pt-3 space-y-2">
          {text && <p className="text-sm text-gray-500 leading-relaxed">{text}</p>}
          {attributes.length > 0 && (
            <div className="space-y-1.5">
              {attributes.map((attr, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                  <span className="text-sm text-gray-600">{attr}</span>
                </div>
              ))}
            </div>
          )}
          {additionalText && (
            <p className="text-xs text-gray-400 leading-relaxed">{additionalText}</p>
          )}
        </div>
      )}

      {/* Buttons — stacked: btn1 principal TOP, btn2 adicional BOTTOM */}
      <div className="px-4 pt-3 pb-4 space-y-2.5">
        <ModalBtn style={btn1Style} text={btn1Text} action={btn1Action} fullWidth />
        {showBtn2 && (
          <ModalBtn style={btn2Style} text={btn2Text} action={btn2Action} fullWidth />
        )}
      </div>
    </div>
  );
}
