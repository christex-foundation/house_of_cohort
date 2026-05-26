import Link from "next/link";

import { getProductCardPricing } from "@/lib/pricing";
import { ProductPrice } from "@/components/store/ProductPrice";

export type ProductCardData = {
  slug: string;
  name: string;
  images: string[];
  category?: { name: string } | null;
  variants: {
    price: number;
    stock: number;
    compareAtPrice?: number | null;
  }[];
};

function totalStock(variants: { stock: number }[]) {
  return variants.reduce((sum, v) => sum + v.stock, 0);
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { onSale, maxDiscountPercent } = getProductCardPricing(product.variants);
  const stock = totalStock(product.variants);
  const heroImage = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group/card relative flex flex-col"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[120px] bg-parchment-deep">
        {heroImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroImage}
            alt={product.name}
            className="size-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-b from-parchment-deep to-parchment">
            <span className="font-display text-[8rem] italic leading-none text-ink/15">
              {product.name.charAt(0)}
            </span>
          </div>
        )}

        {/* corner caption */}
        <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-ink/55">
          <span className="inline-block h-px w-6 bg-ink/30" />
          {product.category?.name ?? "Maison"}
        </div>

        {onSale && stock > 0 && (
          <span className="absolute right-4 top-4 rounded-full border border-brand-gold/60 bg-brand-gold/90 px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-ink backdrop-blur-sm">
            {maxDiscountPercent > 0 ? `${maxDiscountPercent}% off` : "Sale"}
          </span>
        )}

        {stock === 0 && (
          <span className="absolute right-4 top-4 rounded-full border border-ink/60 bg-parchment/85 px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-ink backdrop-blur-sm">
            Sold out
          </span>
        )}

        {/* discover overlay */}
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex translate-y-2 items-end justify-between opacity-0 transition-all duration-500 ease-out group-hover/card:translate-y-0 group-hover/card:opacity-100">
          <span className="font-display text-base italic text-parchment drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
            Discover the scent
          </span>
          <span className="font-display text-2xl italic text-parchment drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
            →
          </span>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-4 pt-5">
        <h3 className="font-display text-xl font-light leading-tight text-ink transition-colors duration-300 group-hover/card:text-brand-gold sm:text-2xl">
          {product.name}
        </h3>
        <ProductPrice variants={product.variants} className="shrink-0" />
      </div>

      <div className="mt-1 h-px w-full bg-ink/12" />
    </Link>
  );
}
