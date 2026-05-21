"use client";

import { useState, useEffect, useRef } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Banner, CtaActionType } from "@/types";
import { Switch } from "@/components/ui/switch";
import { ImageUpload } from "./ImageUpload";
import { ActionTypeCards } from "./ActionTypeCards";
import { ModalEditor } from "./ModalEditor";
import { BannerPreview } from "./BannerPreview";
import { ConfirmModal, LoadingOverlay, SuccessModal } from "./BannerEditorOverlays";

// ── Zod schema ────────────────────────────────────────────────────────────────

const bannerSchema = z
  .object({
    // ── Banner fields ──────────────────────────────────────
    name: z.string().min(1, "El nombre es requerido").max(100),
    imageDesktop: z.string().nullable().optional(),
    imageMobile: z.string().nullable().optional(),
    mobileTitle: z.string().min(1, "El título mobile es requerido").max(200),
    mobileText: z.string().max(500).optional(),
    showCta: z.boolean(),
    ctaText: z.string().max(100).optional(),
    ctaActionType: z.enum(["link", "modal"]).nullable().optional(),
    ctaUrl: z.string().optional(),
    ctaOpenNewTab: z.boolean(),

    // ── Modal fields ───────────────────────────────────────
    modalImageDesktop: z.string().nullable().optional(),
    modalImageMobile: z.string().nullable().optional(),
    modalTitle: z.string().max(200).optional(),
    modalText: z.string().max(120).optional(),
    modalAttributes: z.array(z.object({ value: z.string().max(100) })).max(5).optional(),
    modalAdditionalText: z.string().max(120).optional(),
    modalBtn1Style: z.enum(["primary", "secondary", "tertiary"]).optional(),
    modalBtn1Action: z.enum(["link", "video"]).optional(),
    modalBtn1Text: z.string().max(100).optional(),
    modalBtn1Url: z.string().optional(),
    modalBtn1OpenNewTab: z.boolean(),
    showModalBtn2: z.boolean(),
    modalBtn2Style: z.enum(["primary", "secondary", "tertiary"]).optional(),
    modalBtn2Action: z.enum(["link", "video"]).optional(),
    modalBtn2Text: z.string().max(100).optional(),
    modalBtn2Url: z.string().optional(),
    modalBtn2OpenNewTab: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.showCta) {
      if (!data.ctaText?.trim())
        ctx.addIssue({ code: "custom", path: ["ctaText"], message: "El texto del botón es requerido" });
      if (!data.ctaActionType)
        ctx.addIssue({ code: "custom", path: ["ctaActionType"], message: "Elige un tipo de acción" });

      if (data.ctaActionType === "link") {
        if (!data.ctaUrl?.trim()) {
          ctx.addIssue({ code: "custom", path: ["ctaUrl"], message: "La URL es requerida" });
        } else {
          try { new URL(data.ctaUrl); } catch {
            ctx.addIssue({ code: "custom", path: ["ctaUrl"], message: "Ingresa una URL válida (ej: https://...)" });
          }
        }
      }

      if (data.ctaActionType === "modal") {
        // Validate modal title
        if (!data.modalTitle?.trim())
          ctx.addIssue({ code: "custom", path: ["modalTitle"], message: "El título del modal es requerido" });

        // Validate btn1
        if (!data.modalBtn1Text?.trim())
          ctx.addIssue({ code: "custom", path: ["modalBtn1Text"], message: "El texto del botón es requerido" });
        if (!data.modalBtn1Url?.trim()) {
          ctx.addIssue({ code: "custom", path: ["modalBtn1Url"], message: "La URL es requerida" });
        } else {
          try { new URL(data.modalBtn1Url); } catch {
            ctx.addIssue({ code: "custom", path: ["modalBtn1Url"], message: "Ingresa una URL válida" });
          }
        }

        // Validate btn2 (only when shown)
        if (data.showModalBtn2) {
          if (!data.modalBtn2Text?.trim())
            ctx.addIssue({ code: "custom", path: ["modalBtn2Text"], message: "El texto del botón es requerido" });
          if (!data.modalBtn2Url?.trim()) {
            ctx.addIssue({ code: "custom", path: ["modalBtn2Url"], message: "La URL es requerida" });
          } else {
            try { new URL(data.modalBtn2Url); } catch {
              ctx.addIssue({ code: "custom", path: ["modalBtn2Url"], message: "Ingresa una URL válida" });
            }
          }
        }
      }
    }
  });

export type BannerFormValues = z.infer<typeof bannerSchema>;

// ── Tab error field mapping ────────────────────────────────────────────────────
// Defined at module level (stable constants) so computed values inside the
// component don't recreate the arrays on every render.

const BANNER_TAB_ERROR_FIELDS: ReadonlyArray<keyof BannerFormValues> = [
  "mobileTitle", "ctaText", "ctaActionType", "ctaUrl",
];

const MODAL_TAB_ERROR_FIELDS: ReadonlyArray<keyof BannerFormValues> = [
  "modalTitle", "modalBtn1Text", "modalBtn1Url",
  "modalBtn2Text", "modalBtn2Url",
];

// ── UX phase ──────────────────────────────────────────────────────────────────
// Drives the overlay state machine: idle → confirm-save/confirm-exit → loading → success.
type UxPhase = "idle" | "confirm-exit" | "confirm-save" | "loading" | "success";

// ── Props ─────────────────────────────────────────────────────────────────────

interface BannerEditorProps {
  mode: "create" | "edit";
  initialData?: Banner;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const inputCn =
  "w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white";

const textareaCn =
  "w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow resize-none bg-white";

function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-red-500">{message}</p> : null;
}

// Safe parse JSON attributes from DB
function parseAttributes(raw?: string | null): { value: string }[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw) as string[];
    return Array.isArray(arr) ? arr.map((v) => ({ value: v })) : [];
  } catch {
    return [];
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export function BannerEditor({ mode, initialData }: BannerEditorProps) {
  const router = useRouter();
  const [uxPhase, setUxPhase] = useState<UxPhase>("idle");
  const pendingDataRef = useRef<BannerFormValues | null>(null);
  const [activeTab, setActiveTab] = useState<"banner" | "modal">("banner");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<BannerFormValues>({
    resolver: zodResolver(bannerSchema),
    // "onChange" keeps errors reactive as the user types, so tab indicators
    // update in real-time without requiring a submit attempt first.
    mode: "onChange",
    defaultValues: {
      // ── Banner ──
      // In create mode: pre-fill text fields so the preview looks real immediately.
      // In edit mode: use saved values (null → empty string, never fake text).
      name: initialData?.name ?? "",
      imageDesktop: initialData?.imageDesktop ?? null,     // never pre-filled
      imageMobile:  initialData?.imageMobile  ?? null,     // never pre-filled
      mobileTitle:  mode === "create" ? "Ingresar título"  : (initialData?.mobileTitle  ?? ""),
      mobileText:   mode === "create" ? "Ingresar texto"   : (initialData?.mobileText   ?? ""),
      showCta:      initialData?.showCta ?? true,
      ctaText:      mode === "create" ? "Ingresar texto"   : (initialData?.ctaText      ?? ""),
      ctaActionType: (initialData?.ctaActionType as CtaActionType) ?? "link",
      ctaUrl:       initialData?.ctaUrl ?? "",             // never pre-filled (URL)
      ctaOpenNewTab: initialData?.ctaOpenNewTab ?? true,
      // ── Modal ──
      modalImageDesktop: initialData?.modalImageDesktop ?? null,  // never pre-filled
      modalImageMobile:  initialData?.modalImageMobile  ?? null,  // never pre-filled
      modalTitle:         mode === "create" ? "Ingresar título"          : (initialData?.modalTitle         ?? ""),
      modalText:          mode === "create" ? "Ingresar texto"           : (initialData?.modalText          ?? ""),
      modalAdditionalText: mode === "create" ? "Ingresar texto adicional" : (initialData?.modalAdditionalText ?? ""),
      modalAttributes: mode === "create"
        ? [{ value: "Ingresar atributo" }, { value: "Ingresar atributo" }]
        : parseAttributes(initialData?.modalAttributes),
      modalBtn1Style:  (initialData?.modalBtn1Style  as "primary" | "secondary" | "tertiary") ?? "primary",
      modalBtn1Action: (initialData?.modalBtn1Action as "link" | "video") ?? "link",
      modalBtn1Text:   mode === "create" ? "Ingresar texto" : (initialData?.modalBtn1Text ?? ""),
      modalBtn1Url:    initialData?.modalBtn1Url ?? "",    // never pre-filled (URL)
      modalBtn1OpenNewTab: initialData?.modalBtn1OpenNewTab ?? true,
      showModalBtn2: initialData?.showModalBtn2 ?? false,
      modalBtn2Style:  (initialData?.modalBtn2Style  as "primary" | "secondary" | "tertiary") ?? "secondary",
      modalBtn2Action: (initialData?.modalBtn2Action as "link" | "video") ?? "link",
      modalBtn2Text:   mode === "create" ? "Ingresar texto" : (initialData?.modalBtn2Text ?? ""),
      modalBtn2Url:    initialData?.modalBtn2Url ?? "",    // never pre-filled (URL)
      modalBtn2OpenNewTab: initialData?.modalBtn2OpenNewTab ?? true,
    },
  });

  // ── Tab error indicators ──────────────────────────────────────────────────
  // True when formState.errors contains at least one key that belongs to that tab.
  // Reacts in real-time because mode:"onChange" keeps errors up-to-date.
  const bannerTabHasErrors = BANNER_TAB_ERROR_FIELDS.some((f) => f in errors);
  const modalTabHasErrors  = MODAL_TAB_ERROR_FIELDS.some((f) => f in errors);

  // Live preview
  const watchedValues = useWatch({ control });
  const showCta = useWatch({ control, name: "showCta" });
  const ctaActionType = useWatch({ control, name: "ctaActionType" });

  // Reset to banner tab when action type is no longer "modal"
  useEffect(() => {
    if (ctaActionType !== "modal") setActiveTab("banner");
  }, [ctaActionType]);

  // ── API call ────────────────────────────────────────────────────────────────
  // Shared by both create and edit flows. Shows the loading overlay while
  // running and the success modal on completion. On API error it reverts to idle
  // and shows a toast so the user can retry without leaving the editor.

  const executeApiCall = async (data: BannerFormValues) => {
    setUxPhase("loading");
    try {
      const isModal = data.showCta && data.ctaActionType === "modal";
      const attrJson =
        isModal && (data.modalAttributes?.length ?? 0) > 0
          ? JSON.stringify(data.modalAttributes!.map((a) => a.value).filter((v) => v.trim()))
          : null;

      const payload = {
        name: data.name,
        imageDesktop: data.imageDesktop ?? null,
        imageMobile: data.imageMobile ?? null,
        mobileTitle: data.mobileTitle,
        mobileText: data.mobileText || null,
        showCta: data.showCta,
        ctaText: data.showCta ? data.ctaText || null : null,
        ctaActionType: data.showCta ? data.ctaActionType || null : null,
        ctaUrl: data.showCta && data.ctaActionType === "link" ? data.ctaUrl || null : null,
        ctaOpenNewTab: data.showCta && data.ctaActionType === "link" ? data.ctaOpenNewTab : true,
        // Modal fields
        modalImageDesktop: isModal ? data.modalImageDesktop ?? null : null,
        modalImageMobile: isModal ? data.modalImageMobile ?? null : null,
        modalTitle: isModal ? data.modalTitle || null : null,
        modalText: isModal ? data.modalText || null : null,
        modalAttributes: attrJson,
        modalAdditionalText: isModal ? data.modalAdditionalText || null : null,
        modalBtn1Style: isModal ? data.modalBtn1Style || null : null,
        modalBtn1Action: isModal ? data.modalBtn1Action || null : null,
        modalBtn1Text: isModal ? data.modalBtn1Text || null : null,
        modalBtn1Url: isModal ? data.modalBtn1Url || null : null,
        modalBtn1OpenNewTab: isModal ? data.modalBtn1OpenNewTab : true,
        showModalBtn2: isModal ? data.showModalBtn2 : false,
        modalBtn2Style: isModal && data.showModalBtn2 ? data.modalBtn2Style || null : null,
        modalBtn2Action: isModal && data.showModalBtn2 ? data.modalBtn2Action || null : null,
        modalBtn2Text: isModal && data.showModalBtn2 ? data.modalBtn2Text || null : null,
        modalBtn2Url: isModal && data.showModalBtn2 ? data.modalBtn2Url || null : null,
        modalBtn2OpenNewTab: isModal && data.showModalBtn2 ? data.modalBtn2OpenNewTab : true,
      };

      let res: Response;

      if (mode === "create") {
        const createRes = await fetch("/api/banners", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: data.name }),
        });
        if (!createRes.ok) {
          const err = await createRes.json();
          toast.error(err.message ?? "Error al crear el banner");
          setUxPhase("idle");
          return;
        }
        const created: Banner = await createRes.json();
        res = await fetch(`/api/banners/${created.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`/api/banners/${initialData!.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.message ?? "Error al guardar el banner");
        setUxPhase("idle");
        return;
      }

      setUxPhase("success");
    } catch {
      toast.error("Error de conexión. Intenta de nuevo.");
      setUxPhase("idle");
    }
  };

  // ── RHF submit handler ─────────────────────────────────────────────────────
  // Create: go straight to the API (no confirmation needed — user just clicked "Crear").
  // Edit: store validated data and ask for confirmation first.

  const onSubmit = (data: BannerFormValues) => {
    if (mode === "create") {
      void executeApiCall(data);
    } else {
      pendingDataRef.current = data;
      setUxPhase("confirm-save");
    }
  };

  const handleConfirmSave = () => void executeApiCall(pendingDataRef.current!);

  const handleSuccess = () => {
    router.push("/banners");
    router.refresh();
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  const showModalTabs = ctaActionType === "modal" && showCta;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 min-h-0 bg-white">

      {/* ══ TOP BAR ══════════════════════════════════════════════════════════ */}
      <div className="flex-shrink-0 px-8 pt-6 pb-5 border-b border-gray-100">
        <button
          type="button"
          onClick={() => {
            if (isDirty) {
              setUxPhase("confirm-exit");
            } else {
              router.push("/banners");
            }
          }}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ChevronLeft className="h-4 w-4" />
          Atrás
        </button>
        <div>
          <Label required>Nombre del banner</Label>
          <input
            {...register("name")}
            type="text"
            placeholder="Banner 01"
            autoFocus
            className={cn(inputCn, errors.name && "border-red-300 focus:ring-red-400")}
          />
          <FieldError message={errors.name?.message} />
        </div>
      </div>

      {/* ══ BODY — two columns ════════════════════════════════════════════════ */}
      <div className="flex flex-1 min-h-0">

        {/* LEFT — form panel (flex column so tab header stays fixed above scroll) */}
        <div className="w-[500px] flex-shrink-0 flex flex-col overflow-hidden bg-white">

          {/* ── Tab switcher — sticky, never scrolls ── */}
          {showModalTabs && (
            <div className="flex-shrink-0 px-8 py-3 border-b border-gray-100 bg-white">
              <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
                {/* Banner tab */}
                <button
                  type="button"
                  onClick={() => setActiveTab("banner")}
                  className={cn(
                    "flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-sm font-medium rounded-md transition-all",
                    activeTab === "banner"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  Banner
                  {bannerTabHasErrors && (
                    <AlertCircle className="h-3.5 w-3.5 text-red-500 flex-shrink-0" />
                  )}
                </button>

                {/* Modal tab */}
                <button
                  type="button"
                  onClick={() => setActiveTab("modal")}
                  className={cn(
                    "flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-sm font-medium rounded-md transition-all",
                    activeTab === "modal"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  Modal
                  {modalTabHasErrors && (
                    <AlertCircle className="h-3.5 w-3.5 text-red-500 flex-shrink-0" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ── Scrollable content ── */}
          <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4">

          {/* ── Banner tab ─────────────────────────────────────── */}
          {activeTab === "banner" && (
            <div className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100 overflow-hidden">

              {/* Diseño del Banner */}
              <div className="px-5 pt-5 pb-5 space-y-3">
                <h3 className="text-sm font-semibold text-gray-800">Diseño del Banner</h3>
                <Controller
                  name="imageDesktop"
                  control={control}
                  render={({ field }) => (
                    <ImageUpload
                      label="Banner desktop"
                      hint="JPG, PNG, WEBP – Máx. 500 kb. Medida 200x232px"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                <Controller
                  name="imageMobile"
                  control={control}
                  render={({ field }) => (
                    <ImageUpload
                      label="Banner mobile"
                      hint="JPG, PNG, WEBP – Máx. 500 kb. Medida 40x40px"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>

              {/* Banner mobile content */}
              <div className="px-5 pt-5 pb-5 space-y-4">
                <h3 className="text-sm font-semibold text-gray-800">Banner mobile</h3>
                <div>
                  <Label required>Titulo</Label>
                  <input
                    {...register("mobileTitle")}
                    type="text"
                    placeholder="Ingresar título"
                    className={cn(inputCn, errors.mobileTitle && "border-red-300 focus:ring-red-400")}
                  />
                  <FieldError message={errors.mobileTitle?.message} />
                </div>
                <div>
                  <Label>Texto (Opcional)</Label>
                  <input
                    {...register("mobileText")}
                    type="text"
                    placeholder="Ingresar texto"
                    className={inputCn}
                  />
                </div>
              </div>

              {/* CTA */}
              <div className="px-5 pt-5 pb-5 space-y-4">
                {/* Toggle */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Mostrar botón de banner</span>
                  <Controller
                    name="showCta"
                    control={control}
                    render={({ field }) => (
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                </div>

                {/* CTA fields */}
                {showCta && (
                  <div className="space-y-4 pt-3 border-t border-gray-100">
                    <div>
                      <Label required>Texto del botón</Label>
                      <input
                        {...register("ctaText")}
                        type="text"
                        placeholder="Ingresar texto"
                        className={cn(inputCn, errors.ctaText && "border-red-300 focus:ring-red-400")}
                      />
                      <FieldError message={errors.ctaText?.message} />
                    </div>

                    <div>
                      <Label>Acción del botón</Label>
                      <Controller
                        name="ctaActionType"
                        control={control}
                        render={({ field }) => (
                          <ActionTypeCards
                            value={field.value as CtaActionType | null}
                            onChange={(val) => {
                              field.onChange(val);
                              if (val === "link") {
                                setValue("ctaUrl", "");
                              }
                            }}
                          />
                        )}
                      />
                      <FieldError message={errors.ctaActionType?.message} />
                    </div>

                    {/* Link fields */}
                    {ctaActionType === "link" && (
                      <div className="space-y-3 rounded-lg bg-gray-50 border border-gray-200 p-4">
                        <div>
                          <Label required>URL de botón</Label>
                          <input
                            {...register("ctaUrl")}
                            type="text"
                            placeholder="Ingresar URL"
                            className={cn(inputCn, errors.ctaUrl && "border-red-300 focus:ring-red-400")}
                          />
                          <FieldError message={errors.ctaUrl?.message} />
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div>
                            <p className="text-sm font-medium text-gray-700">Abrir en otra pestaña</p>
                            <p className="text-xs text-gray-400 mt-0.5">Abre el enlace en una nueva pestaña</p>
                          </div>
                          <Controller
                            name="ctaOpenNewTab"
                            control={control}
                            render={({ field }) => (
                              <Switch checked={field.value} onCheckedChange={field.onChange} />
                            )}
                          />
                        </div>
                      </div>
                    )}

                    {/* When modal is selected — hint to switch tab */}
                    {ctaActionType === "modal" && (
                      <div className="rounded-lg bg-blue-50 border border-blue-100 px-4 py-3">
                        <p className="text-xs text-blue-600 font-medium">
                          Configura el contenido del modal en la pestaña{" "}
                          <button
                            type="button"
                            onClick={() => setActiveTab("modal")}
                            className="underline underline-offset-2 hover:text-blue-700"
                          >
                            Modal →
                          </button>
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Modal tab ──────────────────────────────────────── */}
          {activeTab === "modal" && (
            <ModalEditor
              control={control}
              register={register}
              setValue={setValue}
              errors={errors}
            />
          )}

          <div className="h-2" />
          </div> {/* end scrollable content */}
        </div>

        {/* RIGHT — preview panel */}
        <div className="flex-1 flex flex-col min-h-0">
          <BannerPreview
            values={watchedValues as BannerFormValues}
            activeTab={activeTab}
          />
        </div>
      </div>

      {/* ══ FOOTER ═══════════════════════════════════════════════════════════ */}
      <div className="flex-shrink-0 px-8 py-4 border-t border-gray-100 bg-white flex items-center justify-end">
        <button
          type="submit"
          disabled={uxPhase !== "idle"}
          className={cn(
            "inline-flex items-center gap-2 h-10 px-6 rounded-lg text-sm font-semibold text-white transition-colors",
            uxPhase !== "idle" ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
          )}
        >
          {mode === "create" ? "Crear banner" : "Guardar cambios"}
        </button>
      </div>

      {/* ══ UX OVERLAYS ══════════════════════════════════════════════════════ */}

      {/* CASE 1 — Exit without saving */}
      {uxPhase === "confirm-exit" && (
        <ConfirmModal
          title="¿Estás seguro de salir?"
          description="Los cambios que realizaste no se guardarán."
          cancelLabel="No, cancelar"
          confirmLabel="Sí, salir"
          onCancel={() => setUxPhase("idle")}
          onConfirm={() => router.push("/banners")}
        />
      )}

      {/* CASE 3 — Edit: confirm before updating */}
      {uxPhase === "confirm-save" && (
        <ConfirmModal
          title="¿Estás seguro de actualizar el banner?"
          cancelLabel="No, cancelar"
          confirmLabel="Sí, actualizar"
          onCancel={() => setUxPhase("idle")}
          onConfirm={handleConfirmSave}
        />
      )}

      {/* CASES 2 & 3 — Loading */}
      {uxPhase === "loading" && (
        <LoadingOverlay label={mode === "create" ? "Creando..." : "Actualizando..."} />
      )}

      {/* CASES 2 & 3 — Success */}
      {uxPhase === "success" && (
        <SuccessModal
          title={mode === "create" ? "¡Banner creado con éxito!" : "¡Banner actualizado con éxito!"}
          onConfirm={handleSuccess}
        />
      )}
    </form>
  );
}
