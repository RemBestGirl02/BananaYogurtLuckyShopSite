import { AlertTriangle, ArrowLeft, CreditCard, Lock, PackageCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatCurrency } from '../shared/pricing';
import type {
  CartItemInput,
  OrderQuoteResult,
  OrderRecord,
  StoreSettings,
} from '../shared/types';
import { CuteRibbonBow, CuteSmilingDaisy } from './CuteMotifs';

interface CheckoutViewProps {
  items: CartItemInput[];
  quote: OrderQuoteResult;
  settings: StoreSettings;
  onBackToBag: () => void;
  onOrderSuccess: (order: OrderRecord) => void;
  onRefreshStorefront: () => Promise<void>;
}

export function CheckoutView({
  items,
  quote,
  settings,
  onBackToBag,
  onOrderSuccess,
  onRefreshStorefront,
}: CheckoutViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Online Card Checkout (Foundation Preview)');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          notes,
          paymentMethod,
          items,
        }),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || 'Unable to complete checkout. Please check your details.');
        await onRefreshStorefront();
        return;
      }
      onOrderSuccess(data.order);
    } catch {
      setErrorMsg('Network error while submitting your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <button
        type="button"
        onClick={onBackToBag}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#7A5C6B] hover:text-[#D64572] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Return to Shopping Cart</span>
      </button>

      <div className="mb-8">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D64572]">
          <CuteSmilingDaisy className="w-4 h-4" />
          Guest Checkout · No Account Required
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#3E2733] mt-1">
          Complete Your Custom Order
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Guest Form & Payment Foundation */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          {quote.salesPaused && (
            <div className="p-4 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-sm text-[#6E4409] flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 text-[#D98A1A] mt-0.5" />
              <div>
                <div className="font-semibold">Sales Temporarily Paused</div>
                <p className="text-xs mt-1">
                  {quote.pauseMessage || 'Checkout is temporarily paused by the shop administrator.'}
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-[#FFF0F4] border-2 border-[#F4B4C6] text-sm text-[#9D2248]"
            >
              {errorMsg}
            </div>
          )}

          <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 space-y-4 shadow-xs">
            <h2 className="font-display text-2xl font-medium text-[#3E2733]">
              Guest Contact &amp; Delivery
            </h2>

            <div>
              <label htmlFor="guest-name" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                Full Name
              </label>
              <input
                id="guest-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Jane Tan"
                className="w-full px-4 py-2.5 text-sm border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733] focus:outline-none focus:border-[#D64572]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="guest-email" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                  Email (For Order Confirmation)
                </label>
                <input
                  id="guest-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="w-full px-4 py-2.5 text-sm border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733] focus:outline-none focus:border-[#D64572]"
                />
              </div>

              <div>
                <label htmlFor="guest-phone" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                  Phone / WhatsApp Number
                </label>
                <input
                  id="guest-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+1 555 234 5678"
                  className="w-full px-4 py-2.5 text-sm border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733] focus:outline-none focus:border-[#D64572]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="guest-address" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                Shipping Address
              </label>
              <textarea
                id="guest-address"
                required
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Street address, apartment/unit, city, postal code, country"
                className="w-full px-4 py-2.5 text-sm border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733] focus:outline-none focus:border-[#D64572]"
              />
            </div>

            <div>
              <label htmlFor="guest-notes" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                Studio Notes (Optional)
              </label>
              <input
                id="guest-notes"
                type="text"
                maxLength={400}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any sizing details or keepsake mailing notes"
                className="w-full px-4 py-2.5 text-sm border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733] focus:outline-none focus:border-[#D64572]"
              />
            </div>
          </div>

          {/* Checkout Payment Architecture Foundation */}
          <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-medium text-[#3E2733]">
                Payment Confirmation
              </h2>
              <Lock className="w-4 h-4 text-[#D64572]" aria-hidden="true" />
            </div>

            <p className="text-xs text-[#7A5C6B] leading-relaxed">
              Live payment gateway integration is disabled for this foundation build. All pricing and totals are verified on the server, and confirming your order accepts it immediately into the database.
            </p>

            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3.5 rounded-2xl border-2 border-[#D64572] bg-[#FFF0F4] cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'Online Card Checkout (Foundation Preview)'}
                  onChange={() => setPaymentMethod('Online Card Checkout (Foundation Preview)')}
                  className="accent-[#D64572]"
                />
                <CreditCard className="w-4 h-4 text-[#D64572]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[#3E2733]">
                  Online Card Checkout (Foundation Preview)
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !quote.canCheckout}
              className="w-full py-3.5 px-6 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
            >
              {submitting
                ? 'Confirming Order...'
                : `Confirm & Place Order · ${formatCurrency(quote.totalCents, settings.currency)}`}
            </button>
          </div>
        </form>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center gap-2">
            <CuteRibbonBow className="w-5 h-5" />
            <h2 className="font-display text-2xl font-medium text-[#3E2733]">
              Order Summary
            </h2>
          </div>

          <div className="divide-y-2 divide-dashed divide-[#F7E3EA]">
            {quote.items.map((item) => (
              <div key={item.id} className="py-3.5 first:pt-0 space-y-1.5">
                <div className="flex justify-between gap-3">
                  <span className="text-sm font-semibold text-[#3E2733]">
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="text-sm font-mono tabular-nums font-bold text-[#3E2733]">
                    {formatCurrency(item.lineTotalCents, settings.currency)}
                  </span>
                </div>
                <p className="text-xs text-[#7A5C6B]">{item.summaryText}</p>
                {!item.isValid && (
                  <p className="text-xs text-[#C53057]">
                    {item.validationErrors.map((e) => e.message).join(' ')}
                  </p>
                )}
              </div>
            ))}
          </div>

          {quote.requiresCustomerMaterials && (
            <div className="p-3.5 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-xs text-[#6E4409] flex items-start gap-2.5">
              <PackageCheck className="w-4 h-4 text-[#D98A1A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-semibold text-[#3E2733]">
                  Status on Acceptance: Awaiting Customer Materials
                </div>
                <p className="mt-1">
                  Requires {quote.requiredMaterials.join(', ')}. Your {quote.maxLeadTimeDays}-day production countdown starts once your materials arrive.
                </p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t-2 border-dashed border-[#F7E3EA] space-y-2 text-sm">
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
              <span>Total</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(quote.totalCents, settings.currency)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
