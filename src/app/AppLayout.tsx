import { Suspense } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import { Toaster } from "../shared/ui/Toaster";
import { Header } from "./Header";

export function AppLayout() {
  return (
    <>
      <Header />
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
