/**
 * RoleRoute
 * Requires a signed-in user whose role is in `allowedRoles`. A valid user with
 * the wrong role sees the friendly 403 page, not a blank screen.
 */

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext.jsx';
import { LoadingScreen } from '@/components/shared/LoadingScreen.jsx';
import { ForbiddenPage } from '@/components/shared/ForbiddenPage.jsx';

export function RoleRoute({ allowedRoles = [] }) {
  const { user, isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <ForbiddenPage />;
  }

  return <Outlet />;
}

export default RoleRoute;

