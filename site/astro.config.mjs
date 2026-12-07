// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

// Static build in dist/. GitHub Pages serves a project site under /<repo>/, so build with
//   BASE_PATH=/sec-a-boys-wrapped/ npm run build
// Everything in the app uses relative URLs against <base>, so only this value changes.
export default defineConfig({
  output: "static",
  base: process.env.BASE_PATH ?? "/",
  // Absolute origin for link previews (og:image), e.g. SITE_URL=https://user.github.io
  site: process.env.SITE_URL || undefined,
  integrations: [react()],
  server: { host: "127.0.0.1", port: 8766 },
  devToolbar: { enabled: false },
});
