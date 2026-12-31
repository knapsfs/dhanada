import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command }) => ({
  plugins: [vue(), tailwindcss()],
  resolve: { alias: { "@site": fileURLToPath(new URL("./src", import.meta.url)) } },
  oxc: {
    jsx: { runtime: "classic", pragma: "jsx", pragmaFrag: "Fragment" },
    jsxInject: 'import { jsx, Fragment } from "@site/shared/jsx.js"',
  },
  server: {
    proxy: {
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
      "/files": { target: "http://127.0.0.1:8000", changeOrigin: true },
    },
  },
  build: { outDir: "../dhanada/public/knaps", emptyOutDir: true },
  base: command === "serve" ? "/" : "/assets/dhanada/knaps/",
}));
