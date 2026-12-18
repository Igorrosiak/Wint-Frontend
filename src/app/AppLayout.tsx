import { Suspense } from "react";
import { Outlet } from "react-router";
import { Header } from "./Header";

export function AppLayout() {
  return (
    <>
      <Header />
      <Suspense fallback={<p className="p-10 text-gray-500">Carregando...</p>}>
        <Outlet />
      </Suspense>
      <footer className="mt-10 bg-ink-900 py-8 text-center text-gray-400">
        Wint · portfólios de quem faz tecnologia
      </footer>
    </>
  );
}
