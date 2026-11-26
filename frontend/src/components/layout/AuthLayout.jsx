/**
 * Shared two-column shell for Login and Register.
 *
 * Desktop: dark onyx brand panel + white form card on bone.
 * Mobile: compact logo header, form card, no decorative panel.
 */

import React from 'react';
import { BarChart3, Package, ShieldCheck, Truck } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';

const FEATURES = [
  {
    icon: Package,
    title: 'Stock you can trust',
    text: 'Full and empty cylinders, low-stock alerts, supplier deliveries.',
  },
  {
    icon: Truck,
    title: 'Deliveries in motion',
    text: 'Assign riders, track statuses, and confirm every drop-off.',
  },
  {
    icon: BarChart3,
    title: 'Sales at a glance',
    text: 'Swap sales and online orders in one daily picture.',
  },
];

export function AuthLayout({
  title,
  description,
  eyebrow = 'Welcome back',
  children,
  footer,
  maxWidth = 'max-w-md',
}) {
  return (
    <div className="min-h-screen bg-bone lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-onyx px-10 py-10 text-bone lg:flex lg:flex-col lg:justify-between xl:px-14 xl:py-12">
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full border border-bone/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-48 -left-32 h-[26rem] w-[26rem] rounded-full border border-honey/20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-10 top-1/3 h-40 w-40 rounded-full bg-honey/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <Logo variant="light" to="/login" size="md" subtitle="LPG STORE OPERATIONS" />
        </div>

        <div className="relative max-w-xl py-12">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-honey/30 bg-honey/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-honey">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Built for LPG stores
          </p>

          <h1 className="font-display text-6xl uppercase leading-[0.92] tracking-[0.02em] text-bone xl:text-7xl">
            Every cylinder.
            <br />
            Every order.
            <br />
            <span className="text-honey">Under control.</span>
          </h1>

          <p className="mt-6 max-w-md text-sm leading-6 text-bone/65">
            GasTrack keeps your inventory, phone orders, rider deliveries, and
            daily sales in one calm, reliable workspace.
          </p>

          <ul className="mt-9 grid gap-5">
            {FEATURES.map(({ icon: Icon, title: featureTitle, text }) => (
              <li key={featureTitle} className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[7px] bg-bone/10 text-honey">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-bone">
                    {featureTitle}
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-bone/55">
                    {text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-between border-t border-bone/10 pt-5 text-[11px] text-bone/45">
          <span>Philippine LPG retail operations</span>
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-fern-400" aria-hidden="true" />
            Inventory · Orders · Sales
          </span>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between border-b border-onyx/10 bg-bone/85 px-4 py-3 backdrop-blur lg:hidden">
          <Logo to="/login" size="sm" subtitle="LPG STORE OPERATIONS" />
          <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-onyx-500 shadow-sm">
            Secure sign in
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          <div className={`w-full ${maxWidth}`}>
            <header className="mb-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate">
                {eyebrow}
              </p>
              <h2 className="mt-2 font-display text-4xl uppercase tracking-[0.03em] text-onyx sm:text-5xl">
                {title}
              </h2>
              {description && (
                <p className="mt-2 text-sm leading-6 text-onyx-500">{description}</p>
              )}
            </header>

            <div className="rounded-card border border-onyx/10 bg-white p-5 shadow-card sm:p-7">
              {children}
            </div>

            {footer && <div className="mt-5">{footer}</div>}
          </div>
        </div>

        <p className="pb-6 text-center text-[11px] text-onyx-400">
          © 2026 GasTrack · Inventory, orders, and sales for LPG stores
        </p>
      </main>
    </div>
  );
}

export default AuthLayout;

