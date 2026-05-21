"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";

// ── Backdrop ───────────────────────────────────────────────────────────────────

function Backdrop({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      {children}
    </div>
  );
}

// ── Confirm Modal ──────────────────────────────────────────────────────────────

interface ConfirmModalProps {
  title: string;
  description?: string;
  cancelLabel?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  title,
  description,
  cancelLabel = "No, cancelar",
  confirmLabel = "Sí, continuar",
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  return (
    <Backdrop>
      <div className="w-full max-w-[380px] bg-white rounded-2xl p-7 shadow-xl">

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="h-14 w-14 rounded-full bg-amber-50 flex items-center justify-center">
            <AlertCircle className="h-7 w-7 text-amber-500" />
          </div>
        </div>

        {/* Title */}
        <p className="text-center text-[17px] font-bold text-gray-900 leading-snug mb-2">
          {title}
        </p>

        {/* Description */}
        {description ? (
          <p className="text-center text-sm text-gray-500 leading-relaxed mb-6">
            {description}
          </p>
        ) : (
          <div className="mb-6" />
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 h-11 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 h-11 rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Backdrop>
  );
}

// ── Loading Overlay ────────────────────────────────────────────────────────────
// No white card — just a spinner + label on the blurred backdrop.

interface LoadingOverlayProps {
  label: string;
}

export function LoadingOverlay({ label }: LoadingOverlayProps) {
  return (
    <Backdrop>
      <div className="flex flex-col items-center gap-5">
        {/* Green ring spinner */}
        <div className="h-14 w-14 rounded-full border-[3px] border-white/25 border-t-green-400 animate-spin" />
        <p className="text-white text-base font-semibold">{label}</p>
      </div>
    </Backdrop>
  );
}

// ── Success Modal ──────────────────────────────────────────────────────────────

interface SuccessModalProps {
  title: string;
  onConfirm: () => void;
}

export function SuccessModal({ title, onConfirm }: SuccessModalProps) {
  return (
    <Backdrop>
      <div className="w-full max-w-[380px] bg-white rounded-2xl p-7 shadow-xl">

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="h-14 w-14 rounded-full bg-green-50 flex items-center justify-center">
            <CheckCircle2 className="h-7 w-7 text-green-500" />
          </div>
        </div>

        {/* Title */}
        <p className="text-center text-[17px] font-bold text-gray-900 leading-snug mb-6">
          {title}
        </p>

        {/* Full-width CTA */}
        <button
          type="button"
          onClick={onConfirm}
          className="w-full h-11 rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Entendido
        </button>
      </div>
    </Backdrop>
  );
}
