import { Navigate } from "react-router";

/** The feed is the home page: signed-in people see who they follow, visitors see "Explorar". */
export function HomeRedirect() {
  return <Navigate to="/feed" replace />;
}
