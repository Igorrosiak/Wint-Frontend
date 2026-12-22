import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { Button } from "../../shared/ui/Button";
import { TextField } from "../../shared/ui/TextField";
import { login } from "./api";
import { AuthLayout } from "./AuthLayout";
import { applyServerErrors } from "../../shared/lib/forms";
import { signInSchema, type SignInValues } from "./schemas";

export function SignInPage() {
  const navigate = useNavigate();
  const { from, notice } = (useLocation().state as { from?: string; notice?: string } | null) ?? {};
  const [formError, setFormError] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      const session = await login(values);
      await navigate(from ?? `/profile/${session.user.username}`, { replace: true });
    } catch (error) {
      setFormError(applyServerErrors(error, setError));
    }
  });

  return (
    <AuthLayout title="Bem-vindo(a)!" subtitle="Insira suas credenciais para conectar-se.">
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {notice && <p role="status" className="rounded-xl bg-brand-50 p-3 text-brand-900">{notice}</p>}
        <TextField label="Email" type="email" autoComplete="email"
          error={formState.errors.email?.message} {...register("email")} />
        <TextField label="Senha" type="password" autoComplete="current-password"
          error={formState.errors.password?.message} {...register("password")} />
        <Link to="/forgot-password" className="-mt-2 self-end text-sm font-semibold text-brand-500 hover:underline">
          Esqueceu a senha?
        </Link>
        {formError && <p role="alert" className="text-red-700">{formError}</p>}
        <Button type="submit" variant="primary" loading={formState.isSubmitting} className="min-h-12 text-lg">
          Entrar
        </Button>
        <p className="text-center">
          Ainda não tem conta? <Link to="/signup" className="font-bold text-brand-500 underline">Registre-se</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
