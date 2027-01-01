import { product, type ProductId } from "@/lib/site/products";
import { Icon, cx } from "./ui";

/** A product's mark: its icon on a forest square, with the brand's red dot (the person you want to reach). */
export function ProductMark({ id, size = 32, onDark }: { id: ProductId; size?: number; onDark?: boolean }) {
  return (
    <span aria-hidden className={cx("relative inline-flex shrink-0 items-center justify-center", onDark ? "bg-paper text-brand" : "bg-brand text-paper")} style={{ width: size, height: size, borderRadius: size * 0.28 }}>
      <Icon name={product(id).icon} size={Math.round(size * 0.52)} />
      <span className="absolute rounded-full bg-accent" style={{ width: size * 0.17, height: size * 0.17, top: size * 0.12, insetInlineStart: size * 0.12 }} />
    </span>
  );
}

/** The mark and the product's name: the label over each product's section. */
export function ProductName({ id, lang, onDark, className }: { id: ProductId; lang: "ar" | "en"; onDark?: boolean; className?: string }) {
  return (
    <span className={cx("flex items-center gap-2.5 text-[15px] font-medium", onDark ? "text-white/85" : "text-brand", className)}>
      <ProductMark id={id} size={28} onDark={onDark} />{product(id)[lang]}
    </span>
  );
}
