import { Suspense, useEffect } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import { EmailVerificationBanner, useSession } from "../features/auth";
import { liveEvents } from "../shared/api/live";
import { messageSocket } from "../shared/api/socket";
import { Toaster } from "../shared/ui/Toaster";
import { Header } from "./Header";

/** Signed-in users keep the live event stream and the message socket open while they use the app. */
function useLiveConnection() {
  const session = useSession();
  const userId = session.status === "authenticated" ? session.user.id : null;
  useEffect(() => {
    if (!userId) return;
    liveEvents.connect();
    messageSocket.connect();
    return () => {
      liveEvents.disconnect();
      messageSocket.disconnect();
    };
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
