"use client";

import {
  Control,
  Controller,
  UseFormRegister,
  UseFormSetValue,
  FieldErrors,
  useFieldArray,
  useWatch,
} from "react-hook-form";
import { AlignJustify, Trash2, Plus, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BannerFormValues } from "./BannerEditor";
import { ImageUpload } from "./ImageUpload";
import { RadioCards, RadioOption } from "./RadioCards";
import { Switch } from "@/components/ui/switch";

// ── Shared styles ─────────────────────────────────────────────────────────────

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

// ── Action options ─────────────────────────────────────────────────────────────

const BTN_ACTION_OPTIONS: RadioOption<"link" | "video">[] = [
  {
    value: "link",
    label: "Abrir enlace",
    description: "El botón redireccionará a una página o enlace externo.",
  },
  {
    value: "video",
    label: "Abrir video",
    description: "El botón mostrará un video dentro de la plataforma.",
  },
];

// ── StyleSelect ───────────────────────────────────────────────────────────────

function StyleSelect({ name, register }: { name: "modalBtn1Style" | "modalBtn2Style"; register: UseFormRegister<BannerFormValues> }) {
  return (
    <div className="relative">
      <select {...register(name)} className={cn(inputCn, "appearance-none pr-8 cursor-pointer")}>
        <option value="primary">Primario</option>
        <option value="secondary">Secundario</option>
        <option value="tertiary">Terciario</option>
      </select>
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
    </div>
  );
}

// ── BtnFields — link/video conditional fields ─────────────────────────────────

function BtnFields({
  prefix,
  action,
  register,
  control,
  errors,
}: {
  prefix: "modalBtn1" | "modalBtn2";
  action: "link" | "video" | undefined;
  register: UseFormRegister<BannerFormValues>;
  control: Control<BannerFormValues>;
  errors: FieldErrors<BannerFormValues>;
}) {
  if (!action) return null;

  const textKey = `${prefix}Text` as "modalBtn1Text" | "modalBtn2Text";
  const urlKey = `${prefix}Url` as "modalBtn1Url" | "modalBtn2Url";
  const tabKey = `${prefix}OpenNewTab` as "modalBtn1OpenNewTab" | "modalBtn2OpenNewTab";

  return (
    <div className="space-y-3 rounded-lg bg-gray-50 border border-gray-200 p-4">
      <div>
        <Label required>Texto del botón</Label>
        <input
          {...register(textKey)}
          type="text"
          placeholder="Ingresar texto"
          className={cn(inputCn, errors[textKey] && "border-red-300 focus:ring-red-400")}
        />
        <FieldError message={errors[textKey]?.message as string | undefined} />
      </div>
      <div>
        <Label required>{action === "video" ? "URL del video" : "URL de botón"}</Label>
        <input
          {...register(urlKey)}
          type="text"
          placeholder={action === "video" ? "https://youtube.com/..." : "Ingresar URL"}
          className={cn(inputCn, errors[urlKey] && "border-red-300 focus:ring-red-400")}
        />
        <FieldError message={errors[urlKey]?.message as string | undefined} />
      </div>
      {action === "link" && (
        <div className="flex items-center justify-between pt-1">
          <div>
            <p className="text-sm font-medium text-gray-700">Abrir en otra pestaña</p>
            <p className="text-xs text-gray-400 mt-0.5">Abre el enlace en una nueva pestaña</p>
          </div>
          <Controller
            name={tabKey}
            control={control}
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
      )}
    </div>
  );
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface ModalEditorProps {
  control: Control<BannerFormValues>;
  register: UseFormRegister<BannerFormValues>;
  setValue: UseFormSetValue<BannerFormValues>;
  errors: FieldErrors<BannerFormValues>;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ModalEditor({ control, register, setValue, errors }: ModalEditorProps) {
  const { fields, append, remove } = useFieldArray({ control, name: "modalAttributes" });

  const modalText = useWatch({ control, name: "modalText" }) ?? "";
  const modalAdditionalText = useWatch({ control, name: "modalAdditionalText" }) ?? "";
  const modalBtn1Action = useWatch({ control, name: "modalBtn1Action" });
  const showModalBtn2 = useWatch({ control, name: "showModalBtn2" });
  const modalBtn2Action = useWatch({ control, name: "modalBtn2Action" });

  return (
    <div className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100 overflow-hidden">

      {/* ── Diseño del Modal ──────────────────────────────────────── */}
      <div className="px-5 pt-5 pb-5 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800">Diseño del Modal</h3>

        <Controller
          name="modalImageDesktop"
          control={control}
          render={({ field }) => (
            <ImageUpload
              label="Banner desktop"
              hint="JPG, PNG, WEBP – Máx. 500 kb. Medida 346x336px"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          name="modalImageMobile"
          control={control}
          render={({ field }) => (
            <ImageUpload
              label="Banner mobile"
              hint="JPG, PNG, WEBP – Máx. 500 kb. Medida 296x180px"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </div>

      {/* ── Contenido del modal ───────────────────────────────────── */}
      <div className="px-5 pt-5 pb-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800">Contenido del modal</h3>

        {/* Título */}
        <div>
          <Label required>Título de modal</Label>
          <input
            {...register("modalTitle")}
            type="text"
            placeholder="Ingresar título"
            className={cn(inputCn, errors.modalTitle && "border-red-300 focus:ring-red-400")}
          />
          <FieldError message={errors.modalTitle?.message} />
        </div>

        {/* Texto */}
        <div>
          <Label>
            Texto de modal{" "}
            <span className="text-gray-400 font-normal">(Opcional)</span>
          </Label>
          <textarea
            {...register("modalText")}
            rows={3}
            maxLength={120}
            placeholder="Ingresar texto"
            className={textareaCn}
          />
          <p className="mt-1 text-xs text-gray-400">{(modalText as string).length}/120 caracteres</p>
        </div>

        {/* Lista de atributos */}
        <div>
          <Label>
            Lista de atributos{" "}
            <span className="text-gray-400 font-normal">(Opcional, máximo 5)</span>
          </Label>
          <div className="space-y-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <AlignJustify className="h-4 w-4 text-gray-300 flex-shrink-0" />
                <input
                  {...register(`modalAttributes.${index}.value`)}
                  type="text"
                  placeholder="Ingresar atributo"
                  className={cn(inputCn, "flex-1")}
                />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors flex-shrink-0"
                  title="Eliminar atributo"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          {fields.length < 5 && (
            <button
              type="button"
              onClick={() => append({ value: "" })}
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar atributo
            </button>
          )}
        </div>

        {/* Texto adicional */}
        <div>
          <Label>
            Texto adicional de modal{" "}
            <span className="text-gray-400 font-normal">(Opcional)</span>
          </Label>
          <textarea
            {...register("modalAdditionalText")}
            rows={3}
            maxLength={120}
            placeholder="Ingresar texto adicional"
            className={textareaCn}
          />
          <p className="mt-1 text-xs text-gray-400">{(modalAdditionalText as string).length}/120 caracteres</p>
        </div>
      </div>

      {/* ── Botón 1 ───────────────────────────────────────────────── */}
      <div className="px-5 pt-5 pb-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800">Botón 1</h3>

        <div>
          <Label required>Estilo de botón</Label>
          <StyleSelect name="modalBtn1Style" register={register} />
        </div>

        <div>
          <Label>Acción del botón</Label>
          <Controller
            name="modalBtn1Action"
            control={control}
            render={({ field }) => (
              <RadioCards<"link" | "video">
                value={field.value ?? "link"}
                onChange={field.onChange}
                options={BTN_ACTION_OPTIONS}
              />
            )}
          />
        </div>

        <BtnFields
          prefix="modalBtn1"
          action={modalBtn1Action ?? "link"}
          register={register}
          control={control}
          errors={errors}
        />
      </div>

      {/* ── Botón 2 (adicional) ───────────────────────────────────── */}
      <div className="px-5 pt-5 pb-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Mostrar botón adicional</span>
          <Controller
            name="showModalBtn2"
            control={control}
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>

        {showModalBtn2 && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div>
              <Label required>Estilo de botón</Label>
              <StyleSelect name="modalBtn2Style" register={register} />
            </div>

            <div>
              <Label>Acción del botón</Label>
              <Controller
                name="modalBtn2Action"
                control={control}
                render={({ field }) => (
                  <RadioCards<"link" | "video">
                    value={field.value ?? "link"}
                    onChange={field.onChange}
                    options={BTN_ACTION_OPTIONS}
                  />
                )}
              />
            </div>

            <BtnFields
              prefix="modalBtn2"
              action={modalBtn2Action ?? "link"}
              register={register}
              control={control}
              errors={errors}
            />
          </div>
        )}
      </div>
    </div>
  );
}
