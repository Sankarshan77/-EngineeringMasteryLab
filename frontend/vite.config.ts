import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Vite Configuration
 *
 * Why proxy `/api` to `http://127.0.0.1:8000`:
 * During local development, the React frontend runs on port 5173 and the
 * FastAPI backend runs on port 8000. Proxying `/api` lets the frontend call
 * `/api/progress/dashboard` without hardcoding hostnames.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5175,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8010",
        changeOrigin: true,
      },
    },
  },
});
