import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { BagDrawer } from './components/BagDrawer';
import { CartPageView } from './components/CartPageView';
import { CheckoutView } from './components/CheckoutView';
import { Header, type ActiveRoute } from './components/Header';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { OrderLookupView } from './components/OrderLookupView';
import { ProductConfigurator } from './components/ProductConfigurator';
import { ProductListingView } from './components/ProductListingView';
import { StorefrontHome } from './components/StorefrontHome';
import { STORE_CATEGORIES, type StoreCategorySlug } from './data/catalogData';
import { createDefaultConfig } from './data/defaultConfigs';
import { calculateOrderQuote } from './shared/pricing';
import type {
  CartItemInput,
  OrderQuoteResult,
  OrderRecord,
  ProductConfiguration,
  ProductSlug,
  StorefrontCatalogPayload,
} from './shared/types';

const BAG_STORAGE_KEY = 'byl_guest_bag_v1';

const VALID_PRODUCT_SLUGS: ProductSlug[] = [
  'perfume',
  'pet_choker',
  'phone_beads',
  'necklace',
  'bracelet',
  'ring',
];

function loadInitialBag(): CartItemInput[] {
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItemInput[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [catalog, setCatalog] = useState<StorefrontCatalogPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [route, setRoute] = useState<ActiveRoute>('home');
  const [activeCategory, setActiveCategory] = useState<StoreCategorySlug>('all');
  const [activeSlug, setActiveSlug] = useState<ProductSlug>('perfume');
  const [configsBySlug, setConfigsBySlug] = useState<Record<
    ProductSlug,
    ProductConfiguration
  > | null>(null);

  const [bagItems, setBagItems] = useState<CartItemInput[]>(loadInitialBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [editingBagItemId, setEditingBagItemId] = useState<string | null>(null);
  const [serverBagQuote, setServerBagQuote] = useState<OrderQuoteResult | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const fetchCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) throw new Error('Failed to load storefront catalog.');
      const data = (await res.json()) as StorefrontCatalogPayload;
      setCatalog(data);
      setLoadError(null);

      setConfigsBySlug((prev) => {
        if (prev) return prev;
        return {
          perfume: createDefaultConfig('perfume', data.options, data.beads),
          pet_choker: createDefaultConfig('pet_choker', data.options, data.beads),
          phone_beads: createDefaultConfig('phone_beads', data.options, data.beads),
          necklace: createDefaultConfig('necklace', data.options, data.beads),
          bracelet: createDefaultConfig('bracelet', data.options, data.beads),
          ring: createDefaultConfig('ring', data.options, data.beads),
        };
      });
    } catch {
      setLoadError('Unable to reach the Banana Yogurt Lucky Shop server.');
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Support clean deep-link hash routes (#shop, #shop/fragrance, #product/perfume, #cart, #checkout, #lookup, #admin)
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) return;
      if (hash === 'shop') {
        setRoute('shop');
        setActiveCategory('all');
        return;
      }
      if (hash.startsWith('shop/')) {
        const cat = hash.slice(5) as StoreCategorySlug;
        if (STORE_CATEGORIES.some((c) => c.slug === cat)) {
          setActiveCategory(cat);
          setRoute('shop');
        }
        return;
      }
      if (hash.startsWith('product/')) {
        const slug = hash.slice(8) as ProductSlug;
        if (VALID_PRODUCT_SLUGS.includes(slug)) {
          setActiveSlug(slug);
          setRoute('customize');
        }
        return;
      }
      if (hash === 'cart') {
        setRoute('cart');
      } else if (hash === 'checkout') {
        setRoute('checkout');
      } else if (hash === 'lookup') {
        setRoute('lookup');
      } else if (hash === 'admin') {
        setRoute('admin');
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage errors
    }
  }, [bagItems]);

  // Server-side authoritative bag quote calculation
  useEffect(() => {
    if (!catalog) return;
    let cancelled = false;
    async function refreshQuote() {
      try {
        const res = await fetch('/api/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: bagItems }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { quote?: OrderQuoteResult };
        if (!cancelled && data.quote) {
          setServerBagQuote(data.quote);
        }
      } catch {
        // Fallback quote handles offline glitch gracefully
      }
    }
    refreshQuote();
    return () => {
      cancelled = true;
    };
  }, [bagItems, catalog]);

  const fallbackBagQuote = useMemo(() => {
    if (!catalog) return null;
    return calculateOrderQuote({
      items: bagItems,
      settings: catalog.settings,
      products: catalog.products,
      options: catalog.options,
      beads: catalog.beads,
    });
  }, [bagItems, catalog]);

  const activeBagQuote = serverBagQuote || fallbackBagQuote;

  const handleNavigate = (nextRoute: ActiveRoute, sectionId?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'customize') {
      setEditingBagItemId(null);
    }
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (category: StoreCategorySlug) => {
    setActiveCategory(category);
    setRoute('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (slug: ProductSlug) => {
    setActiveSlug(slug);
    setEditingBagItemId(null);
    setRoute('customize');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeConfig = (slug: ProductSlug, nextConfig: ProductConfiguration) => {
    setConfigsBySlug((prev) => (prev ? { ...prev, [slug]: nextConfig } : prev));
  };

  const handleAddToBag = (newItem: CartItemInput) => {
    setBagItems((prev) => {
      if (editingBagItemId) {
        return prev.map((existing) =>
          existing.id === editingBagItemId ? newItem : existing
        );
      }
      return [...prev, newItem];
    });
    setEditingBagItemId(null);
    setBagOpen(true);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setBagItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, Math.min(25, item.quantity + delta)) }
          : item
      )
    );
  };

  const handleRemoveItem = (id: string) => {
    setBagItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleEditBagItem = (item: CartItemInput) => {
    setActiveSlug(item.productSlug);
    setEditingBagItemId(item.id);
    setConfigsBySlug((prev) =>
      prev ? { ...prev, [item.productSlug]: item.config } : prev
    );
    setBagOpen(false);
    setRoute('customize');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-[#FFF9F0]">
        <div className="max-w-md bg-white border-2 border-[#F4D5DF] rounded-3xl p-6 text-center space-y-4 shadow-xs">
          <h1 className="font-display text-2xl font-semibold text-[#3E2733]">Studio Unavailable</h1>
          <p className="text-sm text-[#7A5C6B]">{loadError}</p>
          <button
            type="button"
            onClick={fetchCatalog}
            className="px-5 py-2.5 text-xs font-bold bg-[#D64572] text-white rounded-full hover:bg-[#B9325E] cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!catalog || !configsBySlug || !activeBagQuote) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm font-semibold text-[#7A5C6B] bg-[#FFF9F0]">
        Loading Banana Yogurt Lucky Shop...
      </div>
    );
  }

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F0] text-[#3E2733]">
      <Header
        activeRoute={route}
        bagCount={totalBagCount}
        salesPaused={catalog.settings.salesPaused}
        onNavigate={handleNavigate}
        onOpenBag={() => setBagOpen(true)}
      />

      <div className="flex-1">
        {route === 'home' && (
          <StorefrontHome
            products={catalog.products}
            settings={catalog.settings}
            onSelectProduct={handleSelectProduct}
            onSelectCategory={handleSelectCategory}
            onExploreStudio={() => handleNavigate('customize')}
          />
        )}

        {route === 'shop' && (
          <ProductListingView
            activeCategory={activeCategory}
            products={catalog.products}
            settings={catalog.settings}
            onSelectCategory={setActiveCategory}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {route === 'customize' && (
          <ProductConfigurator
            products={catalog.products}
            options={catalog.options}
            beads={catalog.beads}
            settings={catalog.settings}
            activeSlug={activeSlug}
            configsBySlug={configsBySlug}
            editingBagItemId={editingBagItemId}
            onSelectSlug={(slug) => {
              setEditingBagItemId(null);
              setActiveSlug(slug);
            }}
            onChangeConfig={handleChangeConfig}
            onAddToBag={handleAddToBag}
            onBackToCollection={() => handleNavigate('shop')}
          />
        )}

        {route === 'cart' && (
          <CartPageView
            items={bagItems}
            quote={activeBagQuote}
            settings={catalog.settings}
            onContinueShopping={() => handleNavigate('shop')}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onEditItem={handleEditBagItem}
            onProceedToCheckout={() => {
              setRoute('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {route === 'checkout' && (
          <CheckoutView
            items={bagItems}
            quote={activeBagQuote}
            settings={catalog.settings}
            onBackToBag={() => handleNavigate('cart')}
            onOrderSuccess={(order) => {
              setConfirmedOrder(order);
              setBagItems([]);
              setBagOpen(false);
              setRoute('confirmation');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRefreshStorefront={fetchCatalog}
          />
        )}

        {route === 'confirmation' && confirmedOrder && (
          <OrderConfirmationView
            order={confirmedOrder}
            settings={catalog.settings}
            onContinueShopping={() => handleNavigate('home')}
          />
        )}

        {route === 'lookup' && (
          <OrderLookupView
            settings={catalog.settings}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {route === 'admin' && (
          <AdminDashboard onStorefrontUpdated={fetchCatalog} />
        )}
      </div>

      {/* Cozy Pastel Boutique Footer */}
      <footer className="border-t-2 border-[#F4D8E2] bg-[#FFF4D4]/45 py-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#7A5C6B]">
          <div className="space-y-1">
            <div className="font-display text-lg font-semibold text-[#3E2733]">
              Banana Yogurt Lucky Shop
            </div>
            <p>
              Handmade bespoke keepsakes, fragrances &amp; jewellery · Guest checkout only · {catalog.settings.shopEmail}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-semibold">
            <button
              type="button"
              onClick={() => handleNavigate('shop')}
              className="hover:text-[#D64572] cursor-pointer"
            >
              Shop Categories
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('cart')}
              className="hover:text-[#D64572] cursor-pointer"
            >
              Shopping Cart
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('lookup')}
              className="hover:text-[#D64572] cursor-pointer"
            >
              Find Order
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="hover:text-[#D64572] cursor-pointer"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        quote={activeBagQuote}
        settings={catalog.settings}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onEditItem={handleEditBagItem}
        onViewCartPage={() => {
          setBagOpen(false);
          handleNavigate('cart');
        }}
        onProceedToCheckout={() => {
          setBagOpen(false);
          setRoute('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
