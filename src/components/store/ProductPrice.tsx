import { cn, formatSLE } from "@/lib/utils";
import { getProductCardPricing, type VariantPricing } from "@/lib/pricing";

export function ProductPrice({
  variants,
  className,
  size = "card",
}: {
  variants: VariantPricing[];
  className?: string;
  size?: "card" | "detail";
}) {
  const { price, compareAtPrice, onSale } = getProductCardPricing(variants);

  if (price === null) {
    return <span className={className}>—</span>;
  }

  const priceClass =
    size === "detail"
      ? "font-display text-[2.6rem] font-light leading-none tabular-nums"
      : "font-display text-base tabular-nums sm:text-lg";

  return (
    <div className={cn("flex flex-col items-end gap-0.5", className)}>
      <div className="flex flex-wrap items-baseline justify-end gap-2">
        <span className={cn(priceClass, onSale ? "text-brand-rose" : "text-ink/85")}>
          {formatSLE(price)}
        </span>
        {compareAtPrice != null && (
          <span
            className={cn(
              "tabular-nums text-ink/45 line-through",
              size === "detail" ? "font-display text-xl" : "text-sm",
            )}
          >
            {formatSLE(compareAtPrice)}
          </span>
        )}
      </div>
      {onSale && size === "card" && (
        <span className="text-[9px] uppercase tracking-[0.28em] text-brand-gold">
          On offer
        </span>
      )}
    </div>
  );
}
