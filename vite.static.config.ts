// Statisk bygg for NDLA: ren HTML, JS og CSS uten server. Kjør `bun run build:static`.
// Resultatet havner i dist-static/ og bruker relative stier, slik at mappa kan legges
// under en vilkårlig adresse, for eksempel /simulering/populasjonsgenetikk/.
import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const src = path.resolve(__dirname, "src");

export default defineConfig({
  root: path.resolve(src, "static"),
  base: "./",
  publicDir: path.resolve(__dirname, "public"),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      {
        find: "@/assets/billegrupper.png.asset.json",
        replacement: path.resolve(src, "static/illustration.ts"),
      },
      { find: "@", replacement: src },
    ],
  },
  build: {
    outDir: path.resolve(__dirname, "dist-static"),
    emptyOutDir: true,
  },
});
