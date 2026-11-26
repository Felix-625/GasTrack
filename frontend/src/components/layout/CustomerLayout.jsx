/**
 * CustomerLayout — mobile-first shell for shoppers.
 * Sticky brand header with a live cart badge + bottom tab bar
 * (Shop, My Orders, Account). On desktop the tab bar becomes a floating pill.
 */

import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ReceiptText, ShoppingCart, Store, UserRound } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { useAuth } from '@/features/auth/AuthContext';
import cartApi from '@/api/cart';

const CUSTOMER_TABS = [
  { to: '/shop', label: 'Shop', icon: Store },
  { to: '/orders', label: 'My Orders', icon: ReceiptText },
  { to: '/account', label: 'Account', icon: UserRound },
];

export function CustomerLayout() {
  const { user, role } = useAuth();

  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
    enabled: role === 'customer',
    staleTime: 30_000,
  });

  const itemCount = cart?.item_count || 0;

  return (
    <div className="min-h-screen bg-bone">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-[6px] focus:bg-onyx focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-bone focus:outline-none focus:ring-2 focus:ring-honey"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-onyx/10 bg-bone/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo to="/shop" size="sm" subtitle="ORDER LPG ONLINE" />

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-onyx-500 sm:block">
              Hi,{' '}
              <span className="font-semibold text-onyx">
                {user?.full_name?.split(' ')[0] || 'Customer'}
              </span>
            </span>

            <Link
              to="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-onyx/15 bg-white text-onyx transition-colors hover:border-onyx/30 hover:bg-bone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2"
              aria-label={
                itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart, empty'
              }
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              {itemCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-bone bg-honey px-1 text-[10px] font-bold leading-none text-onyx">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:pt-8"
      >
        <Outlet />
      </main>

      <nav
        aria-label="Customer navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-onyx/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:bottom-4 md:left-1/2 md:w-auto md:-translate-x-1/2 md:rounded-full md:border md:px-2 md:py-2 md:shadow-card"
      >
        <div className="mx-auto flex w-full max-w-lg items-stretch justify-around px-2 md:gap-1 md:px-0">
          {CUSTOMER_TABS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className="min-w-0 flex-1 rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-honey md:flex-none"
            >
              {({ isActive }) => (
                <span
                  className={`flex flex-col items-center gap-1 rounded-[6px] px-3 py-2 text-[11px] font-semibold transition-colors md:flex-row md:gap-2 md:px-5 ${
                    isActive
                      ? 'text-onyx'
                      : 'text-onyx-400 hover:text-onyx'
                  }`}
                >
                  <span
                    className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors md:h-6 md:w-6 ${
                      isActive ? 'bg-honey/40' : 'bg-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="truncate">{label}</span>
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default CustomerLayout;

