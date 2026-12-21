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
        {notice && <p role="status" className="rounded-lg bg-white/10 p-3">{notice}</p>}
        <TextField tone="dark" label="Email" type="email" autoComplete="email"
          error={formState.errors.email?.message} {...register("email")} />
        <TextField tone="dark" label="Senha" type="password" autoComplete="current-password"
          error={formState.errors.password?.message} {...register("password")} />
        <Link to="/forgot-password" className="-mt-2 self-end text-sm text-gray-300 hover:text-white">
          Esqueceu a senha?
        </Link>
        {formError && <p role="alert" className="text-red-400">{formError}</p>}
        <Button type="submit" variant="primary" loading={formState.isSubmitting} className="bg-brand-500 py-3 text-lg">
          Entrar
        </Button>
        <p className="text-center">
          Ainda não tem conta? <Link to="/signup" className="font-semibold">Registre-se</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
