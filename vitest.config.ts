import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["src/test/setup.ts"],
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/shared/api/schema.gen.ts", "src/test/**", "src/main.tsx", "**/*.d.ts"],
      thresholds: { lines: 80, functions: 75, branches: 70 },
    },
  },
});
