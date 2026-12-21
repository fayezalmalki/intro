/**
 * One message for every company on a campaign list, written for the purpose
 * rather than for one company, with {name} and {company} left to fill per
 * person. Fixed templates, no model call: the sender edits it once, and
 * Outreach (lib/gate.ts) still refuses near-duplicates, so each opener should
 * be made personal before it goes. The same shape as careers.sa's
 * composeGoalMessage (src/lib/reach/compose.ts in the careers repo).
 */

export type Purpose = "sell" | "partner" | "job" | "hire" | "invest";
export type MsgLang = "ar" | "en";

export const MERGE_NAME = "{name}";
export const MERGE_COMPANY = "{company}";

export const PURPOSES: { id: Purpose; en: string; ar: string }[] = [
  { id: "sell", en: "Sell to them", ar: "أبيع لهم" },
  { id: "partner", en: "Partner with them", ar: "شراكة معهم" },
  { id: "job", en: "Work there", ar: "أعمل لديهم" },
  { id: "hire", en: "Hire from them", ar: "أوظّف من عندهم" },
  { id: "invest", en: "Invest or raise", ar: "استثمار أو تمويل" },
];

/** The purpose that fits an onboarding use case (lib/site/use-cases.ts). */
export function purposeForUseCase(useCase?: string | null): Purpose {
  switch (useCase) {
    case "hire-me": return "job";
    case "hire": return "hire";
    case "partner": return "partner";
    case "invest": return "invest";
    default: return "sell";
  }
}

export interface ComposeInput {
  purpose: Purpose;
  lang: MsgLang;
  senderName: string;
  /** What the sender offers or does, in a few words ("a fleet-tracking app"). */
  offer?: string;
  senderCompany?: string;
}

export function composeCampaignMessage(i: ComposeInput): { subject: string; body: string } {
  const offer = (i.offer ?? "").trim();
  const from = (i.senderCompany ?? "").trim();
  if (i.lang === "en") {
    const at = from ? ` at ${from}` : "";
    const parts: Record<Purpose, [string, string, string]> = {
      sell: [`A quick idea for ${MERGE_COMPANY}`, `I'm ${i.senderName}${at}. We help companies like ${MERGE_COMPANY}${offer ? ` with ${offer}` : ""}.`, "Would a 15-minute call next week be useful? If you're not the right person, who would you suggest?"],
      partner: [`A partnership idea with ${MERGE_COMPANY}`, `I'm ${i.senderName}${at}${offer ? `, working on ${offer}` : ""}. I think there is a partnership that helps both ${MERGE_COMPANY} and us.`, "Could we talk for 15 minutes to see if it fits?"],
      job: [`Joining ${MERGE_COMPANY}`, `I'm ${i.senderName}${offer ? `, ${offer}` : ""}, and ${MERGE_COMPANY} is one of the places I'd most like to work.`, "Where could someone with my background fit in your team? My CV is attached."],
      hire: [`Talent at ${MERGE_COMPANY}`, `I'm ${i.senderName}${at}. We're hiring${offer ? ` for ${offer}` : ""}, and people from ${MERGE_COMPANY} are exactly the experience we look for.`, "Would you be open to a short, confidential chat?"],
      invest: [`${from || "An introduction"} and ${MERGE_COMPANY}`, `I'm ${i.senderName}${at}${offer ? `, ${offer}` : ""}. I'd value ${MERGE_COMPANY}'s view on what we're building.`, "Could I share a short deck and take 15 minutes of your time?"],
    };
    const [subject, opening, ask] = parts[i.purpose];
    return { subject, body: [`Hi ${MERGE_NAME},`, "", opening, "", ask, "", "Thanks,", i.senderName].join("\n") };
  }
  const at = from ? ` من ${from}` : "";
  const parts: Record<Purpose, [string, string, string]> = {
    sell: [`فكرة سريعة لـ ${MERGE_COMPANY}`, `معك ${i.senderName}${at}. نساعد شركات مثل ${MERGE_COMPANY}${offer ? ` في ${offer}` : ""}.`, "هل يناسبك اتصال قصير لمدة ١٥ دقيقة الأسبوع القادم؟ وإن لم تكن الشخص المناسب، من تقترح؟"],
    partner: [`فكرة شراكة مع ${MERGE_COMPANY}`, `معك ${i.senderName}${at}${offer ? `، نعمل على ${offer}` : ""}. أرى فرصة شراكة تفيد ${MERGE_COMPANY} وتفيدنا.`, "هل نتحدث ١٥ دقيقة لنرى إن كانت مناسبة؟"],
    job: [`رغبة في الانضمام إلى ${MERGE_COMPANY}`, `معك ${i.senderName}${offer ? `، ${offer}` : ""}، و${MERGE_COMPANY} من أكثر الجهات التي أطمح للعمل فيها.`, "في رأيك، أين يمكن أن يناسب شخص بخلفيتي في فريقكم؟ أرفقت سيرتي الذاتية."],
    hire: [`فرصة لأصحاب الخبرة في ${MERGE_COMPANY}`, `معك ${i.senderName}${at}. نوظّف${offer ? ` في ${offer}` : ""}، وخبرة ${MERGE_COMPANY} هي ما نبحث عنه.`, "هل يناسبك حديث قصير وسري؟"],
    invest: [`${from || "تعارف"} و${MERGE_COMPANY}`, `معك ${i.senderName}${at}${offer ? `، ${offer}` : ""}. يهمني رأي ${MERGE_COMPANY} فيما نبنيه.`, "هل أشاركك عرضاً قصيراً وآخذ ١٥ دقيقة من وقتك؟"],
  };
  const [subject, opening, ask] = parts[i.purpose];
  return { subject, body: [`مرحباً ${MERGE_NAME}،`, "", opening, "", ask, "", "شكراً لك،", i.senderName].join("\n") };
}

/** A message for one person: {name} and {company} filled, nothing else touched. */
export function fillMerge(text: string, fields: { name: string; company: string }): string {
  return text.split(MERGE_NAME).join(fields.name).split(MERGE_COMPANY).join(fields.company);
}
