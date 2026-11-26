/**
 * GuestRoute
 * Keeps signed-in users away from /login and /register by sending them to the
 * correct home for their role.
 */

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext.jsx';
import { LoadingScreen } from '@/components/shared/LoadingScreen.jsx';

export function GuestRoute() {
  const { isAuthenticated, isBootstrapping, role } = useAuth();

  if (isBootstrapping) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace state={{ role }} />;
  }

  return <Outlet />;
}

export default GuestRoute;

