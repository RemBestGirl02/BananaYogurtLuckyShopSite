import { AlertTriangle, ArrowLeft, Check, Clock, Minus, PackageCheck, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PRODUCT_SHOWCASE_META } from '../data/catalogData';
import { calculateItemPriceAndMeta, formatCurrency } from '../shared/pricing';
import type {
  BeadCatalogRecord,
  CartItemInput,
  ItemQuoteResult,
  ProductConfiguration,
  ProductOptionRecord,
  ProductRecord,
  ProductSlug,
  StoreSettings,
} from '../shared/types';
import { CuteRibbonBow, CuteSmilingDaisy } from './CuteMotifs';
import { BraceletCustomizer } from './customizers/BraceletCustomizer';
import { NecklaceCustomizer } from './customizers/NecklaceCustomizer';
import { PerfumeCustomizer } from './customizers/PerfumeCustomizer';
import { PetChokerCustomizer } from './customizers/PetChokerCustomizer';
import { PhoneBeadsCustomizer } from './customizers/PhoneBeadsCustomizer';
import { RingCustomizer } from './customizers/RingCustomizer';
import { ProductLivePreview } from './previews/ProductLivePreview';

interface ProductConfiguratorProps {
  products: ProductRecord[];
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
  settings: StoreSettings;
  activeSlug: ProductSlug;
  configsBySlug: Record<ProductSlug, ProductConfiguration>;
  editingBagItemId: string | null;
  onSelectSlug: (slug: ProductSlug) => void;
  onChangeConfig: (slug: ProductSlug, nextConfig: ProductConfiguration) => void;
  onAddToBag: (item: CartItemInput) => void;
  onBackToCollection: () => void;
}

export function ProductConfigurator({
  products,
  options,
  beads,
  settings,
  activeSlug,
  configsBySlug,
  editingBagItemId,
  onSelectSlug,
  onChangeConfig,
  onAddToBag,
  onBackToCollection,
}: ProductConfiguratorProps) {
  const [previewMode, setPreviewMode] = useState<'live' | 'photo'>('live');
  const [quantity, setQuantity] = useState(1);
  const [activeBeadSlot, setActiveBeadSlot] = useState(0);
  const [activeNecklaceZone, setActiveNecklaceZone] = useState<'pendant' | 'chain' | 'keepsake'>('pendant');
  const [serverQuote, setServerQuote] = useState<ItemQuoteResult | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const product = products.find((p) => p.slug === activeSlug) || products[0];
  const config = configsBySlug[activeSlug];
  const showcaseMeta = PRODUCT_SHOWCASE_META[activeSlug];

  // Local immediate calculation while server quote loads
  const fallbackQuote = useMemo(() => {
    return calculateItemPriceAndMeta({
      item: {
        id: 'preview',
        productSlug: activeSlug,
        quantity,
        config,
      },
      products,
      options,
      beads,
      standardLeadTimeDays: settings.standardLeadTimeDays,
    });
  }, [activeSlug, quantity, config, products, options, beads, settings.standardLeadTimeDays]);

  useEffect(() => {
    setAddedFeedback(false);
    setActiveBeadSlot(0);
  }, [activeSlug]);

  useEffect(() => {
    if (
      (config.kind === 'phone_beads' || config.kind === 'bracelet' || config.kind === 'ring') &&
      Array.isArray(config.beadKeys)
    ) {
      const maxIdx = Math.max(0, config.beadKeys.length - 1);
      if (activeBeadSlot > maxIdx) {
        setActiveBeadSlot(maxIdx);
      }
    }
  }, [config, activeBeadSlot]);

  // Authoritative server-side quote request whenever config or quantity changes
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function fetchQuote() {
      try {
        const res = await fetch('/api/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            items: [{ id: 'preview', productSlug: activeSlug, quantity, config }],
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { quote?: { items?: ItemQuoteResult[] } };
        if (!cancelled && data.quote?.items?.[0]) {
          setServerQuote(data.quote.items[0]);
        }
      } catch {
        // Ignore aborted requests
      }
    }

    fetchQuote();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeSlug, quantity, config]);

  const quote = serverQuote && serverQuote.productSlug === activeSlug ? serverQuote : fallbackQuote;

  const updateField = (patch: Record<string, unknown>) => {
    onChangeConfig(activeSlug, { ...config, ...patch } as ProductConfiguration);
  };

  const handleAdd = () => {
    if (!quote.isValid || settings.salesPaused) return;
    onAddToBag({
      id: editingBagItemId || `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      productSlug: activeSlug,
      quantity,
      config,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  return (
    <main
      id="custom-studio"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-24 lg:pb-14"
    >
      {/* Studio Navigation Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b-2 border-[#F4D5DF]">
        <button
          type="button"
          onClick={onBackToCollection}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#7A5C6B] hover:text-[#D64572] w-fit cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Catalog</span>
        </button>

        <div
          role="tablist"
          aria-label="Choose product to customise"
          className="flex flex-wrap items-center gap-1.5 bg-[#FFF0F4] p-1.5 rounded-full border-2 border-[#F4D5DF]"
        >
          {products.map((p) => {
            const active = p.slug === activeSlug;
            return (
              <button
                key={p.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectSlug(p.slug)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D64572] text-white shadow-xs'
                    : 'text-[#7A5C6B] hover:text-[#3E2733]'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Sticky Live Preview + Craft Highlights & Lead Time */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D64572]">
              <CuteSmilingDaisy className="w-4 h-4" />
              Visual Studio
            </span>
            <div className="flex items-center gap-1 p-1 bg-[#FFF0F4] rounded-full border-2 border-[#F4D5DF]">
              <button
                type="button"
                onClick={() => setPreviewMode('live')}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                  previewMode === 'live'
                    ? 'bg-[#D64572] text-white shadow-xs'
                    : 'text-[#7A5C6B] hover:text-[#3E2733]'
                }`}
              >
                Live Preview
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('photo')}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                  previewMode === 'photo'
                    ? 'bg-[#D64572] text-white shadow-xs'
                    : 'text-[#7A5C6B] hover:text-[#3E2733]'
                }`}
              >
                Placeholder Photo
              </button>
            </div>
          </div>

          {previewMode === 'live' ? (
            <ProductLivePreview
              config={config}
              options={options}
              beads={beads}
              activeBeadSlot={activeBeadSlot}
              onSelectBeadSlot={setActiveBeadSlot}
              activeNecklaceZone={activeNecklaceZone}
              onSelectNecklaceZone={setActiveNecklaceZone}
            />
          ) : (
            <figure className="space-y-1.5">
              <div className="w-full aspect-[4/3] bg-[#FFF0F4] border-2 border-[#F4D5DF] rounded-3xl overflow-hidden shadow-xs">
                <img
                  src={showcaseMeta.image.src}
                  alt={showcaseMeta.image.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="text-[11px] text-[#7A5C6B] px-1">
                {showcaseMeta.placeholderNotice} · Sample imagery
              </figcaption>
            </figure>
          )}

          {/* Lead Time & Customer Material Card */}
          <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-5 space-y-3 text-sm shadow-xs">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#D98A1A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-semibold text-[#3E2733]">
                  Production Lead Time: {quote.leadTimeDays} days
                </div>
                <p className="text-xs text-[#7A5C6B] mt-0.5">
                  {quote.leadTimeDays >= 45
                    ? 'This configuration carries our dedicated 45-day artisan crafting schedule.'
                    : `Standard ${settings.standardLeadTimeDays}-day handmade crafting schedule.`}
                </p>
              </div>
            </div>

            {quote.requiresCustomerMaterials && (
              <div className="pt-3 border-t-2 border-dashed border-[#F7E3EA] flex items-start gap-2.5">
                <PackageCheck className="w-4 h-4 text-[#B86E10] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#3E2733]">
                    Requires Customer Materials: {quote.requiredMaterials.join(', ')}
                  </div>
                  <p className="text-xs text-[#7A5C6B] mt-0.5">
                    Your order will be placed in{' '}
                    <span className="font-semibold text-[#3E2733]">Awaiting Customer Materials</span>{' '}
                    status. Your {quote.leadTimeDays}-day production countdown does not begin until your materials arrive.
                  </p>
                </div>
              </div>
            )}

            <div className="pt-3 border-t-2 border-dashed border-[#F7E3EA]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A5C6B] mb-1.5">
                Piece Details (Placeholder Copy)
              </div>
              <ul className="space-y-1 text-xs text-[#7A5C6B] list-disc list-inside">
                {showcaseMeta.craftHighlights.map((highlight, idx) => (
                  <li key={idx}>{highlight}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Bespoke Product-Specific Customisation & Purchase Module */}
        <div className="lg:col-span-7 space-y-8">
          <div className="pb-6 border-b-2 border-[#F4D5DF]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D64572]">
              {showcaseMeta.categoryLabel} · {product.subtitle}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline justify-between gap-4">
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#3E2733]">
                {product.name}
              </h1>
              <div className="text-left sm:text-right">
                <div
                  data-testid="configurator-unit-price"
                  className="text-2xl font-bold text-[#3E2733] tabular-nums"
                >
                  {formatCurrency(quote.unitPriceCents, settings.currency)}
                </div>
                {quote.hasPlaceholderPricing && (
                  <div className="text-[11px] text-[#7A5C6B]">
                    Configurable placeholder price
                  </div>
                )}
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#7A5C6B]">
              {product.description}
            </p>
          </div>

          {!product.enabled && (
            <div className="p-4 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-sm text-[#6E4409] flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 text-[#D98A1A] mt-0.5" />
              <div>
                <div className="font-semibold">Product Temporarily Unavailable</div>
                <p className="text-xs mt-1">
                  The studio has temporarily paused orders for {product.name}. You may still preview designs, and any existing items in your cart remain saved.
                </p>
              </div>
            </div>
          )}

          {/* Dedicated Product-Specific Customisation Interface */}
          <div>
            {config.kind === 'perfume' && (
              <PerfumeCustomizer
                config={config}
                options={options}
                settings={settings}
                onChange={(patch) => updateField(patch)}
              />
            )}

            {config.kind === 'pet_choker' && (
              <PetChokerCustomizer
                config={config}
                options={options}
                beads={beads}
                settings={settings}
                activeBeadSlot={activeBeadSlot}
                onSelectBeadSlot={setActiveBeadSlot}
                onChange={(patch) => updateField(patch)}
              />
            )}

            {config.kind === 'phone_beads' && (
              <PhoneBeadsCustomizer
                config={config}
                beads={beads}
                settings={settings}
                activeBeadSlot={activeBeadSlot}
                onSelectBeadSlot={setActiveBeadSlot}
                onChange={(patch) => updateField(patch)}
              />
            )}

            {config.kind === 'necklace' && (
              <NecklaceCustomizer
                config={config}
                options={options}
                settings={settings}
                activeZone={activeNecklaceZone}
                onSelectZone={setActiveNecklaceZone}
                onChange={(patch) => updateField(patch)}
              />
            )}

            {config.kind === 'bracelet' && (
              <BraceletCustomizer
                config={config}
                options={options}
                beads={beads}
                settings={settings}
                activeBeadSlot={activeBeadSlot}
                onSelectBeadSlot={setActiveBeadSlot}
                onChange={(patch) => updateField(patch)}
              />
            )}

            {config.kind === 'ring' && (
              <RingCustomizer
                config={config}
                options={options}
                beads={beads}
                settings={settings}
                activeBeadSlot={activeBeadSlot}
                onSelectBeadSlot={setActiveBeadSlot}
                onChange={(patch) => updateField(patch)}
              />
            )}
          </div>

          {/* Automatic Itemized Price Breakdown */}
          <div className="bg-[#FFF0F4]/80 border-2 border-[#F4D5DF] rounded-3xl p-5 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
              <CuteRibbonBow className="w-4 h-4" />
              <span>Server-Verified Price Breakdown</span>
            </div>
            <div className="space-y-1.5 text-sm">
              {quote.breakdown.map((line, i) => (
                <div key={i} className="flex items-center justify-between gap-4">
                  <span className="text-[#7A5C6B]">{line.label}</span>
                  <span className="font-mono tabular-nums font-medium text-[#3E2733]">
                    {formatCurrency(line.amountCents, settings.currency)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t-2 border-dashed border-[#F4D5DF] flex items-center justify-between text-base font-bold text-[#3E2733]">
              <span>Piece Total (Qty {quantity})</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(quote.lineTotalCents, settings.currency)}
              </span>
            </div>
          </div>

          {/* Validation Errors */}
          {quote.validationErrors.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#FFF0F4] border-2 border-[#F4B4C6] text-sm text-[#9D2248] space-y-1">
              {quote.validationErrors.map((err, i) => (
                <p key={i}>{err.message}</p>
              ))}
            </div>
          )}

          {/* Add to Cart Bar (Desktop & Inline) */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="inline-flex items-center border-2 border-[#F4D5DF] rounded-full bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 pl-4 text-[#3E2733] hover:text-[#D64572] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-mono tabular-nums font-bold text-[#3E2733]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                className="p-3 pr-4 text-[#3E2733] hover:text-[#D64572] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!quote.isValid || settings.salesPaused}
              onClick={handleAdd}
              className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Cart</span>
                </>
              ) : settings.salesPaused ? (
                <span>Sales Currently Paused</span>
              ) : editingBagItemId ? (
                <span>Update Cart Item · {formatCurrency(quote.lineTotalCents, settings.currency)}</span>
              ) : (
                <span>Add Custom Piece to Cart · {formatCurrency(quote.lineTotalCents, settings.currency)}</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Compact Mobile-First Sticky Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-[#FFF9F0]/95 backdrop-blur-sm border-t-2 border-[#F4D5DF] px-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[#7A5C6B] truncate">{product.name}</div>
          <div className="text-sm font-mono tabular-nums font-bold text-[#3E2733]">
            {formatCurrency(quote.lineTotalCents, settings.currency)}
          </div>
        </div>
        <button
          type="button"
          disabled={!quote.isValid || settings.salesPaused}
          onClick={handleAdd}
          className="px-5 py-2 text-xs font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {addedFeedback
            ? 'Added to Cart'
            : editingBagItemId
            ? 'Update Cart'
            : 'Add to Cart'}
        </button>
      </div>
    </main>
  );
}
