import { FaHome, FaShieldAlt } from "react-icons/fa";
import { Link, NavLink, useNavigate } from "react-router";
import { logout, SignInLink, useSession } from "../features/auth";
import { MessagesLink } from "../features/messages";
import { NotificationBell } from "../features/notifications";
import { UserSearch } from "../features/search";
import { errorMessage } from "../shared/api/problem";
import { Avatar } from "../shared/ui/Avatar";
import { Logo } from "../shared/ui/Logo";
import { navItemClass } from "../shared/ui/styles";
import { Container } from "../shared/ui/Page";
import { toastStore } from "../shared/ui/toast";

/** Transparent: it sits on the dark band each page starts with. */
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
    <header className="relative z-20 h-(--header-h) text-white">
      <Container className="h-full">
        <nav aria-label="Principal" className="flex h-full flex-wrap items-center gap-x-1 gap-y-2 py-3 sm:flex-nowrap sm:gap-2 md:gap-4">
          <Link to="/feed" aria-label="Início" className="mr-1 shrink-0 md:mr-4">
            <Logo light className="h-9 w-9 object-cover object-left md:h-11 md:w-auto" />
          </Link>
          <NavLink to="/feed" className={({ isActive }) => `${navItemClass(isActive)} max-md:hidden`}>
            <FaHome aria-hidden="true" className="md:hidden" /> Feed
          </NavLink>
          {session.status === "authenticated" && (
            <>
              <MessagesLink me={session.user.id} />
              <NotificationBell />
              {session.user.role === "ADMIN" && (
                <NavLink to="/admin/reports" title="Moderação" className={({ isActive }) => navItemClass(isActive)}>
                  <FaShieldAlt aria-hidden="true" className="md:hidden" /><span className="max-md:sr-only">Moderação</span>
                </NavLink>
              )}
            </>
          )}
          <div className="order-last w-full sm:order-none sm:ml-auto sm:w-64">
            <UserSearch />
          </div>
          {session.status === "authenticated" ? (
            <div className="flex items-center gap-1 max-sm:ml-auto sm:gap-2">
              <Link to={`/profile/${session.user.username}`} aria-label="Meu perfil" title="Meu perfil"
                className="rounded-full ring-2 ring-lilac/70 hover:ring-lilac">
                <Avatar name={session.user.name} url={session.user.avatarUrl} size="md" />
              </Link>
              <button type="button" onClick={() => void signOut()}
                className="min-h-11 rounded-full px-3 font-semibold text-soft hover:text-white">Sair</button>
            </div>
          ) : (
            <SignInLink className="max-sm:ml-auto" />
          )}
        </nav>
      </Container>
    </header>
  );
}
