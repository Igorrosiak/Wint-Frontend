import { useMutation } from "@tanstack/react-query";
import { errorMessage } from "../../shared/api/problem";
import { toastStore } from "../../shared/ui/toast";
import { resendVerification } from "./api";
import { useSession } from "./useSession";

/** Until the address is confirmed the API refuses posts and comments, so say so up front. */
export function EmailVerificationBanner() {
  const session = useSession();
  const resend = useMutation({
    mutationFn: resendVerification,
    onSuccess: () => toastStore.success("Enviamos um novo link. Confira seu e-mail."),
    onError: (error) => toastStore.error(errorMessage(error)),
  });
  if (session.status !== "authenticated" || session.user.emailVerified) return null;

  return (
    <div role="region" aria-label="Confirmação de e-mail"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 relative z-30">
      <span>
        Confirme seu e-mail (<strong>{session.user.email}</strong>) pelo link que enviamos para publicar e comentar.
      </span>
      <button type="button" onClick={() => resend.mutate()} disabled={resend.isPending || resend.isSuccess}
        className="font-semibold underline disabled:opacity-60">
        {resend.isSuccess ? "Link enviado" : "Reenviar link"}
      </button>
    </div>
  );
}
