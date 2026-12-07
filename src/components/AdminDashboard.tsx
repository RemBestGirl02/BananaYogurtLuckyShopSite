import {
  CheckCircle2,
  Lock,
  LogOut,
  PackageCheck,
  PauseCircle,
  PlayCircle,
  RefreshCw,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { formatCurrency } from '../shared/pricing';
import type {
  BeadCatalogRecord,
  OrderRecord,
  OrderStatus,
  ProductOptionRecord,
  ProductRecord,
  StoreSettings,
} from '../shared/types';

interface AdminDashboardProps {
  onStorefrontUpdated: () => Promise<void>;
}

interface AdminOverviewPayload {
  settings: StoreSettings;
  products: ProductRecord[];
  options: ProductOptionRecord[];
  beads: BeadCatalogRecord[];
  orders: OrderRecord[];
}

const ORDER_STATUSES: OrderStatus[] = [
  'Awaiting Customer Materials',
  'In Production',
  'Ready to Ship',
  'Shipped',
  'Completed',
  'Cancelled',
];

function centsToDollarsInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

function dollarsInputToCents(raw: string): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100);
}

export function AdminDashboard({ onStorefrontUpdated }: AdminDashboardProps) {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<{
    mode: 'env' | 'claimed' | 'unclaimed';
    requiresSetup: boolean;
  } | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<'orders' | 'catalog' | 'settings'>('orders');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Local editable drafts for settings
  const [whatsappDraft, setWhatsappDraft] = useState('');
  const [emailDraft, setEmailDraft] = useState('');
  const [pauseMsgDraft, setPauseMsgDraft] = useState('');
  const [shippingDraft, setShippingDraft] = useState('8.00');
  const [leadDaysDraft, setLeadDaysDraft] = useState('14');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((data: { mode: 'env' | 'claimed' | 'unclaimed'; requiresSetup: boolean }) => {
        setAuthMode(data);
      })
      .catch(() => {
        setAuthMode({ mode: 'claimed', requiresSetup: false });
      });
  }, []);

  const loadOverview = useCallback(
    async (token: string) => {
      setLoadingOverview(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          setAuthToken(null);
          return;
        }
        const data = (await res.json()) as AdminOverviewPayload;
        setOverview(data);
        setWhatsappDraft(data.settings.whatsappNumber);
        setEmailDraft(data.settings.shopEmail);
        setPauseMsgDraft(data.settings.pauseMessage);
        setShippingDraft(centsToDollarsInput(data.settings.shippingCents));
        setLeadDaysDraft(String(data.settings.standardLeadTimeDays));
      } finally {
        setLoadingOverview(false);
      }
    },
    []
  );

  useEffect(() => {
    if (authToken) {
      loadOverview(authToken);
    }
  }, [authToken, loadOverview]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = authMode?.requiresSetup ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      setAuthToken(data.token);
      setAuthMode((prev) => (prev ? { ...prev, requiresSetup: false, mode: 'claimed' } : prev));
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthLoading(false);
    }
  };

  const adminFetch = async (url: string, method: string, body?: unknown) => {
    if (!authToken) return null;
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) {
      setAuthToken(null);
      return null;
    }
    if (!res.ok) return null;
    await loadOverview(authToken);
    await onStorefrontUpdated();
    return res.json();
  };

  if (!authToken) {
    return (
      <main className="max-w-md mx-auto px-4 py-16 lg:py-24">
        <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FFF0F4] border-2 border-[#F4D5DF] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[#D64572]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
                Private Studio Console
              </p>
              <h1 className="font-display text-3xl font-medium text-[#3E2733]">
                {authMode?.requiresSetup ? 'Claim Admin Passcode' : 'Administrator Sign In'}
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#7A5C6B] leading-relaxed">
            {authMode?.requiresSetup
              ? 'Set your initial administrator passcode (minimum 6 characters) to unlock pricing, catalog controls, and order management.'
              : 'Enter your administrator passcode to manage products, configurable prices, sales status, and orders.'}
          </p>

          {authError && (
            <div className="p-3 rounded-2xl bg-[#FFF0F4] border border-[#F4B4C6] text-xs text-[#9D2248]">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                {authMode?.requiresSetup ? 'Create Passcode' : 'Administrator Passcode'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={authMode?.requiresSetup ? 6 : 1}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-4 py-2.5 text-sm border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733] focus:outline-none focus:border-[#D64572]"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 px-5 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] transition-colors cursor-pointer shadow-xs"
            >
              {authLoading
                ? 'Verifying...'
                : authMode?.requiresSetup
                ? 'Save Passcode & Enter Dashboard'
                : 'Sign In to Admin Dashboard'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!overview) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-[#7A5C6B]">
        Loading administrator workspace...
      </main>
    );
  }

  const filteredOrders =
    statusFilter === 'ALL'
      ? overview.orders
      : overview.orders.filter((o) => o.status === statusFilter);

  const awaitingMaterialsCount = overview.orders.filter(
    (o) => o.status === 'Awaiting Customer Materials'
  ).length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      {/* Top Admin Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b-2 border-[#F4D5DF]">
        <div>
          <p className="text-xs font-semibold text-[#7A5C6B]">
            Banana Yogurt Lucky Shop / Administrator Dashboard
          </p>
          <h1 className="font-display text-3xl font-medium text-[#3E2733] mt-0.5">
            Studio Operations &amp; Pricing
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {toastMsg && (
            <span className="text-xs font-semibold text-[#1F7A52] inline-flex items-center gap-1.5 mr-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {toastMsg}
            </span>
          )}

          <button
            type="button"
            onClick={async () => {
              const nextPaused = !overview.settings.salesPaused;
              await adminFetch('/api/admin/settings', 'PATCH', {
                salesPaused: nextPaused,
              });
              showToast(nextPaused ? 'Store sales paused' : 'Store sales resumed');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full border-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              overview.settings.salesPaused
                ? 'bg-[#FFF4D4] border-[#F2D399] text-[#6E4409] hover:bg-[#FCE8B2]'
                : 'bg-white border-[#F3D9E2] text-[#3E2733] hover:bg-[#FFF0F4]'
            }`}
          >
            {overview.settings.salesPaused ? (
              <>
                <PlayCircle className="w-4 h-4 text-[#D98A1A]" aria-hidden="true" />
                <span>Sales Paused — Resume Sales</span>
              </>
            ) : (
              <>
                <PauseCircle className="w-4 h-4 text-[#7A5C6B]" aria-hidden="true" />
                <span>Pause Store Sales</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => loadOverview(authToken)}
            aria-label="Refresh dashboard data"
            className="p-2 border-2 border-[#F3D9E2] bg-white rounded-full text-[#7A5C6B] hover:text-[#3E2733] hover:bg-[#FFF0F4] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingOverview ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setAuthToken(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#7A5C6B] hover:text-[#3E2733] bg-white border-2 border-[#F3D9E2] rounded-full cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border-2 border-[#F3D9E2] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#7A5C6B]">Total Orders</div>
          <div className="text-2xl font-mono tabular-nums font-bold text-[#3E2733] mt-1">
            {overview.orders.length}
          </div>
        </div>
        <div className="bg-[#FFF4D4]/60 border-2 border-[#F2D399] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#7A5C6B]">Awaiting Materials</div>
          <div className="text-2xl font-mono tabular-nums font-bold text-[#B86E10] mt-1">
            {awaitingMaterialsCount}
          </div>
        </div>
        <div className="bg-[#EFFAF5]/70 border-2 border-[#BFE6D4] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#7A5C6B]">Active Products</div>
          <div className="text-2xl font-mono tabular-nums font-bold text-[#3E2733] mt-1">
            {overview.products.filter((p) => p.enabled).length} / {overview.products.length}
          </div>
        </div>
        <div className="bg-[#FFF0F4]/80 border-2 border-[#F4D5DF] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#7A5C6B]">Storefront Status</div>
          <div className="text-lg font-semibold text-[#3E2733] mt-1">
            {overview.settings.salesPaused ? 'Sales Paused' : 'Open for Orders'}
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex flex-wrap gap-1.5 p-1.5 bg-[#FFF0F4] rounded-full border-2 border-[#F4D5DF] w-fit"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'orders'}
          onClick={() => setTab('orders')}
          className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
            tab === 'orders' ? 'bg-[#D64572] text-white shadow-xs' : 'text-[#7A5C6B] hover:text-[#3E2733]'
          }`}
        >
          Orders &amp; Materials ({overview.orders.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'catalog'}
          onClick={() => setTab('catalog')}
          className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
            tab === 'catalog' ? 'bg-[#D64572] text-white shadow-xs' : 'text-[#7A5C6B] hover:text-[#3E2733]'
          }`}
        >
          Catalog, Options &amp; Placeholder Pricing
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'settings'}
          onClick={() => setTab('settings')}
          className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
            tab === 'settings' ? 'bg-[#D64572] text-white shadow-xs' : 'text-[#7A5C6B] hover:text-[#3E2733]'
          }`}
        >
          Store Settings
        </button>
      </div>

      {/* TAB 1: ORDERS & MATERIALS */}
      {tab === 'orders' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['ALL', ...ORDER_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border-2 cursor-pointer transition-colors ${
                    statusFilter === st
                      ? 'bg-[#D64572] text-white border-[#D64572]'
                      : 'bg-white text-[#7A5C6B] border-[#F3D9E2] hover:text-[#3E2733] hover:border-[#E58AA6]'
                  }`}
                >
                  {st === 'ALL' ? 'All Orders' : st}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-12 text-center space-y-2">
              <p className="font-display text-2xl text-[#3E2733]">No orders match this view</p>
              <p className="text-sm text-[#7A5C6B]">
                Accepted guest orders appear here automatically with their custom configuration and material requirements.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-5 space-y-4 shadow-xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b-2 border-dashed border-[#F7E3EA]">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#3E2733]">
                          {order.orderNumber}
                        </span>
                        <span className="text-xs text-[#7A5C6B]">
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            order.status === 'Awaiting Customer Materials'
                              ? 'text-[#B86E10]'
                              : order.status === 'Cancelled'
                              ? 'text-[#C53057]'
                              : 'text-[#1F7A52]'
                          }`}
                        >
                          · {order.status}
                        </span>
                      </div>
                      <div className="text-sm text-[#7A5C6B] mt-1">
                        {order.customerName} · {order.customerEmail} · {order.customerPhone}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono tabular-nums text-base font-bold text-[#3E2733]">
                        {formatCurrency(order.totalCents, overview.settings.currency)}
                      </span>

                      {order.status === 'Awaiting Customer Materials' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminFetch(
                              `/api/admin/orders/${encodeURIComponent(
                                order.orderNumber
                              )}/materials-received`,
                              'POST'
                            );
                            showToast(`Materials received for ${order.orderNumber} — countdown started`);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-[#D98A1A] text-white hover:bg-[#B86E10] cursor-pointer"
                        >
                          <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Mark Materials Received &amp; Start Countdown</span>
                        </button>
                      )}

                      <select
                        aria-label={`Change status for order ${order.orderNumber}`}
                        value={order.status}
                        onChange={async (e) => {
                          const nextStatus = e.target.value as OrderStatus;
                          await adminFetch(
                            `/api/admin/orders/${encodeURIComponent(order.orderNumber)}/status`,
                            'PATCH',
                            { status: nextStatus }
                          );
                          showToast(`Updated ${order.orderNumber} to ${nextStatus}`);
                        }}
                        className="px-3.5 py-2 text-xs font-medium border-2 border-[#F4D5DF] rounded-full bg-[#FFF9F0] text-[#3E2733]"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-2">
                      <div className="font-semibold text-[#7A5C6B] uppercase tracking-wider">
                        Ordered Custom Items
                      </div>
                      {order.items.map((item) => (
                        <div key={item.id} className="p-3 rounded-2xl bg-[#FFF9F0] border border-[#F4D5DF]">
                          <div className="font-semibold text-[#3E2733]">
                            {item.productName} × {item.quantity} ({item.leadTimeDays}d)
                          </div>
                          <div className="text-[#7A5C6B] mt-0.5">{item.summaryText}</div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 text-[#7A5C6B]">
                      <div className="font-semibold uppercase tracking-wider">
                        Shipping &amp; Timeline
                      </div>
                      <p>Address: {order.shippingAddress}</p>
                      {order.notes && <p>Notes: {order.notes}</p>}
                      {order.requiresCustomerMaterials && (
                        <p className="text-[#B86E10] font-semibold">
                          Required Materials: {order.requiredMaterials.join(', ')}
                          {order.materialsReceivedAt
                            ? ` (Received ${new Date(order.materialsReceivedAt).toLocaleDateString()})`
                            : ' (Not yet received — countdown paused)'}
                        </p>
                      )}
                      {order.estimatedCompletionAt && (
                        <p className="text-[#3E2733] font-medium">
                          Production Started: {new Date(order.productionStartedAt!).toLocaleDateString()} · Est. Completion: {new Date(order.estimatedCompletionAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: CATALOG, OPTIONS & PRICING */}
      {tab === 'catalog' && (
        <section className="space-y-8">
          <div className="p-4 rounded-2xl bg-[#FFF4D4] border-2 border-[#F2D399] text-xs text-[#6E4409]">
            All prices below are stored in the database as configurable placeholder values until you enter your final shop pricing. Toggling a product or option off prevents new selections while preserving any items already in a customer&apos;s bag.
          </div>

          {overview.products.map((product) => {
            const productOpts = overview.options.filter((o) => o.productSlug === product.slug);
            return (
              <div
                key={product.slug}
                className="bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 space-y-5 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-dashed border-[#F7E3EA]">
                  <div>
                    <h2 className="font-display text-2xl font-medium text-[#3E2733]">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#7A5C6B] mt-0.5">
                      {product.subtitle} {product.isPlaceholderPrice ? '· Placeholder pricing active' : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#7A5C6B]">
                      <span>Base Price ($)</span>
                      <input
                        type="number"
                        step="0.50"
                        min="0"
                        aria-label={`Base price for ${product.name}`}
                        defaultValue={centsToDollarsInput(product.basePriceCents)}
                        onBlur={async (e) => {
                          const nextCents = dollarsInputToCents(e.target.value);
                          if (nextCents !== product.basePriceCents) {
                            await adminFetch(`/api/admin/products/${product.slug}`, 'PATCH', {
                              basePriceCents: nextCents,
                              isPlaceholderPrice: false,
                            });
                            showToast(`Updated ${product.name} base price`);
                          }
                        }}
                        className="w-24 px-2.5 py-1.5 font-mono tabular-nums text-xs border-2 border-[#F4D5DF] rounded-xl bg-[#FFF9F0] text-[#3E2733]"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={async () => {
                        await adminFetch(`/api/admin/products/${product.slug}`, 'PATCH', {
                          enabled: !product.enabled,
                        });
                        showToast(
                          `${product.name} ${product.enabled ? 'disabled' : 'enabled'}`
                        );
                      }}
                      className={`px-4 py-1.5 text-xs font-semibold rounded-full border-2 cursor-pointer ${
                        product.enabled
                          ? 'bg-[#EFFAF5] border-[#BFE6D4] text-[#1F7A52]'
                          : 'bg-[#FFF0F4] border-[#F4B4C6] text-[#9D2248]'
                      }`}
                    >
                      {product.enabled ? 'Enabled (Click to Disable)' : 'Disabled (Click to Enable)'}
                    </button>
                  </div>
                </div>

                {product.slug === 'phone_beads' ? (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#7A5C6B]">
                      Individual Phone Beads (Sizes, Types &amp; Prices)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="border-b-2 border-[#F4D5DF] text-[#7A5C6B]">
                            <th className="py-2 pr-3 font-semibold">Bead</th>
                            <th className="py-2 pr-3 font-semibold">Type &amp; Size</th>
                            <th className="py-2 pr-3 font-semibold">Materials</th>
                            <th className="py-2 pr-3 font-semibold">Price ($)</th>
                            <th className="py-2 text-right font-semibold">Availability</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F7E3EA]">
                          {overview.beads.map((bead) => (
                            <tr key={bead.id}>
                              <td className="py-2.5 pr-3 font-semibold text-[#3E2733]">
                                <span className="inline-flex items-center gap-2">
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-[#3E2733]/20"
                                    style={{ backgroundColor: bead.colorHex }}
                                  />
                                  {bead.name}
                                </span>
                              </td>
                              <td className="py-2.5 pr-3 text-[#7A5C6B]">
                                {bead.beadType} · {bead.sizeMm}mm
                              </td>
                              <td className="py-2.5 pr-3 text-[#7A5C6B]">
                                {bead.requiresMaterial || 'Standard'}
                              </td>
                              <td className="py-2.5 pr-3">
                                <input
                                  type="number"
                                  step="0.50"
                                  min="0"
                                  aria-label={`Price for ${bead.name}`}
                                  defaultValue={centsToDollarsInput(bead.priceCents)}
                                  onBlur={async (e) => {
                                    const nextCents = dollarsInputToCents(e.target.value);
                                    if (nextCents !== bead.priceCents) {
                                      await adminFetch(`/api/admin/beads/${bead.id}`, 'PATCH', {
                                        priceCents: nextCents,
                                        isPlaceholderPrice: false,
                                      });
                                      showToast(`Updated ${bead.name} price`);
                                    }
                                  }}
                                  className="w-20 px-2 py-1 font-mono tabular-nums border-2 border-[#F4D5DF] rounded-xl bg-[#FFF9F0] text-[#3E2733]"
                                />
                              </td>
                              <td className="py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminFetch(`/api/admin/beads/${bead.id}`, 'PATCH', {
                                      enabled: !bead.enabled,
                                    });
                                    showToast(
                                      `${bead.name} ${bead.enabled ? 'disabled' : 'enabled'}`
                                    );
                                  }}
                                  className={`px-3 py-1 rounded-full border-2 font-semibold cursor-pointer ${
                                    bead.enabled
                                      ? 'border-[#BFE6D4] text-[#1F7A52] bg-[#EFFAF5]'
                                      : 'border-[#F4B4C6] text-[#9D2248] bg-[#FFF0F4]'
                                  }`}
                                >
                                  {bead.enabled ? 'Enabled' : 'Disabled'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b-2 border-[#F4D5DF] text-[#7A5C6B]">
                          <th className="py-2 pr-3 font-semibold">Option Group</th>
                          <th className="py-2 pr-3 font-semibold">Choice Label</th>
                          <th className="py-2 pr-3 font-semibold">Lead / Material</th>
                          <th className="py-2 pr-3 font-semibold">Add-on ($)</th>
                          <th className="py-2 text-right font-semibold">Availability</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F7E3EA]">
                        {productOpts.map((opt) => (
                          <tr key={opt.id}>
                            <td className="py-2 pr-3 text-[#7A5C6B]">{opt.groupLabel}</td>
                            <td className="py-2 pr-3 font-semibold text-[#3E2733]">{opt.label}</td>
                            <td className="py-2 pr-3 text-[#7A5C6B]">
                              {[
                                opt.leadTimeDays ? `${opt.leadTimeDays}d` : null,
                                opt.requiresMaterial ? `Requires ${opt.requiresMaterial}` : null,
                              ]
                                .filter(Boolean)
                                .join(' · ') || 'Standard'}
                            </td>
                            <td className="py-2 pr-3">
                              <input
                                type="number"
                                step="0.50"
                                min="0"
                                aria-label={`Add-on price for ${opt.label}`}
                                defaultValue={centsToDollarsInput(opt.priceDeltaCents)}
                                onBlur={async (e) => {
                                  const nextCents = dollarsInputToCents(e.target.value);
                                  if (nextCents !== opt.priceDeltaCents) {
                                    await adminFetch(`/api/admin/options/${opt.id}`, 'PATCH', {
                                      priceDeltaCents: nextCents,
                                      isPlaceholderPrice: false,
                                    });
                                    showToast(`Updated ${opt.label} price`);
                                  }
                                }}
                                className="w-20 px-2 py-1 font-mono tabular-nums border-2 border-[#F4D5DF] rounded-xl bg-[#FFF9F0] text-[#3E2733]"
                              />
                            </td>
                            <td className="py-2 text-right">
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminFetch(`/api/admin/options/${opt.id}`, 'PATCH', {
                                    enabled: !opt.enabled,
                                  });
                                  showToast(
                                    `${opt.label} ${opt.enabled ? 'disabled' : 'enabled'}`
                                  );
                                }}
                                className={`px-3 py-1 rounded-full border-2 font-semibold cursor-pointer ${
                                  opt.enabled
                                    ? 'border-[#BFE6D4] text-[#1F7A52] bg-[#EFFAF5]'
                                    : 'border-[#F4B4C6] text-[#9D2248] bg-[#FFF0F4]'
                                }`}
                              >
                                {opt.enabled ? 'Enabled' : 'Disabled'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 3: STORE SETTINGS */}
      {tab === 'settings' && (
        <section className="max-w-2xl bg-white border-2 border-[#F3D9E2] rounded-3xl p-6 space-y-5 shadow-xs">
          <h2 className="font-display text-2xl font-medium text-[#3E2733]">
            Shop Configuration
          </h2>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminFetch('/api/admin/settings', 'PATCH', {
                whatsappNumber: whatsappDraft,
                shopEmail: emailDraft,
                pauseMessage: pauseMsgDraft,
                shippingCents: dollarsInputToCents(shippingDraft),
                standardLeadTimeDays: Number(leadDaysDraft) || 14,
              });
              showToast('Store settings saved');
            }}
            className="space-y-4 text-sm"
          >
            <div>
              <label htmlFor="admin-wa" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                WhatsApp Support Number (Digits with country code)
              </label>
              <input
                id="admin-wa"
                type="text"
                value={whatsappDraft}
                onChange={(e) => setWhatsappDraft(e.target.value)}
                className="w-full px-4 py-2.5 font-mono border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733]"
              />
            </div>

            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                Studio Contact Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="admin-shipping" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                  Flat Shipping Fee ($)
                </label>
                <input
                  id="admin-shipping"
                  type="number"
                  step="0.50"
                  min="0"
                  value={shippingDraft}
                  onChange={(e) => setShippingDraft(e.target.value)}
                  className="w-full px-4 py-2.5 font-mono tabular-nums border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733]"
                />
              </div>

              <div>
                <label htmlFor="admin-lead" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                  Standard Lead Time (Days)
                </label>
                <input
                  id="admin-lead"
                  type="number"
                  min="1"
                  max="90"
                  value={leadDaysDraft}
                  onChange={(e) => setLeadDaysDraft(e.target.value)}
                  className="w-full px-4 py-2.5 font-mono tabular-nums border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-pause-msg" className="block text-xs font-semibold text-[#7A5C6B] mb-1.5">
                Notice Displayed When Sales Are Paused
              </label>
              <textarea
                id="admin-pause-msg"
                rows={2}
                value={pauseMsgDraft}
                onChange={(e) => setPauseMsgDraft(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-[#F4D5DF] rounded-2xl bg-[#FFF9F0] text-[#3E2733]"
              />
            </div>

            <button
              type="submit"
              className="px-7 py-2.5 text-sm font-semibold rounded-full bg-[#D64572] text-white hover:bg-[#B9325E] cursor-pointer shadow-xs"
            >
              Save Store Settings
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
