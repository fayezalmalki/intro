import { LANDING } from "@/lib/site/landing";
import type { ToolLang } from "@/lib/site/tools";
import { cx } from "./ui";

const LETTERS = { ar: [..."قنبتحزرعجلصوسمفكيطد"], en: [..."KNBTHZRAJLSWMFQYDGOE"] };
const TONES = ["bg-wash-2 text-brand/55", "bg-wash text-brand/45", "bg-sand text-[#7a6a4a]/60", "bg-[#e3e9ec] text-[#4a5f6b]/55"];
/** Initials around each row's three people; the same number at both ends keeps the middle person in the middle. */
const GAPS = [2, 4, 4, 2];
/** Rows start a little apart so the middle people don't stack. */
const SHIFT = ["-translate-x-6 sm:-translate-x-28", "", "translate-x-6 sm:translate-x-28"];

/**
 * The picture under the hero search: a crowd of initials drifting slowly, with
 * the kinds of people Intro finds picked out of it. The red one is the one who
 * decides in this page's story; red is used for that person only, here and
 * down the page. Decoration, so hidden from readers. Each row is three copies
 * of itself moving by one copy (`.people-row` in app/site.css), and stands
 * still on hover and for people who ask for less motion.
 */
export function PeopleField({ lang }: { lang: ToolLang }) {
  const rows = LANDING[lang].hero.people;
  const letters = LETTERS[lang];
  return (
    <div aria-hidden className="mx-auto mt-10 max-w-[1800px] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)] sm:mt-14">
      <div className="flex flex-col gap-3 py-4 sm:gap-4">
        {rows.map((people, r) => (
          <div key={people[0].name} className={cx("flex justify-center", SHIFT[r % SHIFT.length])}>
            <div className={cx("people-row flex w-max shrink-0", r % 2 === 1 && "people-row-back")}>
              {[0, 1, 2].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center gap-3 px-1.5 sm:gap-4 sm:px-2">
                  {GAPS.flatMap((n, g) => {
                    const person = people[g];
                    const tiles = Array.from({ length: n }, (_, i) => {
                      const k = g * 4 + i;
                      return <span key={`${g}-${i}`} className={cx("flex size-12 shrink-0 items-center justify-center rounded-[13px] text-[17px] font-medium sm:size-16 sm:rounded-[16px] sm:text-[21px]", TONES[(k * 7 + r * 3) % 4])}>{letters[(k * 5 + r * 7) % letters.length]}</span>;
                    });
                    if (!person) return tiles;
                    const hot = person.decides;
                    return [...tiles, (
                      <span key={person.name} className={cx("flex h-[68px] w-[262px] shrink-0 items-center gap-3 rounded-[18px] px-4 outline outline-1 -outline-offset-1 sm:h-[84px] sm:w-[300px] sm:px-5", hot ? "bg-accent-soft outline-[#efc3b6] shadow-[0_18px_40px_-20px_rgb(200_67_43/0.5)]" : "bg-white outline-rule")}>
                        <span className={cx("flex size-10 shrink-0 items-center justify-center rounded-full text-[16px] font-medium text-white sm:size-12 sm:text-[18px]", hot ? "bg-accent" : "bg-brand")}>{person.initial}</span>
                        <span className="flex min-w-0 flex-col text-start whitespace-nowrap">
                          <span className="text-[15px] font-medium text-ink sm:text-[16px]">{person.role}</span>
                          <span className="text-[13px] text-ink-2">{person.name}</span>
                          <span className="truncate text-[12px] text-muted">{person.org}</span>
                        </span>
                      </span>
                    )];
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
