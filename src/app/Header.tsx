import { FaHome } from "react-icons/fa";
import { Link, NavLink, useNavigate } from "react-router";
import { logout, useSession } from "../features/auth";
import { MessagesLink } from "../features/messages";
import { NotificationBell } from "../features/notifications";
import { UserSearch } from "../features/search";
import { Avatar } from "../shared/ui/Avatar";
import { Button } from "../shared/ui/Button";
import { Logo } from "../shared/ui/Logo";

export function Header() {
  const session = useSession();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    await navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/90 backdrop-blur">
      <nav aria-label="Principal" className="mx-auto flex h-16 w-[94%] max-w-6xl items-center gap-4">
        <Link to="/feed" aria-label="Início" className="shrink-0"><Logo className="h-9" /></Link>
        <UserSearch />
        <NavLink to="/feed" className={({ isActive }) =>
          `ml-auto flex items-center gap-2 rounded-lg px-3 py-2 font-medium ${isActive ? "text-brand-700" : "text-gray-600 hover:text-gray-900"}`}>
          <FaHome aria-hidden="true" /> <span className="hidden sm:inline">Feed</span>
        </NavLink>
        {session.status === "authenticated" ? (
          <div className="flex items-center gap-2">
            {session.user.role === "ADMIN" && (
              <NavLink to="/admin/reports" className="rounded-lg px-3 py-2 font-medium text-gray-600 hover:text-gray-900">
                Moderação
              </NavLink>
            )}
            <MessagesLink me={session.user.id} />
            <NotificationBell />
            <Link to={`/profile/${session.user.username}`} aria-label="Meu perfil" title="Meu perfil">
              <Avatar name={session.user.name} url={session.user.avatarUrl} size="sm" />
            </Link>
            <Button variant="ghost" onClick={() => void signOut()}>Sair</Button>
          </div>
        ) : (
          <Link to="/login" className="rounded-lg bg-brand-700 px-4 py-2 font-medium text-white">Entrar</Link>
        )}
      </nav>
    </header>
  );
}
