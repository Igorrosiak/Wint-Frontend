import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { errorMessage } from "../../shared/api/problem";
import { verifyEmail } from "./api";
import { AuthLayout } from "./AuthLayout";
import { useLinkToken } from "./linkToken";
import { useSession } from "./useSession";

/** Opened from the email. Works signed out too: the link may be opened on another device. */
export function VerifyEmailPage() {
  const token = useLinkToken();
  const signedIn = useSession().status === "authenticated";
  const verify = useMutation({ mutationFn: verifyEmail });
  const sent = useRef(false);

  useEffect(() => {
    // The token works once: never send it twice, not even when StrictMode replays the effect.
    if (token && !sent.current) {
      sent.current = true;
      verify.mutate(token);
    }
  }, [token, verify]);

  const next = signedIn ? { to: "/feed", label: "Ir para o feed" } : { to: "/login", label: "Entrar" };

  if (verify.isSuccess) {
    return (
      <AuthLayout title="E-mail confirmado!" subtitle="Agora você já pode publicar e comentar.">
        <p role="status" className="text-center"><Link to={next.to} className="font-semibold">{next.label}</Link></p>
      </AuthLayout>
    );
  }
  if (!token || verify.isError) {
    return (
      <AuthLayout title="Não foi possível confirmar" subtitle={token ? errorMessage(verify.error) : "Link incompleto."}>
        <p role="alert" className="text-center text-gray-300">
          {signedIn ? "Peça um novo link pelo aviso no topo do site." : "Entre na sua conta para pedir um novo link."}
        </p>
        <p className="mt-4 text-center"><Link to={next.to} className="font-semibold">{next.label}</Link></p>
      </AuthLayout>
    );
  }
  return <AuthLayout title="Confirmando seu e-mail..." subtitle="Só um instante." />;
}
