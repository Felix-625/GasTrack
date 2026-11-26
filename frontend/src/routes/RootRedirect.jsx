/**
 * "/" redirects each visitor to the right home:
 * owner/staff -> dashboard, rider -> deliveries, customer -> shop.
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { getRoleHome } from '@/features/auth/roleHome';
import { LoadingScreen } from '@/components/shared/LoadingScreen';

export function RootRedirect() {
  const { isAuthenticated, isBootstrapping, role } = useAuth();

  if (isBootstrapping) {
    return <LoadingScreen />;
  }

  return (
    <Navigate
      to={isAuthenticated ? getRoleHome(role) : '/login'}
      replace
    />
  );
}

export default RootRedirect;

