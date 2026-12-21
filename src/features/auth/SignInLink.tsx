import { Link, useLocation } from "react-router";

/** "Entrar" that brings people back to the page they were on. */
export function SignInLink({ className = "" }: { className?: string }) {
  const { pathname, search, hash } = useLocation();
  return (
    <Link to="/login" state={{ from: pathname + search + hash }}
      className={`rounded-lg bg-brand-700 px-4 py-2 font-medium text-white hover:bg-brand-900 ${className}`}>
      Entrar
    </Link>
  );
}
