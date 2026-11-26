/**
 * 404 screen for unknown URLs.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui';
import { Logo } from './Logo';
import { useAuth } from '@/features/auth/AuthContext';
import { getRoleHome } from '@/features/auth/roleHome';

export function NotFoundPage() {
  const { isAuthenticated, role } = useAuth();
  const homePath = isAuthenticated ? getRoleHome(role) : '/login';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bone px-4 py-10">
      <div className="mb-8">
        <Logo to={homePath} size="md" subtitle="LPG STORE OPERATIONS" />
      </div>

      <div className="w-full max-w-lg rounded-card border border-onyx/10 bg-white p-6 text-center shadow-card sm:p-8">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-slate/10 text-slate">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="font-display text-5xl leading-none tracking-[0.06em] text-slate">404</p>

        <h1 className="mt-2 font-display text-3xl uppercase tracking-wide text-onyx">
          Page not found
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-onyx-500">
          The page you followed may have moved, or the address may have a typo.
        </p>

        <Link to={homePath} className="mt-6 inline-flex">
          <Button variant="primary">Take me home</Button>
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;

