/**
 * Friendly 403 screen.
 *
 * A customer or rider who types a staff/owner address sees this page instead
 * of a blank screen or a raw API error.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui';
import { Logo } from './Logo';
import { useAuth } from '@/features/auth/AuthContext';
import { getRoleHome, getRoleLabel } from '@/features/auth/roleHome';

export function ForbiddenPage({ embedded = false }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const homePath = getRoleHome(role);

  const handleSignOut = () => {
    logout();
    toast.success('You have been signed out.');
  };

  const content = (
    <div className="w-full max-w-lg rounded-card border border-onyx/10 bg-white p-6 text-center shadow-card sm:p-8">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-honey/25 text-onyx">
        <ShieldAlert className="h-7 w-7" aria-hidden="true" />
      </div>

      <p className="font-display text-5xl leading-none tracking-[0.06em] text-rust">403</p>

      <h1 className="mt-2 font-display text-3xl uppercase tracking-wide text-onyx">
        You don&apos;t have access
      </h1>

      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-onyx-500">
        This area is for store staff and the owner.
        {user ? (
          <>
            {' '}
            You are signed in as{' '}
            <strong className="font-semibold text-onyx">
              {getRoleLabel(role)}
            </strong>
            .
          </>
        ) : (
          ' Please sign in with an authorized account.'
        )}
      </p>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to={homePath} className="inline-flex">
          <Button variant="primary" icon={ArrowLeft} className="w-full sm:w-auto">
            Back to my home
          </Button>
        </Link>

        {user && (
          <Button
            variant="secondary"
            icon={LogOut}
            onClick={handleSignOut}
            className="w-full sm:w-auto"
          >
            Sign out
          </Button>
        )}
      </div>

      <p className="mt-6 text-xs text-onyx-400">
        Think this is a mistake? Contact the store owner to ask for the right
        account access.
      </p>

      {!embedded && (
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-4 text-xs font-semibold text-slate underline underline-offset-4 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2"
        >
          Go back to the previous page
        </button>
      )}
    </div>
  );

  if (embedded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center py-10">
        {content}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bone px-4 py-10">
      <div className="mb-8">
        <Logo to={homePath} size="md" subtitle="LPG STORE OPERATIONS" />
      </div>
      {content}
    </div>
  );
}

export default ForbiddenPage;

