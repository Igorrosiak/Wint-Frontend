import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { applyServerErrors } from "../../shared/lib/forms";
import { Button } from "../../shared/ui/Button";
import { TextField } from "../../shared/ui/TextField";
import { resetPassword } from "./api";
import { AuthLayout } from "./AuthLayout";
import { useLinkToken } from "./linkToken";
import { resetPasswordSchema, type ResetPasswordValues } from "./schemas";

function InvalidLink() {
  return (
    <AuthLayout title="Link inválido" subtitle="Este link de redefinição não está completo.">
      <p className="text-center">
        <Link to="/forgot-password" className="font-semibold">Pedir um novo link</Link>
      </p>
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const token = useLinkToken();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = handleSubmit(async ({ password }) => {
    setFormError(undefined);
    try {
      await resetPassword(token ?? "", password);
      setDone(true);
    } catch (error) {
      setFormError(applyServerErrors(error, setError));
    }
  });

  if (!token) return <InvalidLink />;
  if (done) {
    return (
      <AuthLayout title="Senha alterada" subtitle="Por segurança, encerramos suas sessões abertas.">
        <p role="status" className="text-center">
          <Link to="/login" className="font-semibold">Entrar com a nova senha</Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Crie uma nova senha" subtitle="Use ao menos 8 caracteres.">
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <TextField tone="dark" label="Nova senha" type="password" autoComplete="new-password"
          error={formState.errors.password?.message} {...register("password")} />
        <TextField tone="dark" label="Repita a nova senha" type="password" autoComplete="new-password"
          error={formState.errors.confirmation?.message} {...register("confirmation")} />
        {formError && (
          <p role="alert" className="text-red-400">
            {formError} <Link to="/forgot-password" className="font-semibold underline">Pedir um novo link</Link>
          </p>
        )}
        <Button type="submit" variant="primary" loading={formState.isSubmitting} className="bg-brand-500 py-3 text-lg">
          Salvar nova senha
        </Button>
      </form>
    </AuthLayout>
  );
}
