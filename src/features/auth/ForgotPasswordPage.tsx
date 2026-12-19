import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { applyServerErrors } from "../../shared/lib/forms";
import { Button } from "../../shared/ui/Button";
import { TextField } from "../../shared/ui/TextField";
import { requestPasswordReset } from "./api";
import { AuthLayout } from "./AuthLayout";
import { forgotPasswordSchema, type ForgotPasswordValues } from "./schemas";

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(undefined);
    try {
      await requestPasswordReset(email);
      setSentTo(email);
    } catch (error) {
      setFormError(applyServerErrors(error, setError));
    }
  });

  if (sentTo) {
    return (
      <AuthLayout title="Confira seu e-mail" subtitle="O link vale por 30 minutos.">
        <p role="status" className="mb-6 text-center text-gray-300">
          Se houver uma conta com <strong className="text-white">{sentTo}</strong>, enviamos um link para criar uma
          nova senha. Não chegou? Veja a caixa de spam.
        </p>
        <p className="text-center"><Link to="/login" className="font-semibold">Voltar para o login</Link></p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Esqueceu a senha?" subtitle="Enviaremos um link para você criar uma nova.">
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <TextField tone="dark" label="Email" type="email" autoComplete="email"
          error={formState.errors.email?.message} {...register("email")} />
        {formError && <p role="alert" className="text-red-400">{formError}</p>}
        <Button type="submit" variant="primary" loading={formState.isSubmitting} className="bg-brand-500 py-3 text-lg">
          Enviar link
        </Button>
        <p className="text-center"><Link to="/login" className="font-semibold">Voltar para o login</Link></p>
      </form>
    </AuthLayout>
  );
}
