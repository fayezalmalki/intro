import { creditsAr } from "./app-copy";
import { env } from "cloudflare:workers";

/**
 * Pool 1 of the three sending pools in docs/03-design-review.md: mail to our
 * own users, and nothing else. Outreach to third parties goes out on a
 * separate sending domain, so a complaint on outreach can never take login
 * mail down with it.
 *
 * Sent through Cloudflare Email Service (the EMAIL send_email binding).
 */
const FROM = { name: "Intro", email: "noreply@intro.sa" };
const SITE = "https://intro.sa";

interface MailEnv { EMAIL?: SendEmail; IMPROVMX_SMTP_USER?: string; IMPROVMX_SMTP_PASSWORD?: string; OUTREACH_SMTP_USER?: string; OUTREACH_SMTP_PASSWORD?: string }

/**
 * ImprovMX SMTP (smtp.improvmx.com, implicit TLS on 465) when its credentials
 * are set — it can send to any recipient. Otherwise Cloudflare Email Service
 * (the EMAIL binding), which on the Workers Free plan only reaches verified
 * addresses. Without either (unit tests, local dev) the message is logged, so
 * the sign-in code is still visible.
 */
export function transportFor(e: MailEnv): "smtp" | "binding" | "log" {
  if (e.IMPROVMX_SMTP_USER && e.IMPROVMX_SMTP_PASSWORD) return "smtp";
  return e.EMAIL ? "binding" : "log";
}

type Kind = "otp" | "activation_requested" | "activated" | "credit_request" | "follow_up_digest" | "invite_back" | "outreach" | "admin_alert" | "list_ready" | "receipt" | "team_invite";

/** Where replies to app mail land: the intro.sa catch-all forwards to the team. */
const REPLY_TO = { name: "Intro", email: "hello@intro.sa" };

/** Records each attempt for the monitoring page; never lets logging break sending. */
async function record(kind: Kind, to: string, transport: "smtp" | "binding" | "log", error?: unknown): Promise<void> {
  try {
    const { logEmail } = await import("./db/repo");
    const e = error as { code?: string; message?: string } | undefined;
    await logEmail({ kind, to, transport, status: error ? "failed" : "sent", error: error ? `${e?.code ?? ""} ${e?.message ?? String(error)}`.trim().slice(0, 300) : undefined });
  } catch (err) {
    console.error("[mailer] could not record email", err);
  }
}

async function send(kind: Kind, to: string | string[], subject: string, html: string, text: string, replyTo?: { name: string; email: string }): Promise<void> {
  const recipients = Array.isArray(to) ? to : [to];
  const transport = transportFor(env as unknown as MailEnv);
  for (const recipient of recipients) {
    try {
      await deliver(recipient, subject, html, text, replyTo);
      await record(kind, recipient, transport);
    } catch (error) {
      await record(kind, recipient, transport, error);
      throw error;
    }
  }
}

async function deliver(to: string, subject: string, html: string, text: string, replyTo?: { name: string; email: string }): Promise<void> {
  const e = env as unknown as MailEnv;
  const recipients = [to];
  if (transportFor(e) === "smtp" && e.IMPROVMX_SMTP_USER && e.IMPROVMX_SMTP_PASSWORD) {
    const { WorkerMailer } = await import("worker-mailer");
    const from = e.IMPROVMX_SMTP_USER.includes("@") ? { name: FROM.name, email: e.IMPROVMX_SMTP_USER } : FROM;
    for (const recipient of recipients) {
      await WorkerMailer.send(
        { host: "smtp.improvmx.com", port: 465, secure: true, credentials: { username: e.IMPROVMX_SMTP_USER, password: e.IMPROVMX_SMTP_PASSWORD }, authType: ["plain", "login"] },
        { from, to: recipient, subject, html, text, ...(replyTo ? { reply: replyTo } : {}) },
      );
    }
    return;
  }
  const mail = e.EMAIL;
  if (!mail) {
    console.log(`[mailer] ${subject} → ${recipients.join(", ")}\n${text}`);
    return;
  }
  for (const recipient of recipients) {
    await mail.send({ from: FROM, to: recipient, subject, html, text });
  }
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * The brand frame, as designed on the pen.dev board (Brand · Email system):
 * off-white canvas, the real wordmark (PNG — mail clients don't render SVG),
 * a white card with a 1px border, a short footer. Tables, not flex/grid, so
 * Outlook and Gmail lay it out the same.
 */
const FONT = "-apple-system,'Segoe UI','IBM Plex Sans Arabic',Tahoma,Arial,sans-serif";
function layout(dir: "rtl" | "ltr", body: string, footer?: string): string {
  const ar = dir === "rtl";
  const mark = ar ? { src: `${SITE}/brand/wordmark-ar.png`, w: 78 } : { src: `${SITE}/brand/wordmark-en.png`, w: 96 };
  const foot = footer ?? (ar ? "انترو · intro.sa · الرياض" : "Intro · intro.sa · Riyadh");
  return `<div dir="${dir}" style="margin:0;padding:0;background:#F6F6F2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F6F6F2;font-family:${FONT}">
  <tr><td align="center" style="padding:32px 16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
      <tr><td align="center" style="padding:0 0 20px"><img src="${mark.src}" width="${mark.w}" height="32" alt="${ar ? "انترو" : "Intro"}" style="display:block;border:0;height:32px;width:${mark.w}px"></td></tr>
      <tr><td dir="${dir}" style="background:#FFFFFF;border:1px solid #E3E4DE;border-radius:16px;padding:32px;text-align:${ar ? "right" : "left"};color:#141613;font-size:15px;line-height:1.7">
        ${body}
      </td></tr>
      <tr><td align="center" style="padding:18px 8px 0;color:#6B6F67;font-size:12px;line-height:1.6">${foot}</td></tr>
    </table>
  </td></tr>
</table>
</div>`;
}

const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#1D3D33;color:#FFFFFF;text-decoration:none;border-radius:999px;padding:12px 22px;font-weight:600;font-size:15px">${label}</a>`;

/** Sign-in code. Better Auth hands us only the address, so it carries both languages. */
export async function sendOtpEmail(to: string, code: string): Promise<void> {
  await send(
    "otp",
    to,
    `${code} — رمز الدخول إلى انترو · your Intro sign-in code`,
    layout(
      "rtl",
      `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">رمز الدخول</h1>
       <p style="color:#3A3D37;line-height:1.8;margin:0">أدخل الرمز لإكمال تسجيل الدخول. صالح لمدة ١٠ دقائق.</p>
       <div dir="ltr" style="font-size:34px;font-weight:600;letter-spacing:8px;text-align:center;background:#E4EFE8;border-radius:14px;padding:18px;margin:22px 0;color:#1D3D33;font-family:'SFMono-Regular',Menlo,Consolas,monospace">${code}</div>
       <p dir="ltr" style="color:#3A3D37;line-height:1.6;text-align:left;margin:0">Enter this code to finish signing in. It expires in 10 minutes.</p>
       <p style="color:#6B6F67;font-size:13px;margin:18px 0 0">ما طلبت هذا الرمز؟ تجاهل الرسالة، وحسابك بأمان.</p>
       <p dir="ltr" style="color:#6B6F67;font-size:13px;margin:4px 0 0;text-align:left">Didn't ask for it? Ignore this email — your account is safe.</p>`,
      "وصلتك لأنك طلبت الدخول إلى انترو · You got this because you asked to sign in to Intro",
    ),
    `رمز الدخول إلى انترو: ${code} (صالح ١٠ دقائق)\nYour Intro sign-in code: ${code} (expires in 10 minutes)`,
  );
}

/** To the admins: someone is waiting to be allowed to send. */
export async function sendActivationRequested(
  admins: string[],
  account: { displayName: string; email: string; company?: string; companyWebsite?: string; linkedinUrl?: string; jobTitle?: string; note?: string },
): Promise<void> {
  if (admins.length === 0) return;
  const rows = [
    ["الاسم", account.displayName],
    ["البريد", account.email],
    ["الشركة", [account.company, account.companyWebsite].filter(Boolean).join(" · ")],
    ["المسمى", account.jobTitle ?? ""],
    ["LinkedIn", account.linkedinUrl ?? ""],
    ["ملاحظة", account.note ?? ""],
  ].filter(([, v]) => v);
  await send(
    "activation_requested",
    admins,
    `Intro · طلب تفعيل إرسال: ${account.displayName}`,
    layout(
      "rtl",
      `<h1 style="font-size:22px;margin:0 0 14px;color:#141613">طلب تفعيل إرسال جديد</h1>
       <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:22px">
         ${rows.map(([k, v]) => `<tr><td style="color:#6B6F67;padding:6px 0;width:90px">${k}</td><td style="color:#141613;padding:6px 0" dir="auto">${esc(v!)}</td></tr>`).join("")}
       </table>
       ${button(`${SITE}/am/team`, "راجع الطلب")}`,
    ),
    `طلب تفعيل إرسال: ${account.displayName} <${account.email}>\n${SITE}/am/team`,
  );
}

/** To the user: their account can send now. */
export async function sendActivated(to: string, name: string, locale: "ar" | "en", credits: number): Promise<void> {
  if (locale === "en") {
    await send(
    "activated",
      to,
      "You can send through Intro",
      layout(
        "ltr",
        `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">You're cleared to send, ${esc(name)}.</h1>
         <p style="color:#3A3D37;line-height:1.7;margin:0 0 22px">Your account is verified${credits ? ` and ${credits} credits are on it` : ""}. Open any lead and press "Send through Intro" — it goes out as "you via Intro", replies come to your inbox, up to 10 a day. Your own email keeps working too.</p>
         ${button(`${SITE}/leads?lang=en`, "Open my leads")}`,
      ),
      `You can now send through Intro. Open any lead and press "Send through Intro". ${SITE}/leads`,
    );
    return;
  }
  await send(
    "activated",
    to,
    "صار تقدر ترسل عبر انترو",
    layout(
      "rtl",
      `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">أهلًا ${esc(name)}، صار تقدر ترسل.</h1>
       <p style="color:#3A3D37;line-height:1.8;margin:0 0 22px">تم توثيق حسابك${credits ? ` وأضفنا لك ${creditsAr(credits)}` : ""}. افتح أي عميل واضغط «أرسلها عبر انترو»، وتطلع باسمك عبر انترو والردود توصل بريدك، بحد 10 رسائل يوميًا. وبريدك الشخصي يشتغل عادي.</p>
       ${button(`${SITE}/leads?lang=ar`, "افتح عملائي")}`,
    ),
    `تقدر الحين ترسل عبر انترو. افتح أي عميل واضغط «أرسلها عبر انترو». ${SITE}/leads`,
  );
}

/** To the admins: someone wants credits while card payments aren't set up. */
export async function sendCreditRequest(admins: string[], account: { displayName: string; email: string; company?: string }, pack: string): Promise<void> {
  if (admins.length === 0) return;
  await send(
    "credit_request",
    admins,
    `Intro · طلب رصيد: ${account.displayName} (${pack})`,
    layout("rtl", `<h1 style="font-size:22px;margin:0 0 10px;color:#141613">طلب شحن رصيد</h1>
      <p style="color:#3A3D37;line-height:1.8;margin:0 0 18px" dir="auto">${esc(account.displayName)} · ${esc(account.email)}${account.company ? ` · ${esc(account.company)}` : ""}<br>الباقة: ${esc(pack)}</p>
      ${button(`${SITE}/am/team`, "امنح الرصيد")}`),
    `طلب رصيد من ${account.displayName} <${account.email}> — ${pack}. ${SITE}/am/team`,
  );
}

/** The daily nudge: follow-ups that are due, each linking to its drafted message. */
export async function sendFollowUpDigest(
  to: string, name: string, locale: "ar" | "en", leads: { id: string; name: string; company: string; step: number | string }[],
): Promise<void> {
  const ar = locale !== "en";
  // A number is a step of the follow-up sequence; a string is the person's own next step.
  const step = (n: number | string) => typeof n === "string"
    ? (ar ? `الخطوة التالية: ${n || "—"}` : `Next step: ${n || "—"}`)
    : (ar ? (n >= 2 ? "آخر رسالة" : "المتابعة الأولى") : n >= 2 ? "Last note" : "Follow-up 1");
  const rows = leads.slice(0, 10).map((l) =>
    `<tr><td style="padding:10px 0;border-top:1px solid #E3E4DE"><a href="${SITE}/leads/${l.id}?lang=${ar ? "ar" : "en"}" style="color:#141613;text-decoration:none;font-weight:600">${esc(l.name)}</a><div style="color:#6B6F67;font-size:13px">${esc(l.company)} · ${step(l.step)}</div></td></tr>`).join("");
  const more = leads.length > 10 ? (ar ? `<p style="color:#6B6F67">و${leads.length - 10} غيرهم في التطبيق.</p>` : `<p style="color:#6B6F67">And ${leads.length - 10} more in the app.</p>`) : "";
  const tasks = leads.some((l) => typeof l.step === "string");
  const subject = tasks
    ? (ar ? `${leads.length} متابعة مستحقة اليوم` : `${leads.length} thing${leads.length === 1 ? "" : "s"} due today`)
    : (ar ? `${leads.length} متابعة جاهزة للإرسال` : `${leads.length} follow-up${leads.length === 1 ? "" : "s"} ready to send`);
  await send(
    "follow_up_digest",
    to,
    subject,
    layout(ar ? "rtl" : "ltr", ar
      ? `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">صباح الخير ${esc(name)}</h1>
         <p style="color:#3A3D37;line-height:1.8;margin:0 0 10px">كتبنا لك هذي المتابعات. افتح كل وحدة وأرسلها من بريدك.</p>
         <table style="width:100%;border-collapse:collapse">${rows}</table>${more}
         <div style="margin-top:20px">${button(`${SITE}/home?lang=ar`, "افتح متابعاتي")}</div>`
      : `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">Good morning, ${esc(name)}</h1>
         <p style="color:#3A3D37;line-height:1.7;margin:0 0 10px">These follow-ups are drafted and ready. Open each one and send it from your email.</p>
         <table style="width:100%;border-collapse:collapse">${rows}</table>${more}
         <div style="margin-top:20px">${button(`${SITE}/home?lang=en`, "Open my follow-ups")}</div>`,
      ar ? `وصلتك لأن التذكيرات مفعّلة · <a href="${SITE}/settings?lang=ar" style="color:#6B6F67">الإعدادات</a>` : `You get this because reminders are on · <a href="${SITE}/settings?lang=en" style="color:#6B6F67">Settings</a>`),
    `${subject}\n${leads.map((l) => `- ${l.name} (${l.company}): ${SITE}/leads/${l.id}`).join("\n")}`,
  );
}

/**
 * To someone who asked for a sign-in code and never got in — sent by the team
 * from the sign-ups page, once. Both languages: we don't know which they read.
 */
export async function sendInviteBack(to: string): Promise<void> {
  const subject = "رمز الدخول جاهز الحين · Your Intro sign-in code works now";
  await send(
    "invite_back",
    to,
    subject,
    layout("rtl", `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">رمز الدخول ما وصلك؟ انحلّت المشكلة</h1>
       <p style="color:#3A3D37;line-height:1.8;margin:0 0 18px">حاولت تدخل انترو وما وصلك رمز الدخول. كان عندنا خلل في إرسال الرموز وانحلّ الحين. ادخل مرة ثانية ويوصلك رمز جديد خلال ثواني. نعتذر عن الإزعاج.</p>
       ${button(`${SITE}/login?lang=ar`, "ادخل انترو")}
       <div dir="ltr" style="border-top:1px solid #E3E4DE;margin-top:24px;padding-top:18px;text-align:left">
         <p style="color:#3A3D37;line-height:1.7;margin:0 0 14px">You tried to sign in to Intro and your code never arrived. We had a problem sending codes — it's fixed now. Sign in again and a new code arrives within seconds. Sorry about that.</p>
         ${button(`${SITE}/login?lang=en`, "Sign in to Intro")}
       </div>
       <p style="color:#6B6F67;font-size:13px;margin:22px 0 0">فريق انترو · The Intro team — رد على هالإيميل إذا احتجت شي · just reply if you need anything.</p>`),
    `رمز الدخول ما وصلك؟ انحلّت المشكلة. ادخل مرة ثانية: ${SITE}/login?lang=ar\n\nYour sign-in code never arrived — it's fixed now. Sign in again: ${SITE}/login?lang=en\n\nThe Intro team`,
    REPLY_TO,
  );
}

/**
 * Outreach a user sends through Intro. A separate sending domain
 * (reach.intro.sa) and login, so outreach reputation can never touch sign-in
 * mail on intro.sa. "<Name> via Intro" as the sender, replies to the user's
 * own address, a one-click opt-out (RFC 8058) and an honest footer.
 */
export function outreachConfigured(): boolean {
  const e = env as unknown as MailEnv;
  return Boolean(e.OUTREACH_SMTP_USER && e.OUTREACH_SMTP_PASSWORD);
}

export async function sendOutreach(input: {
  to: string; subject: string; body: string; senderName: string; senderCompany?: string; replyTo: string; optOutUrl: string; lang: "ar" | "en";
}): Promise<void> {
  const e = env as unknown as MailEnv;
  if (!e.OUTREACH_SMTP_USER || !e.OUTREACH_SMTP_PASSWORD) throw new Error("outreach_not_configured");
  const who = input.senderCompany ? `${input.senderName} (${input.senderCompany})` : input.senderName;
  const footerText = input.lang === "ar"
    ? `أرسلها ${who} عبر انترو. ما تبي رسائل منه؟ ${input.optOutUrl}`
    : `Sent by ${who} via Intro. Don't want messages like this? ${input.optOutUrl}`;
  const body = esc(input.body).replace(/\n/g, "<br>");
  const html = `<div dir="${input.lang === "ar" ? "rtl" : "ltr"}" style="font-family:-apple-system,'Segoe UI','IBM Plex Sans Arabic',Tahoma,sans-serif;font-size:15px;line-height:1.7;color:#141613">${body}
    <p style="margin-top:28px;color:#6B6F67;font-size:12px">${esc(footerText.replace(input.optOutUrl, "")).trim()} <a href="${input.optOutUrl}" style="color:#6B6F67">${input.lang === "ar" ? "إلغاء الاشتراك" : "Opt out"}</a></p></div>`;
  const { WorkerMailer } = await import("worker-mailer");
  try {
    await WorkerMailer.send(
      { host: "smtp.improvmx.com", port: 465, secure: true, credentials: { username: e.OUTREACH_SMTP_USER, password: e.OUTREACH_SMTP_PASSWORD }, authType: ["plain", "login"] },
      {
        from: { name: `${input.senderName} via Intro`, email: e.OUTREACH_SMTP_USER },
        to: input.to,
        reply: input.replyTo,
        subject: input.subject,
        text: `${input.body}\n\n—\n${footerText}`,
        html,
        headers: {
          "List-Unsubscribe": `<${input.optOutUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      },
    );
    await record("outreach", input.to, "smtp");
  } catch (error) {
    await record("outreach", input.to, "smtp", error);
    throw error;
  }
}

/** To admins: what went wrong in the last day (lib/alerts.ts). */
export async function sendAdminAlert(admins: string[], lines: string[], details: string[]): Promise<void> {
  const list = lines.map((l) => `<li style="margin:4px 0">${esc(l)}</li>`).join("");
  const more = details.length ? `<p style="color:#3A3D37;margin:16px 0 6px">Latest errors:</p><pre style="white-space:pre-wrap;font-size:12px;background:#F4F4F1;padding:10px;border-radius:8px">${esc(details.join("\n"))}</pre>` : "";
  await send(
    "admin_alert",
    admins,
    `Intro needs a look: ${lines[0]}`,
    layout("ltr", `<h1 style="font-size:22px;margin:0 0 10px;color:#141613">In the last 24 hours</h1><ul style="padding-left:18px;color:#141613;line-height:1.6">${list}</ul>${more}
      <div style="margin-top:18px">${button(`${SITE}/am/metrics`, "Open the dashboard")}</div>`),
    `In the last 24 hours:\n- ${lines.join("\n- ")}\n\n${details.join("\n")}\n\n${SITE}/am/metrics`,
  );
}

/**
 * "Your list is ready" — when a request's background search finishes, so the
 * person doesn't have to come back and refresh. When it found nobody, says so
 * and that the credits were returned.
 */
export async function sendListReady(input: {
  to: string; name: string; locale: "ar" | "en"; requestId: string; count: number; goal: string; top: { name: string; title: string; company: string }[];
}): Promise<void> {
  const ar = input.locale !== "en";
  const url = `${SITE}/requests/${input.requestId}?lang=${ar ? "ar" : "en"}`;
  const first = esc(input.name.split(/\s+/)[0] ?? input.name);
  const people = input.top.slice(0, 3).map((p) =>
    `<tr><td style="padding:9px 0;border-top:1px solid #E3E4DE"><strong style="color:#141613">${esc(p.name)}</strong><div style="color:#6B6F67;font-size:13px">${esc([p.title, p.company].filter(Boolean).join(" · "))}</div></td></tr>`).join("");
  const found = input.count > 0;
  const subject = found
    ? (ar ? `قائمتك جاهزة: ${input.count} أشخاص` : `Your list is ready: ${input.count} people`)
    : (ar ? "ما لقينا مطابقات لطلبك، ورجّعنا رصيدك" : "No strong matches for your request — credits returned");
  const body = ar
    ? (found
      ? `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">هلا ${first}، قائمتك جاهزة</h1><p style="color:#3A3D37;line-height:1.8;margin:0 0 14px">لقينا ${input.count} أشخاص لطلبك «${esc(input.goal)}»، ومع كل واحد ليش يناسبك وأول سطر تبدأ فيه.</p><table width="100%" style="border-collapse:collapse;margin-bottom:18px">${people}</table>${button(url, "افتح القائمة")}`
      : `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">هلا ${first}</h1><p style="color:#3A3D37;line-height:1.8;margin:0 0 18px">ما لقينا مطابقات قوية لطلبك «${esc(input.goal)}»، ورجّعنا رصيد الطلب. جرّب تختار قطاعًا أو منصبًا ثاني.</p>${button(url, "عدّل الطلب")}`)
    : (found
      ? `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">Hi ${first}, your list is ready</h1><p style="color:#3A3D37;line-height:1.7;margin:0 0 14px">We found ${input.count} people for “${esc(input.goal)}”, each with why they fit and a first line to open with.</p><table width="100%" style="border-collapse:collapse;margin-bottom:18px">${people}</table>${button(url, "Open the list")}`
      : `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">Hi ${first}</h1><p style="color:#3A3D37;line-height:1.7;margin:0 0 18px">We couldn't find strong matches for “${esc(input.goal)}”, so the request's credits are back on your account. Try another sector or role.</p>${button(url, "Refine the request")}`);
  const footer = ar
    ? `<p style="color:#6B6F67;font-size:12px;margin-top:22px">ما تبي هذي الرسائل؟ <a href="${SITE}/settings?lang=ar" style="color:#6B6F67">غيّرها من الإعدادات</a>.</p>`
    : `<p style="color:#6B6F67;font-size:12px;margin-top:22px">Don't want these? <a href="${SITE}/settings?lang=en" style="color:#6B6F67">Change it in settings</a>.</p>`;
  const text = `${subject}\n\n${input.top.slice(0, 3).map((p) => `- ${p.name} · ${p.title} · ${p.company}`).join("\n")}\n\n${url}`;
  await send("list_ready", input.to, subject, layout(ar ? "rtl" : "ltr", body + footer), text);
}

/** After a payment clears: what was bought, and where the receipt lives. */
export async function sendReceipt(input: {
  to: string; name: string; locale: "ar" | "en"; orderId: string; pack: string; credits: number; sar: number; expiresAt: string | null; taxInvoice?: string;
}): Promise<void> {
  const ar = input.locale === "ar";
  const { formatDate } = await import("./billing/expiry");
  const url = `${SITE}/billing/receipt?order=${input.orderId}&lang=${input.locale}`;
  const subject = ar ? `وصلنا دفعك: ${creditsAr(input.credits)}` : `Payment received: ${input.credits} credits`;
  const rows: [string, string][] = ar
    ? [["الباقة", input.pack], ["الرصيد المضاف", creditsAr(input.credits)], ["المبلغ", `${input.sar} ريال`]]
    : [["Pack", input.pack], ["Credits added", String(input.credits)], ["Amount", `${input.sar} SAR`]];
  if (input.taxInvoice) rows.push([ar ? "رقم الفاتورة" : "Invoice", input.taxInvoice]);
  if (input.expiresAt) rows.push([ar ? "صالح حتى" : "Valid until", formatDate(input.expiresAt, input.locale)]);
  await send("receipt", input.to, subject, layout(ar ? "rtl" : "ltr",
    `<h1 style="font-size:22px;margin:0 0 14px;color:#141613">${ar ? "وصلنا دفعك، وأضفنا رصيدك" : "Payment received, credits added"}</h1>
     <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:22px">
       ${rows.map(([k, v]) => `<tr><td style="color:#6B6F67;padding:6px 0;width:130px">${k}</td><td style="color:#141613;padding:6px 0">${esc(v)}</td></tr>`).join("")}
     </table>${button(url, input.taxInvoice ? (ar ? "افتح الفاتورة الضريبية" : "Open the tax invoice") : ar ? "افتح الإيصال" : "Open the receipt")}`),
  `${subject}\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n${url}`, REPLY_TO);
}

/** "X invited you to their team". Only this address can accept, after signing in with it. */
export async function sendTeamInvite(input: { to: string; from: string; team: string; inviteId: string; locale: "ar" | "en" }): Promise<void> {
  const ar = input.locale === "ar";
  // Names are typed by users and land in a stranger's inbox: one short line, no links.
  const plain = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/https?:\/\/|www\./gi, "").trim().slice(0, 60);
  const from = plain(input.from), team = plain(input.team);
  const url = `${SITE}/team/join?invite=${input.inviteId}&lang=${input.locale}`;
  const subject = ar ? `${from} يدعوك إلى فريق ${team} في انترو` : `${from} invited you to ${team} on Intro`;
  await send("team_invite", input.to, subject, layout(ar ? "rtl" : "ltr", ar
    ? `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">انضم إلى فريق ${esc(team)}</h1>
       <p style="color:#3A3D37;line-height:1.8;margin:0 0 22px">دعاك ${esc(from)} للعمل معه في انترو: العملاء والقوائم والرصيد مشتركة بينكم. ادخل بهذا البريد نفسه لقبول الدعوة، وهي صالحة 14 يومًا.</p>${button(url, "اقبل الدعوة")}`
    : `<h1 style="font-size:22px;margin:0 0 8px;color:#141613">Join ${esc(team)} on Intro</h1>
       <p style="color:#3A3D37;line-height:1.7;margin:0 0 22px">${esc(from)} invited you to work with them on Intro, sharing leads, lists and credits. Sign in with this same email address to accept. The invite lasts 14 days.</p>${button(url, "Accept the invite")}`,
  ar ? "لا تعرف المرسل؟ تجاهل الرسالة ولن يحدث شيء." : "Don't know them? Ignore this email and nothing happens."),
  `${subject}\n${url}`);
}
