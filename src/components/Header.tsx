import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

export type ActiveRoute =
  | 'home'
  | 'shop'
  | 'customize'
  | 'cart'
  | 'lookup'
  | 'admin'
  | 'checkout'
  | 'confirmation';

interface HeaderProps {
  activeRoute: ActiveRoute;
  bagCount: number;
  salesPaused: boolean;
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
  onOpenBag: () => void;
}

export function Header({
  activeRoute,
  bagCount,
  salesPaused,
  onNavigate,
  onOpenBag,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (route: ActiveRoute, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9F0]/95 backdrop-blur-sm border-b-2 border-[#F4D8E2]">
      {salesPaused && (
        <div className="bg-[#D64572] text-white text-xs font-medium px-4 py-1.5 text-center">
          Studio sales are currently taking a short pause — custom previews remain open to play with.
        </div>
      )}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-6 lg:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLink('home');
          }}
          className="font-display text-[15px] min-[420px]:text-lg sm:text-2xl font-bold tracking-tight text-[#3E2733] hover:text-[#D64572] transition-colors whitespace-nowrap truncate min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D64572]"
        >
          Banana Yogurt Lucky Shop
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#7A5C6B]"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLink('home');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#D64572] pb-0.5 border-b-2 ${
              activeRoute === 'home' ? 'text-[#D64572] border-[#D64572]' : 'border-transparent'
            }`}
          >
            Home
          </a>
          <a
            href="#shop"
            onClick={(e) => {
              e.preventDefault();
              handleLink('shop');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#D64572] pb-0.5 border-b-2 ${
              activeRoute === 'shop' ? 'text-[#D64572] border-[#D64572]' : 'border-transparent'
            }`}
          >
            Shop
          </a>
          <a
            href="#custom-studio"
            onClick={(e) => {
              e.preventDefault();
              handleLink('customize');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#D64572] pb-0.5 border-b-2 ${
              activeRoute === 'customize' ? 'text-[#D64572] border-[#D64572]' : 'border-transparent'
            }`}
          >
            Custom Studio
          </a>
          <a
            href="#order-lookup"
            onClick={(e) => {
              e.preventDefault();
              handleLink('lookup');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#D64572] pb-0.5 border-b-2 ${
              activeRoute === 'lookup' ? 'text-[#D64572] border-[#D64572]' : 'border-transparent'
            }`}
          >
            Find Order
          </a>
          <a
            href="#admin"
            onClick={(e) => {
              e.preventDefault();
              handleLink('admin');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#D64572] pb-0.5 border-b-2 ${
              activeRoute === 'admin' ? 'text-[#D64572] border-[#D64572]' : 'border-transparent'
            }`}
          >
            Admin
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping cart, ${bagCount} items`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold bg-[#D64572] text-white rounded-full shadow-xs hover:bg-[#B9325E] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D64572]"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            <span className="tabular-nums">Cart ({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-[#3E2733] hover:bg-[#FFEBF1] rounded-xl"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t-2 border-[#F4D8E2] bg-[#FFF5F8] px-4 py-3 flex flex-col gap-1.5 text-sm">
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="text-left py-2 text-[#3E2733] font-semibold rounded-xl px-2 hover:bg-white"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLink('shop')}
            className="text-left py-2 text-[#3E2733] font-semibold rounded-xl px-2 hover:bg-white"
          >
            Shop All Categories
          </button>
          <button
            type="button"
            onClick={() => handleLink('customize')}
            className="text-left py-2 text-[#3E2733] font-semibold rounded-xl px-2 hover:bg-white"
          >
            Custom Studio
          </button>
          <button
            type="button"
            onClick={() => handleLink('cart')}
            className="text-left py-2 text-[#3E2733] font-semibold rounded-xl px-2 hover:bg-white"
          >
            Shopping Cart ({bagCount})
          </button>
          <button
            type="button"
            onClick={() => handleLink('lookup')}
            className="text-left py-2 text-[#3E2733] font-semibold rounded-xl px-2 hover:bg-white"
          >
            Find Order
          </button>
          <button
            type="button"
            onClick={() => handleLink('admin')}
            className="text-left py-2 text-[#7A5C6B] font-medium rounded-xl px-2 hover:bg-white"
          >
            Admin Dashboard
          </button>
        </div>
      )}
    </header>
  );
}
