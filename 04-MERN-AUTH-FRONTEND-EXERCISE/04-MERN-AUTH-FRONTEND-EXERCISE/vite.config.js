import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Replace with your own Render URL (no slash at the end).
const BACKEND = "https://YOUR-BACKEND.onrender.com";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": { target: BACKEND, changeOrigin: true },
    },
  },
});
