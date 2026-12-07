import { ArrowRight } from 'lucide-react';
import {
  PRODUCT_SHOWCASE_META,
  STORE_CATEGORIES,
  type StoreCategorySlug,
} from '../data/catalogData';
import { formatCurrency } from '../shared/pricing';
import type { ProductRecord, ProductSlug, StoreSettings } from '../shared/types';
import { CuteSmilingDaisy } from './CuteMotifs';

interface ProductListingViewProps {
  activeCategory: StoreCategorySlug;
  products: ProductRecord[];
  settings: StoreSettings;
  onSelectCategory: (category: StoreCategorySlug) => void;
  onSelectProduct: (slug: ProductSlug) => void;
}

export function ProductListingView({
  activeCategory,
  products,
  settings,
  onSelectCategory,
  onSelectProduct,
}: ProductListingViewProps) {
  const category =
    STORE_CATEGORIES.find((c) => c.slug === activeCategory) || STORE_CATEGORIES[0];

  const visibleProducts = products.filter((p) =>
    category.productSlugs.includes(p.slug)
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Category Navigation Bar */}
      <div className="space-y-4">
        <nav aria-label="Product categories" className="overflow-x-auto pb-1">
          <div className="inline-flex items-center gap-1.5 p-1.5 bg-[#FFF0F4] rounded-full border-2 border-[#F4D5DF] min-w-max">
            {STORE_CATEGORIES.map((cat) => {
              const isActive = cat.slug === category.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => onSelectCategory(cat.slug)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#D64572] text-white shadow-xs'
                      : 'text-[#7A5C6B] hover:text-[#3E2733] hover:bg-white/70'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="pb-6 border-b-2 border-dashed border-[#F4D5DF] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <CuteSmilingDaisy className="w-6 h-6 shrink-0" />
              <p className="text-xs font-bold tracking-wide text-[#D64572]">
                Category · {category.label}
              </p>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3E2733]">
              {category.headline}
            </h1>
            <p className="text-sm leading-relaxed text-[#7A5C6B]">
              {category.description}
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A5C6B] tabular-nums shrink-0">
            Showing {visibleProducts.length}{' '}
            {visibleProducts.length === 1 ? 'custom piece' : 'custom pieces'}
          </span>
        </div>
      </div>

      {/* Product Listing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {visibleProducts.map((product) => {
          const meta = PRODUCT_SHOWCASE_META[product.slug];
          return (
            <article
              key={product.slug}
              className="group bg-white border-2 border-[#F4D5DF] rounded-3xl p-3 flex flex-col transition-transform duration-200 hover:-translate-y-1 shadow-xs"
            >
              <div className="relative aspect-[4/3] bg-[#FFF0F4] rounded-2xl overflow-hidden">
                <img
                  src={meta.image.src}
                  alt={meta.image.alt}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                    !product.enabled ? 'opacity-55 grayscale-[30%]' : ''
                  }`}
                />
              </div>

              <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#D64572]">
                    {meta.categoryLabel} · {meta.leadTimeNote}
                  </p>
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold text-[#3E2733]">
                      {product.name}
                    </h2>
                    <span className="text-sm font-mono tabular-nums font-semibold text-[#3E2733] shrink-0">
                      From {formatCurrency(product.basePriceCents, settings.currency)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#7A5C6B]">
                    {product.description}
                  </p>
                  <ul className="pt-1 space-y-1 text-xs text-[#7A5C6B] list-disc list-inside">
                    {meta.craftHighlights.slice(0, 2).map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t-2 border-dashed border-[#F7E3EA] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#7A5C6B]">
                    {product.isPlaceholderPrice
                      ? 'Placeholder price · Editable'
                      : product.enabled
                      ? 'Open for customisation'
                      : 'Paused'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.slug)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{product.enabled ? 'Customise Piece' : 'View Piece'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
