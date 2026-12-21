/**
 * "Send via WhatsApp": a wa.me link that opens WhatsApp (app or web) with the
 * drafted message already typed, to the lead's number. The person presses
 * send themselves, from their own WhatsApp: nothing is sent by Intro, so no
 * WhatsApp Business API, template approval or per-message cost is involved.
 */

/** Saudi numbers as people write them (05…, 5…, 011…, +966…, 00966…), else any international number. */
export function waNumber(phone: string | null | undefined, market = "966"): string | null {
  if (!phone) return null;
  let d = phone.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (market === "966" && /^0\d{8,9}$/.test(d)) d = `966${d.slice(1)}`; // 05XXXXXXXX, 011XXXXXXX
  else if (market === "966" && /^5\d{8}$/.test(d)) d = `966${d}`; // 5XXXXXXXX
  d = d.replace(/\D/g, "");
  // Saudi numbers with a stray trunk 0 after the country code: +966 05…
  if (d.startsWith("9660")) d = `966${d.slice(4)}`;
  // E.164 is at most 15 digits; anything under 10 can't be a full international number.
  return d.length >= 10 && d.length <= 15 ? d : null;
}

/** Saudi mobiles (9665…) are the ones that almost always have WhatsApp; landlines often don't. */
export function isLikelyMobile(number: string): boolean {
  return !number.startsWith("966") || /^9665\d{8}$/.test(number);
}

export function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
