import { AlertTriangle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatCurrency } from '../shared/pricing';
import type { CartItemInput, OrderQuoteResult, StoreSettings } from '../shared/types';
import { CuteRibbonBow, CuteSmilingDaisy } from './CuteMotifs';

interface BagDrawerProps {
  open: boolean;
  items: CartItemInput[];
  quote: OrderQuoteResult;
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onEditItem: (item: CartItemInput) => void;
  onViewCartPage: () => void;
  onProceedToCheckout: () => void;
}

export function BagDrawer({
  open,
  items,
  quote,
  settings,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onEditItem,
  onViewCartPage,
  onProceedToCheckout,
}: BagDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3E2733]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div className="w-full max-w-md bg-[#FFF9F0] h-full flex flex-col border-l-2 border-[#F4D5DF] shadow-2xl">
        <div className="px-6 py-4 bg-[#FFF0F4] border-b-2 border-[#F4D5DF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#D64572]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-medium text-[#3E2733]">
              Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="p-2 text-[#7A5C6B] hover:text-[#3E2733] hover:bg-white rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {quote.salesPaused && (
            <div className="p-4 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-xs text-[#6E4409] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#D98A1A] mt-0.5" />
              <span>
                {quote.pauseMessage || 'Sales are currently paused by the studio administrator.'} Your saved cart items remain untouched.
              </span>
            </div>
          )}

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-[#FFF0F4] border-2 border-[#F4D5DF] flex items-center justify-center">
                <CuteSmilingDaisy className="w-10 h-10" />
              </div>
              <p className="font-display text-2xl text-[#3E2733]">Your basket is empty!</p>
              <p className="text-sm text-[#7A5C6B] max-w-xs">
                Pick any keepsake or beaded treat from our collection to start customising.
              </p>
            </div>
          ) : (
            quote.items.map((qItem, idx) => {
              const rawItem = items[idx];
              return (
                <div
                  key={qItem.id}
                  className="bg-white border-2 border-[#F3D9E2] rounded-2xl p-4 space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-medium text-[#3E2733]">
                        {qItem.productName}
                      </h3>
                      <p className="text-xs text-[#7A5C6B] mt-1 leading-relaxed">
                        {qItem.summaryText}
                      </p>
                    </div>
                    <span className="text-sm font-mono tabular-nums font-bold text-[#3E2733] shrink-0">
                      {formatCurrency(qItem.lineTotalCents, settings.currency)}
                    </span>
                  </div>

                  <div className="text-xs text-[#7A5C6B] flex flex-wrap gap-x-3 gap-y-1">
                    <span>Lead time: {qItem.leadTimeDays} days</span>
                    {qItem.requiresCustomerMaterials && (
                      <span className="text-[#B86E10] font-semibold">
                        Requires {qItem.requiredMaterials.join(', ')}
                      </span>
                    )}
                  </div>

                  {!qItem.isValid && (
                    <div className="p-2.5 rounded-xl bg-[#FFF0F4] border border-[#F4B4C6] text-xs text-[#9D2248] space-y-1">
                      {qItem.validationErrors.map((err, ei) => (
                        <p key={ei}>{err.message}</p>
                      ))}
                    </div>
                  )}

                  <div className="pt-2.5 border-t-2 border-dashed border-[#F7E3EA] flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border-2 border-[#F4D5DF] rounded-full bg-[#FFF9F0]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${qItem.productName}`}
                        onClick={() => onUpdateQuantity(qItem.id, -1)}
                        className="p-1.5 pl-2.5 text-[#3E2733] hover:text-[#D64572] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-mono tabular-nums font-semibold text-[#3E2733]">
                        {qItem.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${qItem.productName}`}
                        onClick={() => onUpdateQuantity(qItem.id, 1)}
                        className="p-1.5 pr-2.5 text-[#3E2733] hover:text-[#D64572] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      {rawItem && (
                        <button
                          type="button"
                          onClick={() => onEditItem(rawItem)}
                          className="text-xs font-semibold text-[#D64572] underline hover:text-[#B9325E] cursor-pointer"
                        >
                          Edit Design
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${qItem.productName} from cart`}
                        onClick={() => onRemoveItem(qItem.id)}
                        className="p-1.5 text-[#7A5C6B] hover:text-[#C53057] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t-2 border-[#F4D5DF] bg-white space-y-3">
            <div className="space-y-1.5 text-sm">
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
              <div className="flex justify-between font-bold text-base text-[#3E2733] pt-2 border-t-2 border-dashed border-[#F7E3EA]">
                <span className="inline-flex items-center gap-1.5">
                  <CuteRibbonBow className="w-4 h-4" />
                  Estimated Total
                </span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(quote.totalCents, settings.currency)}
                </span>
              </div>
            </div>

            {quote.requiresCustomerMaterials && (
              <p className="text-xs text-[#9E5B08] bg-[#FFF4D4] border border-[#F2D399] rounded-xl p-2.5">
                Includes keepsake item(s) requiring {quote.requiredMaterials.join(', ')}. Status will begin as Awaiting Customer Materials.
              </p>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={!quote.canCheckout}
                onClick={onProceedToCheckout}
                className="w-full py-3.5 px-5 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
              >
                Proceed to Guest Checkout
              </button>
              <button
                type="button"
                onClick={onViewCartPage}
                className="w-full py-2.5 px-4 text-xs font-semibold rounded-full border-2 border-[#F3D9E2] text-[#3E2733] bg-[#FFF9F0] hover:bg-[#FFF0F4] transition-colors cursor-pointer"
              >
                View Full Shopping Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
