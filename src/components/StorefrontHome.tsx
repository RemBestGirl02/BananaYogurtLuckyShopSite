import { ArrowRight, Clock, Heart, PackageCheck } from 'lucide-react';
import {
  PRODUCT_SHOWCASE_META,
  STORE_CATEGORIES,
  type StoreCategorySlug,
} from '../data/catalogData';
import { formatCurrency } from '../shared/pricing';
import type { ProductRecord, ProductSlug, StoreSettings } from '../shared/types';
import {
  CuteCategoryCharm,
  CuteRibbonBow,
  CuteSmilingDaisy,
  ScallopedWaveDivider,
} from './CuteMotifs';

interface StorefrontHomeProps {
  products: ProductRecord[];
  settings: StoreSettings;
  onSelectProduct: (slug: ProductSlug) => void;
  onSelectCategory: (category: StoreCategorySlug) => void;
  onExploreStudio: () => void;
}

export function StorefrontHome({
  products,
  settings,
  onSelectProduct,
  onSelectCategory,
  onExploreStudio,
}: StorefrontHomeProps) {
  const browseCategories = STORE_CATEGORIES.filter((c) => c.slug !== 'all');

  return (
    <main id="top">
      {/* 1. Pastel Storybook Split Hero */}
      <section className="cute-polka-bg border-b-2 border-[#F4D8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between bg-white/90 border-2 border-[#F4D5DF] rounded-3xl p-7 sm:p-8 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold tracking-wide text-[#D64572]">
                    Handmade Custom Boutique · Guest Checkout
                  </p>
                  <CuteSmilingDaisy className="w-8 h-8 shrink-0" />
                </div>
                <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] font-semibold text-[#3E2733] [text-wrap:balance]">
                  Sweet custom keepsakes, dreamed up by you and crafted by hand.
                </h1>
                <p className="text-base leading-relaxed text-[#7A5C6B]">
                  Design 1-of-1 bespoke perfumes, pastel leather-and-bead pet chokers, bead-by-bead phone straps, and 925 silver keepsakes holding pet fur, ashes, or confetti—with live previews as you play.
                </p>
              </div>

              <div className="pt-7 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onExploreStudio}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#D64572] text-white text-sm font-bold rounded-full shadow-xs hover:bg-[#B9325E] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Open Custom Studio</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('all')}
                    className="inline-flex items-center px-5 py-3 text-sm font-bold text-[#3E2733] bg-[#FFF4D4] border-2 border-[#F4DF9E] rounded-full hover:bg-[#FFECBA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Browse All Categories
                  </button>
                </div>
                <p className="text-xs text-[#7A5C6B]">
                  Placeholder boutique photography &amp; sample pricing shown below until final shop prices are entered in Admin.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-stretch relative">
              <div className="col-span-7 bg-white p-2.5 border-2 border-[#F4D5DF] rounded-3xl shadow-sm flex flex-col">
                <div className="relative flex-1 rounded-2xl overflow-hidden bg-[#FFF0F4]">
                  <img
                    src={PRODUCT_SHOWCASE_META.perfume.image.src}
                    alt={PRODUCT_SHOWCASE_META.perfume.image.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover min-h-[240px] lg:min-h-[390px]"
                  />
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <CuteRibbonBow className="w-10 h-7 drop-shadow-xs" />
                  </div>
                </div>
              </div>
              <div className="col-span-5 flex flex-col gap-4">
                <div className="flex-1 bg-white p-2 border-2 border-[#F4DF9E] rounded-3xl shadow-sm overflow-hidden">
                  <div className="w-full h-full rounded-2xl overflow-hidden bg-[#FFF9DF]">
                    <img
                      src={PRODUCT_SHOWCASE_META.phone_beads.image.src}
                      alt={PRODUCT_SHOWCASE_META.phone_beads.image.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover min-h-[140px]"
                    />
                  </div>
                </div>
                <div className="flex-1 bg-white p-2 border-2 border-[#CBEAD9] rounded-3xl shadow-sm overflow-hidden">
                  <div className="w-full h-full rounded-2xl overflow-hidden bg-[#EFFAF5]">
                    <img
                      src={PRODUCT_SHOWCASE_META.necklace.image.src}
                      alt={PRODUCT_SHOWCASE_META.necklace.image.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover min-h-[140px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Pastel Craft Category Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#D64572]">
              Category Navigation
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#3E2733] mt-1">
              Explore by Craft Corner
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="text-xs font-bold text-[#D64572] underline hover:text-[#B9325E] w-fit cursor-pointer"
          >
            View full catalog page
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {browseCategories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              style={{
                backgroundColor: cat.pastelSurface,
                borderColor: cat.pastelBorder,
              }}
              className="group text-left border-2 rounded-3xl p-5 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-1 hover:border-[#D64572] cursor-pointer shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold tabular-nums text-[#7A5C6B]">
                    {cat.productSlugs.length}{' '}
                    {cat.productSlugs.length === 1 ? 'custom piece' : 'custom pieces'}
                  </span>
                  <CuteCategoryCharm categorySlug={cat.slug} />
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#3E2733]">
                  {cat.label}
                </h3>
                <p className="text-xs leading-relaxed text-[#7A5C6B] line-clamp-2">
                  {cat.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D64572] group-hover:text-[#B9325E]">
                <span>Browse category</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Collection Grid (All 6 Products) */}
      <section id="collection" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 lg:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3E2733]">
              The Custom Collection
            </h2>
            <p className="mt-2 text-sm text-[#7A5C6B] max-w-xl">
              Each piece opens into its own playful customisation studio. Placeholder pricing shown below is configurable in the administrator dashboard.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#7A5C6B] tabular-nums">
            {products.filter((p) => p.enabled).length} of {products.length} pieces open for custom orders
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
          {products.map((product) => {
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

                <div className="px-3 pt-4 pb-2 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#D64572]">
                      {meta.categoryLabel} · {meta.leadTimeNote}
                    </p>
                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-2xl font-semibold text-[#3E2733]">
                        {product.name}
                      </h3>
                      <span className="text-sm font-mono font-semibold text-[#3E2733] tabular-nums shrink-0">
                        From {formatCurrency(product.basePriceCents, settings.currency)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#7A5C6B] line-clamp-3">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t-2 border-dashed border-[#F7E3EA] flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#7A5C6B]">
                      {product.isPlaceholderPrice
                        ? 'Placeholder price'
                        : product.enabled
                        ? 'Open for customisation'
                        : 'Temporarily paused'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.slug)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full bg-[#FFEBF1] text-[#B9325E] hover:bg-[#D64572] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{product.enabled ? 'Customise' : 'Preview Piece'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Craftsmanship & Customer-Supplied Materials Guide */}
      <ScallopedWaveDivider fill="#FFF0F4" />
      <section id="materials-guide" className="bg-[#FFF0F4] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 flex items-start gap-3">
            <CuteRibbonBow className="w-10 h-8 shrink-0 mt-1 hidden sm:block" />
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3E2733] [text-wrap:balance]">
                How keepsake materials &amp; studio lead times work
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#7A5C6B]">
                Every piece is handmade to order without customer accounts or logins. When you include personal keepsakes such as pet fur, ashes, or confetti, we gently pause the crafting clock until your parcel arrives safely at our bench.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white border-2 border-[#F4D5DF] rounded-3xl p-6 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-[#FFF0F4] flex items-center justify-center">
                <PackageCheck className="w-5 h-5 text-[#D64572]" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#3E2733]">
                1. Awaiting Customer Materials
              </h3>
              <p className="text-sm leading-relaxed text-[#7A5C6B]">
                Orders containing pet fur, pet ashes, or confetti automatically enter <span className="font-bold text-[#3E2733]">Awaiting Customer Materials</span> status at checkout. Your order confirmation includes pouch labelling instructions using your unique order number.
              </p>
            </div>

            <div className="bg-white border-2 border-[#F4DF9E] rounded-3xl p-6 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-[#FFF7DA] flex items-center justify-center">
                <Clock className="w-5 h-5 text-[#D98A1A]" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#3E2733]">
                2. 45-Day Atelier Lead Times
              </h3>
              <p className="text-sm leading-relaxed text-[#7A5C6B]">
                Custom Perfume, Pendant-and-Chain Bracelets, and Existing Silver Ring designs require a dedicated 45-day crafting window. For keepsake orders, the countdown begins only once your materials arrive.
              </p>
            </div>

            <div className="bg-white border-2 border-[#CBEAD9] rounded-3xl p-6 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-[#EFFAF5] flex items-center justify-center">
                <Heart className="w-5 h-5 text-[#479C77]" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#3E2733]">
                3. Direct WhatsApp &amp; Email Care
              </h3>
              <p className="text-sm leading-relaxed text-[#7A5C6B]">
                Once checkout succeeds, your order is accepted immediately and confirmed by email. Message our studio directly on WhatsApp at any point by quoting your order number.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
