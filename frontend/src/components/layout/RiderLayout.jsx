/**
 * RiderLayout — mobile-first shell for delivery riders.
 * Dark header with the rider identity, one bottom tab for Deliveries.
 */

import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogOut, Truck } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { useAuth } from '@/features/auth/AuthContext';
import { getInitials } from '@/features/auth/authStorage';

export function RiderLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('You have been signed out.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-bone">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-[6px] focus:bg-onyx focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-bone focus:outline-none focus:ring-2 focus:ring-honey"
      >
        Skip to content
      </a>

      <header className="bg-onyx text-bone">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo to="/rider/deliveries" variant="light" size="sm" subtitle="RIDER APP" />

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-honey text-[11px] font-bold text-onyx">
                {getInitials(user?.full_name)}
              </span>
              <span className="text-right leading-tight">
                <span className="block text-xs font-semibold text-bone">
                  {user?.full_name}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.14em] text-bone/50">
                  Rider
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-bone/15 text-bone/70 transition-colors hover:border-bone/30 hover:bg-bone/10 hover:text-bone focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-3xl px-4 pb-28 pt-5 sm:px-6 lg:pt-8"
      >
        <Outlet />
      </main>

      <nav
        aria-label="Rider navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-onyx/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:bottom-4 md:left-1/2 md:w-auto md:-translate-x-1/2 md:rounded-full md:border md:px-2 md:py-2 md:shadow-card"
      >
        <div className="mx-auto flex w-full max-w-md justify-center px-2 md:px-0">
          <NavLink
            to="/rider/deliveries"
            className="flex-1 rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-honey md:flex-none"
          >
            {({ isActive }) => (
              <span
                className={`flex items-center justify-center gap-2 rounded-[6px] px-5 py-2 text-xs font-semibold transition-colors ${
                  isActive ? 'text-onyx' : 'text-onyx-400 hover:text-onyx'
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full ${
                    isActive ? 'bg-honey/40' : 'bg-transparent'
                  }`}
                >
                  <Truck className="h-4 w-4" aria-hidden="true" />
                </span>
                Deliveries
              </span>
            )}
          </NavLink>
        </div>
      </nav>
    </div>
  );
}

export default RiderLayout;

