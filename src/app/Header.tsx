import { FaHome, FaShieldAlt } from "react-icons/fa";
import { Link, NavLink, useNavigate } from "react-router";
import { logout, SignInLink, useSession } from "../features/auth";
import { MessagesLink } from "../features/messages";
import { NotificationBell } from "../features/notifications";
import { UserSearch } from "../features/search";
import { errorMessage } from "../shared/api/problem";
import { Avatar } from "../shared/ui/Avatar";
import { Button } from "../shared/ui/Button";
import { Logo } from "../shared/ui/Logo";
import { toastStore } from "../shared/ui/toast";

export function Header() {
  const session = useSession();
  const navigate = useNavigate();

  const signOut = async () => {
    try {
      await logout();
      await navigate("/login");
    } catch (error) {
      toastStore.error(errorMessage(error));
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/90 backdrop-blur">
      <nav aria-label="Principal" className="mx-auto flex h-16 w-[94%] max-w-6xl items-center gap-2 sm:gap-4">
        <Link to="/feed" aria-label="Início" className="shrink-0"><Logo className="h-9 w-9 object-cover object-left sm:w-auto" /></Link>
        <UserSearch />
        {/* On small screens the logo, which leads to the same place, is enough. */}
        <NavLink to="/feed" className={({ isActive }) =>
          `ml-auto flex items-center gap-2 rounded-lg px-3 py-2 font-medium max-sm:hidden ${isActive ? "text-brand-700" : "text-gray-600 hover:text-gray-900"}`}>
          <FaHome aria-hidden="true" /> Feed
        </NavLink>
        {session.status === "authenticated" ? (
          <div className="flex items-center gap-1 max-sm:ml-auto sm:gap-2">
            {session.user.role === "ADMIN" && (
              <NavLink to="/admin/reports" title="Moderação" className="rounded-lg p-2 font-medium text-gray-600 hover:text-gray-900 sm:px-3">
                <FaShieldAlt aria-hidden="true" className="text-lg sm:hidden" /><span className="sr-only sm:not-sr-only">Moderação</span>
              </NavLink>
            )}
            <MessagesLink me={session.user.id} />
            <NotificationBell />
            <Link to={`/profile/${session.user.username}`} aria-label="Meu perfil" title="Meu perfil">
              <Avatar name={session.user.name} url={session.user.avatarUrl} size="sm" />
            </Link>
            <Button variant="ghost" className="max-sm:px-2" onClick={() => void signOut()}>Sair</Button>
          </div>
        ) : (
          <SignInLink className="max-sm:ml-auto" />
        )}
      </nav>
    </header>
  );
}
