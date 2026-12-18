import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldValues } from "react-hook-form";
import type { z } from "zod";
import { applyServerErrors } from "../../../shared/lib/forms";
import { Button } from "../../../shared/ui/Button";
import { Modal } from "../../../shared/ui/Modal";
import { TextField } from "../../../shared/ui/TextField";

export type FieldConfig = {
  name: string;
  label: string;
  type?: "text" | "url" | "date" | "textarea";
  hint?: string;
};

type ResourceFormDialogProps<T extends FieldValues> = {
  open: boolean;
  title: string;
  fields: FieldConfig[];
  schema: z.ZodType<T, FieldValues>;
  defaultValues?: Record<string, string>;
  onClose: () => void;
  onSubmit: (values: T) => Promise<unknown>;
};

/** Config-driven create form shared by every profile section. */
export function ResourceFormDialog<T extends FieldValues>(props: ResourceFormDialogProps<T>) {
  const { open, title, fields, schema, defaultValues, onClose, onSubmit } = props;
  const [formError, setFormError] = useState<string>();
  const { register, handleSubmit, setError, reset, formState } = useForm<FieldValues, unknown, T>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const close = () => {
    reset();
    setFormError(undefined);
    onClose();
  };

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      close();
    } catch (error) {
      setFormError(applyServerErrors(error, setError));
    }
  });

  return (
    <Modal open={open} title={title} onClose={close}>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {fields.map((field) => (
          <TextField
            key={field.name}
            label={field.hint ? `${field.label} (${field.hint})` : field.label}
            multiline={field.type === "textarea" ? true : undefined}
            type={field.type === "textarea" ? undefined : (field.type ?? "text")}
            error={formState.errors[field.name]?.message as string | undefined}
            {...register(field.name)}
          />
        ))}
        {formError && <p role="alert" className="text-red-500">{formError}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>Cancelar</Button>
          <Button type="submit" loading={formState.isSubmitting}>Salvar</Button>
        </div>
      </form>
    </Modal>
  );
}
