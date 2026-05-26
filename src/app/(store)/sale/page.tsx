import Link from "next/link";

import { prisma } from "@/lib/prisma";
import {
  filterOnSaleProducts,
  paginate,
  PRODUCT_VARIANT_CARD_SELECT,
  sortProducts,
} from "@/lib/products";
import { ProductGrid } from "@/components/store/ProductGrid";
import { Reveal } from "@/components/motion/Reveal";

export const revalidate = 60;

const PAGE_SIZE = 24;

export default async function SalePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolved = await searchParams;
  const pageRaw = Number(resolved.page);
  const requestedPage =
    Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

  const candidates = await prisma.product.findMany({
    where: {
      isActive: true,
      variants: { some: { compareAtPrice: { not: null } } },
    },
    include: {
      variants: { select: PRODUCT_VARIANT_CARD_SELECT },
      category: { select: { name: true, slug: true } },
    },
  });

  const onSale = sortProducts(filterOnSaleProducts(candidates), "price_asc");
  const page = paginate(onSale, requestedPage, PAGE_SIZE);
  const totalPages = page.totalPages;

  function pageHref(targetPage: number) {
    if (targetPage <= 1) return "/sale";
    return `/sale?page=${targetPage}`;
  }

  return (
    <div className="bg-parchment pb-32">
      <header className="border-b border-ink/10 bg-parchment-soft pb-16 pt-16 lg:pt-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <Reveal>
            <p className="text-[10px] uppercase tracking-[0.5em] text-brand-gold">
              Chapter · Offers
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mt-5 font-display text-[clamp(3rem,7vw,5.6rem)] font-light leading-[0.92] tracking-[-0.015em] text-ink">
              Discounted{" "}
              <em className="italic text-brand-gold">fragrances</em>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-8 max-w-xl font-serif text-lg leading-relaxed text-ink/75">
              A rotating selection from the archive — each bottle marked down for
              a limited chapter. Prices shown are the current offer; original
              prices appear struck through where they apply.
            </p>
          </Reveal>
          <Reveal delay={0.22}>
            <div className="mt-8 flex items-center gap-6 text-[10px] uppercase tracking-[0.36em] text-ink/55">
              <span className="inline-block h-px w-16 bg-ink/30" />
              <span>
                {page.total} {page.total === 1 ? "offer" : "offers"} in the archive
              </span>
              {totalPages > 1 && (
                <span>
                  · page {page.page} of {totalPages}
                </span>
              )}
            </div>
          </Reveal>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-5 pt-16 sm:px-8 lg:px-12">
        <ProductGrid
          products={page.items}
          columns={3}
          emptyMessage="No discounted fragrances at the moment — check back soon."
        />

        {totalPages > 1 && (
          <nav className="mt-20 flex items-center justify-between gap-4 border-t border-ink/15 pt-8 text-[10px] uppercase tracking-[0.32em] text-ink/75">
            {page.page > 1 ? (
              <Link
                href={pageHref(page.page - 1)}
                className="group inline-flex items-center gap-3 transition-colors hover:text-brand-gold"
              >
                <span className="inline-block h-px w-8 bg-ink/40 transition-all duration-500 group-hover:w-12 group-hover:bg-brand-gold" />
                Previous
              </Link>
            ) : (
              <span aria-hidden />
            )}
            <span className="font-display text-base text-ink/55">
              {page.page} / {totalPages}
            </span>
            {page.page < totalPages ? (
              <Link
                href={pageHref(page.page + 1)}
                className="group inline-flex items-center gap-3 transition-colors hover:text-brand-gold"
              >
                Next
                <span className="inline-block h-px w-8 bg-ink/40 transition-all duration-500 group-hover:w-12 group-hover:bg-brand-gold" />
              </Link>
            ) : (
              <span aria-hidden />
            )}
          </nav>
        )}

        <p className="mt-16 text-center">
          <Link
            href="/products"
            className="text-[11px] uppercase tracking-[0.32em] text-ink/60 transition-colors hover:text-brand-gold"
          >
            Browse the full collection →
          </Link>
        </p>
      </div>
    </div>
  );
}
