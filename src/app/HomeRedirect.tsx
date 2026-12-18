import { Navigate } from "react-router";
import { useSession } from "../features/auth";

export function HomeRedirect() {
  const session = useSession();
  return session.status === "authenticated"
    ? <Navigate to={`/profile/${session.user.username}`} replace />
    : <Navigate to="/login" replace />;
}
