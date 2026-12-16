# Fonts that are not in git

`AzmXVariable.woff2` (Azm X Variable, weights 100–900, Arabic + Latin) is the
app's typeface. Its licence allows embedding it in a website but not
redistributing the file on its own, and this repository is public, so the file
is ignored by git.

Before `npm run dev` or `npm run deploy`, copy `AzmXVariable.woff2` from the
AzmX package into this folder. Without it the app falls back to Geist and
IBM Plex Sans Arabic, so nothing breaks.

The `@font-face` is only emitted when this file exists at build time
(`__HAS_AZMX__` in `vite.config.ts`), so a build without it makes no request for it.
