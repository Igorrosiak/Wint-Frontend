import { Suspense, useEffect } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import { EmailVerificationBanner, useSession } from "../features/auth";
import { liveEvents } from "../shared/api/live";
import { Toaster } from "../shared/ui/Toaster";
import { Header } from "./Header";

/** Signed-in users keep one live event stream open while they use the app. */
function useLiveConnection() {
  const session = useSession();
  const userId = session.status === "authenticated" ? session.user.id : null;
  useEffect(() => {
    if (!userId) return;
    liveEvents.connect();
    return () => liveEvents.disconnect();
  }, [userId]);
}

export function AppLayout() {
  useLiveConnection();
  return (
    <>
      <Header />
      <EmailVerificationBanner />
      <Suspense fallback={<p className="p-10 text-gray-500">Carregando...</p>}>
        <Outlet />
      </Suspense>
      <Toaster />
      <ScrollRestoration />
      <footer className="mt-10 bg-ink-900 py-8 text-center text-gray-400">
        Wint · portfólios de quem faz tecnologia
      </footer>
    </>
  );
}
