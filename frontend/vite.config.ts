import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Con `VITE_API_BASE_URL=http://localhost:8000/api/` no dependemos de proxy.
  }
});
