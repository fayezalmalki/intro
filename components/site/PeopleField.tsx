import { LANDING } from "@/lib/site/landing";
import type { ToolLang } from "@/lib/site/tools";
import { cx } from "./ui";

const LETTERS = { ar: [..."قنبتحزرعجلصوسمفكيطد"], en: [..."KNBTHZRAJLSWMFQYDGOE"] };
const TONES = ["bg-wash-2 text-brand/55", "bg-wash text-brand/45", "bg-sand text-[#7a6a4a]/60", "bg-[#e3e9ec] text-[#4a5f6b]/55"];

/**
 * The picture under the hero search: a crowd of initials, and three people
 * picked out of it. The red one is the one who decides; red is used for that
 * person only, here and down the page. Decoration, so hidden from readers.
 */
export function PeopleField({ lang }: { lang: ToolLang }) {
  const t = LANDING[lang].hero;
  const letters = LETTERS[lang];
  // Where each person stands in their row, counted in tiles from the middle.
  const rows = [{ p: 0, before: 9, after: 7 }, { p: 1, before: 8, after: 8 }, { p: 2, before: 7, after: 9 }];
  return (
    <div aria-hidden className="mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)] sm:mt-14">
      <div className="flex flex-col gap-3 py-4 sm:gap-4">
        {rows.map(({ p, before, after }, r) => {
          const person = t.people[p];
          const hot = p === 1;
          const tile = (i: number) => (
            <span key={i} className={cx("flex size-12 shrink-0 items-center justify-center rounded-[13px] text-[17px] font-medium sm:size-16 sm:rounded-[16px] sm:text-[21px]", TONES[(i * 7 + r * 3) % 4])}>{letters[(i * 5 + r * 7) % letters.length]}</span>
          );
          return (
            <div key={person.name} className="flex items-center justify-center gap-3 sm:gap-4">
              {Array.from({ length: before }, (_, i) => tile(i))}
              <span className={cx("flex h-[68px] shrink-0 items-center gap-3 rounded-[18px] px-4 outline outline-1 -outline-offset-1 sm:h-[84px] sm:min-w-[250px] sm:px-5", hot ? "bg-accent-soft outline-[#efc3b6] shadow-[0_18px_40px_-20px_rgb(200_67_43/0.5)]" : "bg-white outline-rule")}>
                <span className={cx("flex size-10 shrink-0 items-center justify-center rounded-full text-[16px] font-medium text-white sm:size-12 sm:text-[18px]", hot ? "bg-accent" : "bg-brand")}>{person.initial}</span>
                <span className="flex flex-col text-start whitespace-nowrap">
                  <span className="text-[15px] font-medium text-ink sm:text-[16px]">{person.name}</span>
                  <span className="text-[13px] text-ink-2">{person.role}</span>
                  <span className="text-[12px] text-muted">{person.org}</span>
                </span>
              </span>
              {Array.from({ length: after }, (_, i) => tile(i + before))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
