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
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only z-30 rounded-lg bg-white px-4 py-2 font-medium text-brand-700 shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Ir para o conteúdo
      </a>
      {/* Above the header, so the band each page starts with still slides under the header alone. */}
      <EmailVerificationBanner />
      <Header />
      <div id="content" tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<p className="relative z-20 p-10 text-soft">Carregando...</p>}>
          <Outlet />
        </Suspense>
      </div>
      <Toaster />
      <ScrollRestoration />
      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-600">
        Wint · portfólios de quem faz tecnologia
      </footer>
    </div>
  );
}
