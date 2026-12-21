"use client";

import { useCallback, useEffect, useRef } from "react";
import { TURNSTILE_ACTION, TURNSTILE_SITE_KEY } from "@/lib/turnstile";

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string | undefined;
  execute: (id: string) => void;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Longest wait for a token, including an interactive click if Cloudflare asks for one. */
const TOKEN_TIMEOUT_MS = 30_000;
let loading: Promise<Turnstile | null> | undefined;

function load(): Promise<Turnstile | null> {
  loading ??= new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve((window as unknown as { turnstile?: Turnstile }).turnstile ?? null);
    script.onerror = () => {
      loading = undefined; // let the next attempt try again
      script.remove();
      resolve(null);
    };
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * Cloudflare's bot check. Nothing shows unless Cloudflare wants a click.
 * A token works once, so every code request asks for a fresh one.
 * `getToken` gives null when the check can't run; the server then decides.
 */
export function useTurnstile(lang: string) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const settle = useRef<((token: string | null) => void) | undefined>(undefined);

  const mount = useCallback(async () => {
    const turnstile = await load();
    if (!turnstile || !box.current) return null;
    const done = (token: string | null) => {
      settle.current?.(token);
      settle.current = undefined;
    };
    widget.current ??= turnstile.render(box.current, {
      sitekey: TURNSTILE_SITE_KEY,
      action: TURNSTILE_ACTION,
      language: lang,
      execution: "execute",
      appearance: "interaction-only",
      callback: (token: string) => done(token),
      "error-callback": () => {
        done(null);
        return true;
      },
      "timeout-callback": () => done(null),
      "unsupported-callback": () => done(null),
    });
    return turnstile;
  }, [lang]);

  useEffect(() => {
    void mount();
    return () => {
      const id = widget.current;
      widget.current = undefined;
      if (id) void load().then((turnstile) => turnstile?.remove(id));
    };
  }, [mount]);

  const getToken = useCallback(async () => {
    const turnstile = await mount();
    const id = widget.current;
    if (!turnstile || !id) return null;
    return new Promise<string | null>((resolve) => {
      settle.current?.(null);
      // Some browsers (embedded ones, strict privacy modes) never call back.
      // Give up after a while so the button can't hang on "One moment…":
      // the server then answers MISSING_RESPONSE and the form says why.
      const timer = setTimeout(() => {
        if (settle.current === finish) settle.current = undefined;
        resolve(null);
      }, TOKEN_TIMEOUT_MS);
      const finish = (token: string | null) => {
        clearTimeout(timer);
        resolve(token);
      };
      settle.current = finish;
      turnstile.reset(id);
      turnstile.execute(id);
    });
  }, [mount]);

  return { box, getToken };
}
