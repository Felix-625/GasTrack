/**
 * GasTrack application root.
 *
 * Provider order:
 * QueryClientProvider -> BrowserRouter -> AuthProvider -> Toast + routes.
 * AuthProvider sits inside the router because it uses useNavigate() when a
 * session expires.
 */

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ToastProvider } from './components/ui';
import { ScrollToTop } from './components/shared/ScrollToTop';
import { ForbiddenPage } from './components/shared/ForbiddenPage';
import { NotFoundPage } from './components/shared/NotFoundPage';
import { ErrorBoundary } from './components/shared/ErrorBoundary';

import { AuthProvider } from './features/auth/AuthContext';
import { IdleSessionManager } from './features/auth/IdleSessionManager';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';

import { GuestRoute, ProtectedRoute, RoleRoute, RootRedirect } from './routes';

import { CustomerLayout } from './components/layout/CustomerLayout';
import { RiderLayout } from './components/layout/RiderLayout';
import { StaffLayout } from './components/layout/StaffLayout';

import { ShopPage } from './features/shop/ShopPage';
import { ProductDetailsPage } from './features/shop/ProductDetailsPage';
import { CartPage } from './features/cart/CartPage';
import { CheckoutPage } from './features/cart/CheckoutPage';
import { MyOrdersPage } from './features/orders/MyOrdersPage';
import { AccountPage } from './features/customer/AccountPage';
import { RiderDeliveriesPage } from './features/orders/RiderDeliveriesPage';

import { DashboardPage } from './features/dashboard/DashboardPage';
import { InventoryPage } from './features/inventory/InventoryPage';
import { ProductsPage } from './features/products/ProductsPage';
import { CustomersPage } from './features/customers/CustomersPage';
import { SwapSalePage } from './features/swaps/SwapSalePage';
import { OrderQueuePage } from './features/orders/OrderQueuePage';
import { ReportsPage } from './features/reports/ReportsPage';
import { UsersPage } from './features/users/UsersPage';

import { StyleGuidePage } from './pages/StyleGuidePage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 30, // 30 seconds
    },
    mutations: {
      retry: 0,
    },
  },
});

function AppRoutes() {
  return (
    <Routes>
      {/* Public entry points */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="/styleguide" element={<StyleGuidePage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        {/* Customer shop flow — mobile-first */}
        <Route element={<RoleRoute allowedRoles={['customer']} />}>
          <Route element={<CustomerLayout />}>
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/shop/:id" element={<ProductDetailsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<MyOrdersPage />} />
            <Route path="/account" element={<AccountPage />} />
          </Route>
        </Route>

        {/* Rider deliveries */}
        <Route element={<RoleRoute allowedRoles={['rider']} />}>
          <Route element={<RiderLayout />}>
            <Route path="/rider" element={<Navigate to="/rider/deliveries" replace />} />
            <Route path="/rider/deliveries" element={<RiderDeliveriesPage />} />
          </Route>
        </Route>

        {/* Staff + owner store console */}
        <Route element={<RoleRoute allowedRoles={['staff', 'owner']} />}>
          <Route element={<StaffLayout />}>
            <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />
            <Route path="/staff/dashboard" element={<DashboardPage />} />
            <Route path="/staff/inventory" element={<InventoryPage />} />
            <Route path="/staff/products" element={<ProductsPage />} />
            <Route path="/staff/customers" element={<CustomersPage />} />
            <Route path="/staff/swaps" element={<SwapSalePage />} />
            <Route path="/staff/orders" element={<OrderQueuePage />} />
          </Route>
        </Route>

        {/* Owner-only tools, still inside the staff shell */}
        <Route element={<RoleRoute allowedRoles={['owner']} />}>
          <Route element={<StaffLayout />}>
            <Route path="/owner" element={<Navigate to="/owner/reports" replace />} />
            <Route path="/owner/reports" element={<ReportsPage />} />
            <Route path="/owner/users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTop />
          <ToastProvider />
          <IdleSessionManager />
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
