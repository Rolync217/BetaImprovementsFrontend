import react from "@vitejs/plugin-react";
import tailwind from "tailwindcss";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "./",
  css: {
    postcss: {
      plugins: [tailwind()],
    },
  },
  server: {
    proxy: {
      '/module2': {
        target: 'https://rolync-poc.uc.r.appspot.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
