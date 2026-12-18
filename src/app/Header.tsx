import { Link, useNavigate } from "react-router";
import { logout, useSession } from "../features/auth";
import { Button } from "../shared/ui/Button";
import { Logo } from "../shared/ui/Logo";

const sections = [
  ["#skills", "Skills"], ["#portfolio", "Portfolio"], ["#works", "Experiências"],
  ["#blog", "Blog"], ["#recommendations", "Recomendações"],
] as const;

export function Header() {
  const session = useSession();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    await navigate("/login");
  };

  return (
    <header className="sticky top-0 z-10 border-b border-gray-100 bg-white/90 backdrop-blur">
      <nav aria-label="Principal" className="mx-auto flex h-16 w-[90%] max-w-6xl items-center justify-between">
        <Link to="/" aria-label="Início"><Logo className="h-9" /></Link>
        <ul className="hidden gap-8 font-semibold lg:flex">
          {sections.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}
        </ul>
        {session.status === "authenticated" ? (
          <div className="flex items-center gap-2">
            <Link to={`/profile/${session.user.username}`} className="font-medium text-brand-700">Meu perfil</Link>
            <Button variant="ghost" onClick={() => void signOut()}>Sair</Button>
          </div>
        ) : (
          <Link to="/login" className="rounded-lg bg-brand-700 px-4 py-2 font-medium text-white">Entrar</Link>
        )}
      </nav>
    </header>
  );
}
