import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

/**
 * Reads the token of an emailed link (`#token=...`) once, then drops it from the address bar so
 * it is not left in the history or shared by copying the URL. Fragments never reach a server.
 */
export function useLinkToken(): string | null {
  const location = useLocation();
  const navigate = useNavigate();
  const [token] = useState(() => new URLSearchParams(location.hash.slice(1)).get("token"));

  useEffect(() => {
    if (location.hash) {
      void navigate({ pathname: location.pathname, search: location.search }, { replace: true });
    }
  }, [location.hash, location.pathname, location.search, navigate]);

  return token;
}
