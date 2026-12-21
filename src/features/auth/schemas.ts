import { z } from "../../shared/lib/zod";

export const signInSchema = z.object({
  email: z.email("Informe um email válido"),
  password: z.string().min(1, "Informe sua senha"),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Informe seu nome").max(120),
  username: z
    .string()
    .regex(/^[a-zA-Z0-9_.-]{3,30}$/, "3 a 30 caracteres: letras, números, '.', '_' ou '-'"),
  email: z.email("Informe um email válido"),
  password: z.string().min(8, "A senha precisa de ao menos 8 caracteres").max(72),
});

export const forgotPasswordSchema = z.object({
  email: z.email("Informe um email válido"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "A senha precisa de ao menos 8 caracteres").max(72),
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, {
    path: ["confirmation"],
    message: "As senhas não conferem",
  });

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
