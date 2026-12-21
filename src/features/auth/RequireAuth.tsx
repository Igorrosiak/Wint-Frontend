import { Navigate, Outlet, useLocation } from "react-router";
import { useSession } from "./useSession";

/** Layout route for pages that need an account: visitors sign in first, then land where they were going. */
export function RequireAuth() {
  const session = useSession();
  const { pathname, search, hash } = useLocation();
  if (session.status === "anonymous") {
    return <Navigate to="/login" replace state={{ from: pathname + search + hash }} />;
  }
  return session.status === "authenticated" ? <Outlet /> : null;
}
