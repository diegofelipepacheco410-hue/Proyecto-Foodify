import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Carpeta de Apache/XAMPP donde viven tus archivos .php
// Cámbiala en .env si tu carpeta tiene otro nombre.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.VITE_PHP_TARGET || "http://localhost/foodify";

  return {
    plugins: [react()],
    server: {
      port: 3000,
      proxy: {
        // /api/obtener_productos.php  ->  http://localhost/foodify/obtener_productos.php
        "/api": {
          target,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
  };
});
