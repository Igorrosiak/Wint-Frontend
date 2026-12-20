import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Same-origin API calls in development, so the HttpOnly refresh cookie just works.
    proxy: {
      // ws: the message socket (/api/v1/ws) goes through the same proxy.
      "/api": { target: "http://localhost:8080", ws: true },
      // Public profile pages are rendered by the API (Open Graph tags for link previews).
      "/u/": "http://localhost:8080",
    },
  },
});
