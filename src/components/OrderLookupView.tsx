import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { OrderRecord, StoreSettings } from '../shared/types';
import { CuteSmilingDaisy } from './CuteMotifs';
import { OrderConfirmationView } from './OrderConfirmationView';

interface OrderLookupViewProps {
  settings: StoreSettings;
  onBackHome: () => void;
}

export function OrderLookupView({ settings, onBackHome }: OrderLookupViewProps) {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundOrder, setFoundOrder] = useState<OrderRecord | null>(null);

  if (foundOrder) {
    return (
      <OrderConfirmationView
        order={foundOrder}
        settings={settings}
        onContinueShopping={onBackHome}
      />
    );
  }

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderNumber.trim())}?email=${encodeURIComponent(
          email.trim()
        )}`
      );
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || 'Order not found.');
        return;
      }
      setFoundOrder(data.order);
    } catch {
      setError('Unable to check order status right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
      <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D64572]">
            <CuteSmilingDaisy className="w-4 h-4" />
            Guest Order Lookup · No Login Needed
          </p>
          <h1 className="font-display text-3xl font-medium text-[#3E2733] mt-1">
            Check Your Order Status
          </h1>
          <p className="text-sm text-[#7A5C6B] mt-2">
            Enter your unique order number and checkout email to view production progress, material status, or contact us on WhatsApp.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-[#FFF0F4] border border-[#F4B4C6] text-xs text-[#9D2248]">
            {error}
          </div>
        )}

        <form onSubmit={handleLookup} className="space-y-4">
          <div>
            <label htmlFor="lookup-order-num" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
              Order Number
            </label>
            <input
              id="lookup-order-num"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="BYL-2026-0001-123"
              className="w-full px-4 py-2.5 text-sm font-mono border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733] focus:outline-none focus:border-[#D64572]"
            />
          </div>

          <div>
            <label htmlFor="lookup-email" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
              Checkout Email
            </label>
            <input
              id="lookup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              className="w-full px-4 py-2.5 text-sm border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733] focus:outline-none focus:border-[#D64572]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] transition-colors cursor-pointer shadow-xs"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? 'Searching...' : 'Find Order'}</span>
          </button>
        </form>
      </div>
    </main>
  );
}
