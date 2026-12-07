import { CheckCircle2, Clock, Mail, MessageCircle, PackageCheck } from 'lucide-react';
import { formatCurrency } from '../shared/pricing';
import type { OrderRecord, StoreSettings } from '../shared/types';
import { CuteRibbonBow, CuteSmilingDaisy } from './CuteMotifs';

interface OrderConfirmationViewProps {
  order: OrderRecord;
  settings: StoreSettings;
  onContinueShopping: () => void;
}

export function OrderConfirmationView({
  order,
  settings,
  onContinueShopping,
}: OrderConfirmationViewProps) {
  const whatsappClean = settings.whatsappNumber.replace(/[^0-9]/g, '');
  const whatsappMessage = encodeURIComponent(
    `Hello Banana Yogurt Lucky Shop! I have a question about my custom order ${order.orderNumber}.`
  );
  const whatsappUrl = `https://wa.me/${whatsappClean}?text=${whatsappMessage}`;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      {/* Top Confirmation Header */}
      <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-[#EFFAF5] border-2 border-[#BFE6D4] flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-5 h-5 text-[#1F7A52]" aria-hidden="true" />
            </div>
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D64572]">
                <CuteSmilingDaisy className="w-3.5 h-3.5" />
                Order Accepted · Confirmation Sent to {order.customerEmail}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#3E2733] mt-1">
                Thank you, {order.customerName}!
              </h1>
            </div>
          </div>

          <div className="text-left sm:text-right bg-[#FFF0F4] border-2 border-[#F4D5DF] rounded-2xl px-4 py-2.5">
            <div className="text-xs font-medium text-[#7A5C6B]">Unique Order Number</div>
            <div
              data-testid="confirmed-order-number"
              className="font-mono text-lg font-bold text-[#3E2733] tabular-nums"
            >
              {order.orderNumber}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t-2 border-dashed border-[#F7E3EA] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-xs font-medium text-[#7A5C6B]">Current Status</div>
            <div
              data-testid="confirmed-order-status"
              className="font-semibold text-[#3E2733] mt-0.5"
            >
              {order.status}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#7A5C6B]">Production Countdown</div>
            <div className="font-semibold text-[#3E2733] mt-0.5">
              {order.status === 'Awaiting Customer Materials'
                ? `Paused until materials arrive (${order.leadTimeDays}-day craft)`
                : order.estimatedCompletionAt
                ? `Est. ready ${new Date(order.estimatedCompletionAt).toLocaleDateString()}`
                : `${order.leadTimeDays}-day craft`}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#7A5C6B]">Total Paid</div>
            <div className="font-mono tabular-nums font-bold text-[#3E2733] mt-0.5">
              {formatCurrency(order.totalCents, settings.currency)}
            </div>
          </div>
        </div>
      </div>

      {/* Customer-Supplied Materials Instructions or Received Confirmation */}
      {order.requiresCustomerMaterials && order.status === 'Awaiting Customer Materials' && (
        <div className="bg-[#FFF4D4] border-2 border-[#F2D399] rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="w-5 h-5 text-[#D98A1A]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-medium text-[#3E2733]">
              Action Required: Send Your Keepsake Materials
            </h2>
          </div>
          <p className="text-sm text-[#3E2733] leading-relaxed">
            Your order includes keepsake preservation for{' '}
            <span className="font-semibold">{order.requiredMaterials.join(', ')}</span>. Your{' '}
            <span className="font-semibold">{order.leadTimeDays}-day production countdown</span>{' '}
            will remain paused until your parcel arrives at our studio.
          </p>
          <ol className="list-decimal list-inside text-sm text-[#6E4409] space-y-1.5 pt-1">
            <li>Place a small pinch of fur, ashes, or confetti into a sealed zip pouch.</li>
            <li>
              Clearly label the pouch with your Order Number:{' '}
              <span className="font-mono font-bold text-[#3E2733]">{order.orderNumber}</span>.
            </li>
            <li>Message us via WhatsApp below for our studio mailing address or local drop-off timing.</li>
          </ol>
        </div>
      )}

      {order.requiresCustomerMaterials && order.status !== 'Awaiting Customer Materials' && (
        <div className="bg-[#EFFAF5] border-2 border-[#BFE6D4] rounded-3xl p-5 flex items-start gap-3">
          <PackageCheck className="w-5 h-5 text-[#1F7A52] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#3E2733]">
            <span className="font-semibold">
              Keepsake Materials Received ({order.requiredMaterials.join(', ')})
            </span>
            <p className="text-xs text-[#7A5C6B] mt-0.5">
              {order.materialsReceivedAt
                ? `Arrived on ${new Date(order.materialsReceivedAt).toLocaleDateString()}. `
                : ''}
              Your {order.leadTimeDays}-day production countdown is active.
            </p>
          </div>
        </div>
      )}

      {/* WhatsApp Direct Contact */}
      <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-medium text-[#3E2733]">
            Questions or Material Drop-off?
          </h2>
          <p className="text-sm text-[#7A5C6B]">
            Message Banana Yogurt Lucky Shop on WhatsApp with order number{' '}
            <span className="font-mono font-semibold text-[#3E2733]">{order.orderNumber}</span> pre-filled.
          </p>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1F7A52] text-white text-sm font-semibold hover:bg-[#176141] transition-colors whitespace-nowrap shrink-0 shadow-xs"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>Contact on WhatsApp</span>
        </a>
      </div>

      {/* Itemized Receipt */}
      <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2">
          <CuteRibbonBow className="w-5 h-5" />
          <h2 className="font-display text-2xl font-medium text-[#3E2733]">
            Custom Pieces Ordered
          </h2>
        </div>
        <div className="divide-y-2 divide-dashed divide-[#F7E3EA]">
          {order.items.map((item) => (
            <div key={item.id} className="py-3.5 first:pt-0 space-y-1">
              <div className="flex justify-between gap-4">
                <span className="text-sm font-semibold text-[#3E2733]">
                  {item.productName} × {item.quantity}
                </span>
                <span className="text-sm font-mono tabular-nums font-bold text-[#3E2733]">
                  {formatCurrency(item.lineTotalCents, settings.currency)}
                </span>
              </div>
              <p className="text-xs text-[#7A5C6B]">{item.summaryText}</p>
              <div className="text-xs text-[#7A5C6B] flex items-center gap-2 pt-0.5">
                <Clock className="w-3.5 h-3.5 text-[#D98A1A]" aria-hidden="true" />
                <span>{item.leadTimeDays}-day craft window</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Email Confirmation Preview */}
      <div className="bg-[#FFF0F4] border-2 border-[#F4D5DF] rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
          <Mail className="w-4 h-4 text-[#D64572]" aria-hidden="true" />
          <span>Email Confirmation Record</span>
        </div>
        <pre className="text-xs font-mono whitespace-pre-wrap text-[#3E2733] leading-relaxed bg-white border-2 border-[#F4D5DF] rounded-2xl p-4 overflow-x-auto">
          {order.emailConfirmationBody}
        </pre>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onContinueShopping}
          className="px-7 py-3 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] transition-colors cursor-pointer shadow-xs"
        >
          Return to Storefront
        </button>
      </div>
    </main>
  );
}
