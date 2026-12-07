import { AlertTriangle, ArrowLeft, Minus, PackageCheck, Plus, Trash2 } from 'lucide-react';
import { PRODUCT_SHOWCASE_META } from '../data/catalogData';
import { formatCurrency } from '../shared/pricing';
import type { CartItemInput, OrderQuoteResult, StoreSettings } from '../shared/types';
import { CuteRibbonBow, CuteSmilingDaisy } from './CuteMotifs';

interface CartPageViewProps {
  items: CartItemInput[];
  quote: OrderQuoteResult;
  settings: StoreSettings;
  onContinueShopping: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onEditItem: (item: CartItemInput) => void;
  onProceedToCheckout: () => void;
}

export function CartPageView({
  items,
  quote,
  settings,
  onContinueShopping,
  onUpdateQuantity,
  onRemoveItem,
  onEditItem,
  onProceedToCheckout,
}: CartPageViewProps) {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[#F4D5DF]">
        <div>
          <button
            type="button"
            onClick={onContinueShopping}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#7A5C6B] hover:text-[#D64572] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Continue Browsing</span>
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#3E2733]">
            Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
        <span className="text-xs font-semibold text-[#7A5C6B]">
          Guest Cart · No Account Needed
        </span>
      </div>

      {quote.salesPaused && (
        <div className="p-4 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-sm text-[#6E4409] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-[#D98A1A] mt-0.5" />
          <div>
            <div className="font-semibold">Studio Sales Temporarily Paused</div>
            <p className="text-xs mt-1">
              {quote.pauseMessage || 'Sales are currently paused.'} Your configured pieces stay saved here.
            </p>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-12 text-center space-y-4 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-[#FFF0F4] border-2 border-[#F4D5DF] flex items-center justify-center">
            <CuteSmilingDaisy className="w-10 h-10" />
          </div>
          <h2 className="font-display text-2xl font-medium text-[#3E2733]">
            Your shopping cart is empty
          </h2>
          <p className="text-sm text-[#7A5C6B] max-w-md mx-auto">
            Explore our custom perfumes, pet chokers, phone bead strings, and keepsake jewellery to start crafting a piece.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="px-7 py-3 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] transition-colors cursor-pointer"
          >
            Browse All Pieces
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {quote.items.map((qItem, idx) => {
              const rawItem = items[idx];
              const img = PRODUCT_SHOWCASE_META[qItem.productSlug].image;
              return (
                <article
                  key={qItem.id}
                  className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 shadow-xs"
                >
                  <div className="w-full sm:w-32 aspect-[4/3] bg-[#FFF0F4] rounded-2xl overflow-hidden shrink-0 border border-[#F4D5DF]">
                    <img
                      src={img.src}
                      alt={img.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-2.5 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl font-medium text-[#3E2733]">
                          {qItem.productName}
                        </h2>
                        <p className="text-xs text-[#7A5C6B] mt-1 leading-relaxed">
                          {qItem.summaryText}
                        </p>
                      </div>
                      <span className="text-base font-mono tabular-nums font-bold text-[#3E2733] shrink-0">
                        {formatCurrency(qItem.lineTotalCents, settings.currency)}
                      </span>
                    </div>

                    <div className="text-xs text-[#7A5C6B] flex flex-wrap gap-x-4 gap-y-1">
                      <span>Lead time: {qItem.leadTimeDays} days</span>
                      {qItem.hasPlaceholderPricing && (
                        <span>Placeholder pricing active</span>
                      )}
                      {qItem.requiresCustomerMaterials && (
                        <span className="text-[#B86E10] font-semibold">
                          Requires customer {qItem.requiredMaterials.join(', ')}
                        </span>
                      )}
                    </div>

                    {!qItem.isValid && (
                      <div className="p-3 rounded-xl bg-[#FFF0F4] border border-[#F4B4C6] text-xs text-[#9D2248] space-y-1">
                        {qItem.validationErrors.map((err, ei) => (
                          <p key={ei}>{err.message}</p>
                        ))}
                      </div>
                    )}

                    <div className="pt-2.5 border-t-2 border-dashed border-[#F7E3EA] flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center border-2 border-[#F4D5DF] rounded-full bg-[#FFF9F0]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${qItem.productName}`}
                          onClick={() => onUpdateQuantity(qItem.id, -1)}
                          className="p-2 pl-3 text-[#3E2733] hover:text-[#D64572] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono tabular-nums font-semibold text-[#3E2733]">
                          {qItem.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${qItem.productName}`}
                          onClick={() => onUpdateQuantity(qItem.id, 1)}
                          className="p-2 pr-3 text-[#3E2733] hover:text-[#D64572] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        {rawItem && (
                          <button
                            type="button"
                            onClick={() => onEditItem(rawItem)}
                            className="text-xs font-semibold text-[#D64572] underline hover:text-[#B9325E] cursor-pointer"
                          >
                            Edit Customisation
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveItem(qItem.id)}
                          className="inline-flex items-center gap-1 text-xs text-[#7A5C6B] hover:text-[#C53057] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 space-y-5 lg:sticky lg:top-24 shadow-xs">
            <div className="flex items-center gap-2">
              <CuteRibbonBow className="w-5 h-5" />
              <h2 className="font-display text-2xl font-medium text-[#3E2733]">
                Cart Summary
              </h2>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#7A5C6B]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums font-medium text-[#3E2733]">
                  {formatCurrency(quote.subtotalCents, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#7A5C6B]">
                <span>Tracked Shipping</span>
                <span className="font-mono tabular-nums font-medium text-[#3E2733]">
                  {formatCurrency(quote.shippingCents, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#3E2733] pt-3 border-t-2 border-dashed border-[#F7E3EA]">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(quote.totalCents, settings.currency)}
                </span>
              </div>
            </div>

            {quote.requiresCustomerMaterials && (
              <div className="p-3.5 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-xs text-[#6E4409] flex items-start gap-2.5">
                <PackageCheck className="w-4 h-4 text-[#D98A1A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Includes keepsake items ({quote.requiredMaterials.join(', ')}). Order status begins as Awaiting Customer Materials.
                </span>
              </div>
            )}

            <button
              type="button"
              disabled={!quote.canCheckout}
              onClick={onProceedToCheckout}
              className="w-full py-3.5 px-5 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
            >
              Proceed to Guest Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
