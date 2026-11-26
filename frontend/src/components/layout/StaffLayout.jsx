/**
 * StaffLayout — desktop sidebar for staff and the owner.
 *
 * - 256 px onyx sidebar, bone text, honey active marker.
 * - Sidebar order: Dashboard, Inventory, Products, Customers, Swap Sale,
 *   Order Queue, then owner-only Sales Reports and Users.
 * - On tablet/phone the sidebar becomes a left hamburger drawer.
 */

import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  BarChart3,
  Boxes,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RefreshCcw,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { Badge } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthContext';
import { getInitials } from '@/features/auth/authStorage';
import { getRoleHome, getRoleLabel } from '@/features/auth/roleHome';

const NAV_ITEMS = [
  { to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['staff', 'owner'] },
  { to: '/staff/inventory', label: 'Inventory', icon: Boxes, roles: ['staff', 'owner'] },
  { to: '/staff/products', label: 'Products', icon: Package, roles: ['staff', 'owner'] },
  { to: '/staff/customers', label: 'Customers', icon: Users, roles: ['staff', 'owner'] },
  { to: '/staff/swaps', label: 'Swap Sale', icon: RefreshCcw, roles: ['staff', 'owner'] },
  { to: '/staff/orders', label: 'Order Queue', icon: ClipboardList, roles: ['staff', 'owner'] },
  { to: '/owner/reports', label: 'Sales Reports', icon: BarChart3, roles: ['owner'] },
  { to: '/owner/users', label: 'Users', icon: UserCog, roles: ['owner'] },
];

const isPathActive = (pathname, to) =>
  pathname === to || pathname.startsWith(`${to}/`);

function SidebarContent({ pathname, user, role, onNavigate, onClose }) {
  const { logout } = useAuth();
  const ownerNav = NAV_ITEMS.filter(
    (item) => item.roles.includes('owner') && item.roles.length === 1
  );
  const staffNav = NAV_ITEMS.filter((item) => !ownerNav.includes(item));
  const visibleOwnerNav = ownerNav.filter((item) => item.roles.includes(role));

  const handleLogout = () => {
    if (onClose) onClose();
    logout();
    toast.success('You have been signed out.');
  };

  const renderItem = (item) => {
    const active = isPathActive(pathname, item.to);
    const Icon = item.icon;

    return (
      <li key={item.to}>
        <Link
          to={item.to}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={`group relative flex items-center gap-3 rounded-[6px] px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
            active
              ? 'bg-bone/10 text-bone'
              : 'text-bone/65 hover:bg-bone/5 hover:text-bone'
          }`}
        >
          <span
            className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full transition-colors ${
              active ? 'bg-honey' : 'bg-transparent'
            }`}
            aria-hidden="true"
          />

          <Icon
            className={`h-[18px] w-[18px] shrink-0 transition-colors ${
              active ? 'text-honey' : 'text-bone/45 group-hover:text-bone/75'
            }`}
            aria-hidden="true"
          />

          <span className="truncate">{item.label}</span>

          <ChevronRight
            className={`ml-auto h-3.5 w-3.5 shrink-0 transition-opacity ${
              active ? 'opacity-70 text-honey' : 'opacity-0 group-hover:opacity-40'
            }`}
            aria-hidden="true"
          />
        </Link>
      </li>
    );
  };

  return (
    <div className="flex h-full flex-col bg-onyx text-bone">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-bone/10 px-4">
        <Logo
          to={getRoleHome(role)}
          variant="light"
          size="sm"
          subtitle="STORE CONSOLE"
          className="min-w-0"
        />

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-bone/60 transition-colors hover:bg-bone/10 hover:text-bone focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav
        className="flex-1 overflow-y-auto px-3 py-4"
        aria-label="Staff and owner navigation"
      >
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-bone/35">
          Store operations
        </p>
        <ul className="space-y-1">{staffNav.map(renderItem)}</ul>

        {visibleOwnerNav.length > 0 && (
          <>
            <p className="mb-2 mt-6 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-bone/35">
              Owner tools
            </p>
            <ul className="space-y-1">{visibleOwnerNav.map(renderItem)}</ul>
          </>
        )}
      </nav>

      <div className="shrink-0 border-t border-bone/10 p-3">
        <div className="flex items-center gap-3 rounded-[6px] bg-bone/5 p-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-honey text-xs font-bold text-onyx">
            {getInitials(user?.full_name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-bone">
              {user?.full_name || 'GasTrack user'}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.14em] text-bone/45">
              {getRoleLabel(role)}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-xs font-semibold text-bone/60 transition-colors hover:bg-bone/5 hover:text-bone focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );
}

export function StaffLayout() {
  const { user, role } = useAuth();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeItem =
    NAV_ITEMS.find((item) => isPathActive(location.pathname, item.to)) || null;

  // Lock the page and support Escape while the mobile drawer is open.
  useEffect(() => {
    if (!mobileNavOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileNavOpen]);

  // Close the drawer whenever the route changes.
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  const todayLabel = new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="min-h-screen bg-bone overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-[6px] focus:bg-honey focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-onyx focus:outline-none focus:ring-2 focus:ring-onyx"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent
          pathname={location.pathname}
          user={user}
          role={role}
        />
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Main navigation"
        >
          <button
            type="button"
            className="absolute inset-0 h-full w-full cursor-default bg-onyx/60 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
            tabIndex={-1}
          />

          <div className="animate-drawer-in absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            <SidebarContent
              pathname={location.pathname}
              user={user}
              role={role}
              onNavigate={() => setMobileNavOpen(false)}
              onClose={() => setMobileNavOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64 min-w-0 max-w-full">
        <header className="sticky top-0 z-20 border-b border-onyx/10 bg-bone/90 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-onyx/15 bg-white text-onyx transition-colors hover:border-onyx/30 hover:bg-bone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2 lg:hidden"
                aria-label="Open navigation menu"
                aria-expanded={mobileNavOpen}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0 lg:hidden">
                <Logo to={getRoleHome(role)} size="sm" />
              </div>

              <div className="hidden min-w-0 lg:block">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-onyx-400">
                  Store console
                </p>
                <h1 className="truncate font-display text-2xl uppercase leading-tight tracking-wide text-onyx">
                  {activeItem?.label || 'Dashboard'}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span className="hidden text-xs font-medium text-onyx-500 md:inline">
                {todayLabel}
              </span>

              <Badge
                variant={role === 'owner' ? 'honey' : 'slate'}
                size="sm"
                className="hidden sm:inline-flex"
              >
                {getRoleLabel(role)}
              </Badge>

              <span
                className="flex h-9 w-9 items-center justify-center rounded-full border border-onyx/10 bg-white text-[11px] font-bold text-onyx shadow-sm"
                title={user?.full_name}
              >
                {getInitials(user?.full_name)}
              </span>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-6"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default StaffLayout;

