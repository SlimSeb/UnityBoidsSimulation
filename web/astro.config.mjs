// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Static build: the Unity WebGL bundle is plain files served from /Build and
// /TemplateData, so there's no need for an SSR adapter. Cloudflare Pages
// serves the `dist/` output directly (see wrangler.toml).
export default defineConfig({
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
