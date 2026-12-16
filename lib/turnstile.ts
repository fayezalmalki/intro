/**
 * The bot check in front of "email me a code" (Cloudflare Turnstile).
 * Enforced in lib/auth.ts once the TURNSTILE_SECRET Worker secret is set.
 * The site key is public: it is sent to every visitor.
 */
export const TURNSTILE_SITE_KEY = "0x4AAAAAAGyzl39mZBneOJeo";
export const TURNSTILE_ACTION = "email-code";
/** The header Better Auth's captcha plugin reads the token from. */
export const TURNSTILE_HEADER = "x-captcha-response";
/** Every Better Auth endpoint that can email a code. The site only uses the first. */
export const CODE_ENDPOINTS = [
  "/email-otp/send-verification-otp",
  "/email-otp/request-password-reset",
  "/email-otp/request-email-change",
  "/forget-password/email-otp",
];
