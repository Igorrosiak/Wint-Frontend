import { Link, useLocation } from "react-router";

/** "Entrar" that brings people back to the page they were on. */
export function SignInLink({ className = "" }: { className?: string }) {
  const { pathname, search, hash } = useLocation();
  return (
    <Link to="/login" state={{ from: pathname + search + hash }}
      className={`inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-brand-900 hover:bg-brand-50 ${className}`}>
      Entrar
    </Link>
  );
}
