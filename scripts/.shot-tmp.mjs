import { chromium } from "playwright";
import { signIn } from "./lib/auth-helper.mjs";
const b = await chromium.launch(); const out = process.argv[2];
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs=[]; p.on("pageerror", e=>errs.push(e.message));
await p.goto("http://localhost:3000/gtm/tabby.ai?lang=ar"); await p.waitForTimeout(2500);
await p.screenshot({ path: `${out}/gtm-fallback.png`, fullPage: true });
console.log("gtm", errs);
