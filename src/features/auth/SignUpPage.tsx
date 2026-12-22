import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { Button } from "../../shared/ui/Button";
import { TextField } from "../../shared/ui/TextField";
import { toastStore } from "../../shared/ui/toast";
import { register as registerAccount } from "./api";
import { AuthLayout } from "./AuthLayout";
import { applyServerErrors } from "../../shared/lib/forms";
import { signUpSchema, type SignUpValues } from "./schemas";

const fields = [
  { name: "name", label: "Nome", type: "text", autoComplete: "name" },
  { name: "username", label: "Username", type: "text", autoComplete: "username" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Senha", type: "password", autoComplete: "new-password" },
] as const;

export function SignUpPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      const session = await registerAccount(values);
      await navigate(`/profile/${session.user.username}`, { replace: true });
      toastStore.info(`Enviamos um link de confirmação para ${session.user.email}.`);
    } catch (error) {
      setFormError(applyServerErrors(error, setError));
    }
  });

  return (
    <AuthLayout title="Crie sua conta" subtitle="Monte seu portfólio e conecte-se a outros profissionais.">
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {fields.map((field) => (
          <TextField key={field.name} label={field.label} type={field.type}
            autoComplete={field.autoComplete} error={formState.errors[field.name]?.message}
            {...register(field.name)} />
        ))}
        {formError && <p role="alert" className="text-red-700">{formError}</p>}
        <Button type="submit" loading={formState.isSubmitting} className="min-h-12 text-lg">
          Criar conta
        </Button>
        <p className="text-center">
          Já tem conta? <Link to="/login" className="font-bold text-brand-500 underline">Entrar</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
