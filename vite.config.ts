import { existsSync } from "node:fs";
import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  define: {
    // AzmX is licensed and kept out of git (public repo). Only declare the
    // @font-face when the file was copied into public/fonts, so a build
    // without it falls back to the other fonts instead of a 404.
    __HAS_AZMX__: JSON.stringify(existsSync("public/fonts/AzmXVariable.woff2")),
  },
  plugins: [
    // Tailwind serves the marketing site only (app/site.css); the app keeps globals.css.
    tailwindcss(),
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
