export type VariantPricing = {
  price: number;
  compareAtPrice?: number | null;
};

export function variantIsOnSale(variant: VariantPricing): boolean {
  return (
    variant.compareAtPrice != null && variant.compareAtPrice > variant.price
  );
}

export function discountPercent(price: number, compareAtPrice: number): number {
  if (compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function productIsOnSale(variants: VariantPricing[]): boolean {
  return variants.some(variantIsOnSale);
}

/** Display pricing for cards: cheapest variant, with strike-through when that variant is on sale. */
export function getProductCardPricing(variants: VariantPricing[]) {
  if (variants.length === 0) {
    return {
      onSale: false,
      price: null as number | null,
      compareAtPrice: null as number | null,
      maxDiscountPercent: 0,
    };
  }

  const cheapest = variants.reduce((min, v) => (v.price < min.price ? v : min), variants[0]);
  const onSale = variantIsOnSale(cheapest);
  const saleVariants = variants.filter(variantIsOnSale);
  const maxDiscountPercent = saleVariants.reduce((max, v) => {
    const pct = discountPercent(v.price, v.compareAtPrice!);
    return pct > max ? pct : max;
  }, 0);

  return {
    onSale: productIsOnSale(variants),
    price: cheapest.price,
    compareAtPrice: onSale ? cheapest.compareAtPrice! : null,
    maxDiscountPercent,
  };
}
