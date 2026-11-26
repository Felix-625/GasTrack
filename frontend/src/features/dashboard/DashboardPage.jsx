/**
 * W05 — Staff Dashboard
 *
 * Store operations at a glance:
 * - 4 Stat Cards: Today's sales (PHP), Pending orders, Low stock count, Completed deliveries.
 * - Quick Action Buttons: New Swap Sale, Record Supplier Delivery, Encode Phone Order.
 * - Low-stock alerts table.
 * - Pending orders quick dispatch preview.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  Package,
  Plus,
  RefreshCcw,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui';
import dashboardApi from '@/api/dashboard';
import orderApi from '@/api/orders';
import { formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';
import { getOrderStatusLabel } from '@/features/orders/orderStatus';

export function DashboardPage() {
  const navigate = useNavigate();

  // 1. Fetch dashboard stats
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => dashboardApi.getSummary(),
    refetchInterval: 30000,
  });

  // 2. Fetch pending orders for quick action
  const { data: pendingOrders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['orders', 'all', { status: 'pending' }],
    queryFn: () => orderApi.getAll({ status: 'pending' }),
    refetchInterval: 30000,
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            Store Dashboard
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Live overview of sales, inventory thresholds, and pending deliveries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5"
            title="Refresh dashboard metrics"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/staff/swaps')}
            className="flex items-center gap-1.5 bg-fern text-white hover:bg-fern-700 font-semibold"
          >
            <RefreshCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Swap Sale</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/staff/orders?action=new')}
            className="flex items-center gap-1.5 border-onyx text-onyx hover:bg-onyx hover:text-bone"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Encode Order</span>
          </Button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Stat 1: Today's Sales */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
              Today's Total Sales
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-fern/15 text-fern">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 font-heading text-2xl font-bold text-onyx sm:text-3xl">
            {statsLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              formatMoney(stats?.today_sales || 0)
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-onyx-600">
            <span>
              Swaps: {formatMoney(stats?.breakdown?.swap_sales_amount || 0)}
            </span>
            <span>•</span>
            <span>
              Delivered: {formatMoney(stats?.breakdown?.delivered_orders_amount || 0)}
            </span>
          </div>
        </Card>

        {/* Stat 2: Pending Orders */}
        <Card
          hover
          onClick={() => navigate('/staff/orders')}
          className={`cursor-pointer p-4 sm:p-5 transition-all ${
            (stats?.pending_orders_count || 0) > 0
              ? 'border-honey/60 bg-honey/5'
              : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
              Pending Orders
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-honey/25 text-onyx">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-onyx sm:text-3xl">
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                stats?.pending_orders_count || 0
              )}
            </span>
            {(stats?.pending_orders_count || 0) > 0 && (
              <span className="text-xs font-semibold text-onyx">needs review</span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-onyx-500">
            Awaiting store confirmation & rider dispatch
          </p>
        </Card>

        {/* Stat 3: Low Stock Alerts */}
        <Card
          hover
          onClick={() => navigate('/staff/inventory')}
          className={`cursor-pointer p-4 sm:p-5 transition-all ${
            (stats?.low_stock_items?.length || 0) > 0
              ? 'border-rust/40 bg-rust/5'
              : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
              Low Stock Items
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rust/15 text-rust">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-onyx sm:text-3xl">
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                stats?.low_stock_items?.length || 0
              )}
            </span>
            {(stats?.low_stock_items?.length || 0) > 0 && (
              <span className="text-xs font-bold text-rust">critical</span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-onyx-500">
            Cylinders below safety threshold
          </p>
        </Card>

        {/* Stat 4: Delivered Today */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
              Delivered Today
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate/15 text-slate">
              <Truck className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 font-heading text-2xl font-bold text-onyx sm:text-3xl">
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              stats?.delivered_today || 0
            )}
          </div>
          <p className="mt-1 text-[11px] text-onyx-500">
            Completed delivery dispatches
          </p>
        </Card>
      </div>

      {/* Main Grid: Pending Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Section 1: Pending Orders Awaiting Action */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-onyx/10 pb-3 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="h-4 w-4 text-honey-600 shrink-0" aria-hidden="true" />
              <h2 className="truncate text-sm font-bold uppercase tracking-wider text-onyx">
                Pending Orders ({pendingOrders.length})
              </h2>
            </div>
            <Link
              to="/staff/orders"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
            >
              <span>View queue</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-3 divide-y divide-onyx/5">
            {ordersLoading ? (
              <div className="space-y-3 py-2">
                <Skeleton className="h-12 w-full rounded" />
                <Skeleton className="h-12 w-full rounded" />
              </div>
            ) : pendingOrders.length === 0 ? (
              <div className="py-8 text-center text-xs text-onyx-500">
                <CheckCircle2 className="mx-auto h-6 w-6 text-fern mb-1.5" />
                All pending customer orders have been confirmed!
              </div>
            ) : (
              pendingOrders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-onyx">
                        #ORD-{String(order.id).padStart(4, '0')}
                      </span>
                      <span className="text-[11px] text-onyx-500">
                        {order.customer_name || 'Walk-in'}
                      </span>
                    </div>
                    <p className="truncate max-w-xs text-[11px] text-onyx-600">
                      {order.delivery_address}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-onyx">
                      {formatMoney(order.total)}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate('/staff/orders')}
                      className="px-2 py-1 text-[11px] text-slate border-slate hover:bg-slate/10"
                    >
                      Process
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Section 2: Low Stock Alerts */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-onyx/10 pb-3 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="h-4 w-4 text-rust shrink-0" aria-hidden="true" />
              <h2 className="truncate text-sm font-bold uppercase tracking-wider text-onyx">
                Low Stock Warning ({stats?.low_stock_items?.length || 0})
              </h2>
            </div>
            <Link
              to="/staff/inventory"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
            >
              <span>Manage stock</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-3 divide-y divide-onyx/5">
            {statsLoading ? (
              <div className="space-y-3 py-2">
                <Skeleton className="h-12 w-full rounded" />
                <Skeleton className="h-12 w-full rounded" />
              </div>
            ) : !stats?.low_stock_items || stats.low_stock_items.length === 0 ? (
              <div className="py-8 text-center text-xs text-onyx-500">
                <CheckCircle2 className="mx-auto h-6 w-6 text-fern mb-1.5" />
                All cylinders are well stocked above minimum thresholds!
              </div>
            ) : (
              stats.low_stock_items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded bg-rust/10 text-rust font-bold text-xs">
                      {item.full_qty}
                    </div>
                    <div>
                      <span className="font-semibold text-onyx">
                        {item.brand} {item.size}
                      </span>
                      <span className="block text-[11px] text-rust font-medium">
                        {item.deficit} cylinder(s) below threshold ({item.min_stock} min)
                      </span>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate('/staff/inventory')}
                    className="px-2 py-1 text-[11px]"
                  >
                    Restock
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default DashboardPage;
