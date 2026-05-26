import Link from "next/link";

import { prisma } from "@/lib/prisma";
import {
  filterOnSaleProducts,
  PRODUCT_VARIANT_CARD_SELECT,
  sortProducts,
} from "@/lib/products";
import { ProductGrid } from "@/components/store/ProductGrid";
import { Hero } from "@/components/store/Hero";
import { NotesMarquee } from "@/components/store/NotesMarquee";
import { EditorialQuote } from "@/components/store/EditorialQuote";
import { CategoryShowcase } from "@/components/store/CategoryShowcase";
import { EditorialSplit } from "@/components/store/EditorialSplit";
import { Newsletter } from "@/components/store/Newsletter";
import { Reveal } from "@/components/motion/Reveal";

export const revalidate = 60;

async function loadHomepageData() {
  const [featured, saleCandidates, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isFeatured: true, isActive: true },
      include: {
        variants: { select: PRODUCT_VARIANT_CARD_SELECT },
        category: { select: { name: true } },
      },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        variants: { some: { compareAtPrice: { not: null } } },
      },
      include: {
        variants: { select: PRODUCT_VARIANT_CARD_SELECT },
        category: { select: { name: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  const onSale = sortProducts(filterOnSaleProducts(saleCandidates), "price_asc").slice(
    0,
    4,
  );
  return { featured, onSale, categories };
}

export default async function HomePage() {
  const { featured, onSale, categories } = await loadHomepageData();

  return (
    <>
      <Hero />

      <NotesMarquee />

      {/* Featured */}
      <section className="bg-parchment py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <Reveal className="mb-16 flex flex-col items-baseline justify-between gap-6 sm:flex-row">
            <div>
              <p className="text-[10px] uppercase tracking-[0.5em] text-brand-gold">
                Chapter I · Selected
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.4rem,5vw,4rem)] font-light leading-[0.95] tracking-[-0.01em] text-ink">
                A short list of <em className="italic text-brand-gold">favorites</em>
              </h2>
            </div>
            <Link
              href="/products"
              className="group flex items-center gap-3 text-[11px] uppercase tracking-[0.32em] text-ink/70 transition-colors hover:text-ink"
            >
              View all fragrances
              <span className="inline-block h-px w-10 bg-ink/40 transition-all duration-500 group-hover:w-14 group-hover:bg-brand-gold" />
            </Link>
          </Reveal>

          <ProductGrid
            products={featured}
            emptyMessage="The next chapter arrives soon."
          />
        </div>
      </section>

      {onSale.length > 0 && (
        <section className="border-y border-ink/10 bg-parchment-soft py-24 lg:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <Reveal className="mb-16 flex flex-col items-baseline justify-between gap-6 sm:flex-row">
              <div>
                <p className="text-[10px] uppercase tracking-[0.5em] text-brand-gold">
                  Chapter II · Offers
                </p>
                <h2 className="mt-3 font-display text-[clamp(2.4rem,5vw,4rem)] font-light leading-[0.95] tracking-[-0.01em] text-ink">
                  Discounted <em className="italic text-brand-gold">perfumes</em>
                </h2>
              </div>
              <Link
                href="/sale"
                className="group flex items-center gap-3 text-[11px] uppercase tracking-[0.32em] text-ink/70 transition-colors hover:text-ink"
              >
                View all offers
                <span className="inline-block h-px w-10 bg-ink/40 transition-all duration-500 group-hover:w-14 group-hover:bg-brand-gold" />
              </Link>
            </Reveal>

            <ProductGrid
              products={onSale}
              columns={4}
              emptyMessage="No offers at the moment."
            />
          </div>
        </section>
      )}

      <EditorialQuote />

      <CategoryShowcase categories={categories} />

      <EditorialSplit />

      <Newsletter />
    </>
  );
}
