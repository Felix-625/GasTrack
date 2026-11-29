/**
 * W10 — Rider Deliveries
 *
 * Backed by GET /api/orders/assigned and PUT /api/orders/:id/status.
 * Allows delivery riders to view orders assigned specifically to them,
 * call the customer, navigate via Google Maps, mark orders "Out for Delivery",
 * and confirm COD collection upon marking "Delivered".
 */

import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  BadgeAlert,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Package,
  Phone,
  PhoneCall,
  RefreshCw,
  Repeat,
  RotateCw,
  Truck,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Skeleton,
} from '@/components/ui';
import orderApi from '@/api/orders';
import { useAuth } from '@/features/auth/AuthContext';
import { formatDateTime, formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';
import { getOrderStatusLabel } from './orderStatus';

export function RiderDeliveriesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Active tab: 'active' (to deliver: confirmed & out_for_delivery) | 'delivered'
  const [activeTab, setActiveTab] = useState('active');

  // Confirmation modal state for marking an order as delivered
  const [deliveringOrder, setDeliveringOrder] = useState(null);

  // Fetch orders assigned to this rider
  const {
    data: orders = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['orders', 'assigned'],
    queryFn: () => orderApi.getAssigned(),
    refetchInterval: 30000, // Auto-poll every 30s so rider gets newly assigned orders
  });

  // Mutation to update order status (out_for_delivery | delivered)
  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => orderApi.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['orders', 'assigned'] });
      if (variables.status === 'out_for_delivery') {
        toast.success(`Order #${variables.id} is now out for delivery! Drive safely.`);
      } else if (variables.status === 'delivered') {
        toast.success(`Order #${variables.id} marked as delivered! Great work.`);
      }
      setDeliveringOrder(null);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update order status.'));
    },
  });

  // Filter orders into active (to deliver) and completed (delivered)
  const activeOrders = useMemo(() => {
    return orders.filter(
      (o) => o.status === 'confirmed' || o.status === 'out_for_delivery'
    );
  }, [orders]);

  const deliveredOrders = useMemo(() => {
    return orders.filter((o) => o.status === 'delivered');
  }, [orders]);

  const displayedOrders = activeTab === 'active' ? activeOrders : deliveredOrders;

  const handleStartDelivery = (order) => {
    statusMutation.mutate({ id: order.id, status: 'out_for_delivery' });
  };

  const handleConfirmDelivered = () => {
    if (!deliveringOrder) return;
    statusMutation.mutate({ id: deliveringOrder.id, status: 'delivered' });
  };

  return (
    <div className="space-y-5">
      {/* Rider Header & Shift Summary */}
      <div className="flex flex-col gap-3 rounded-card border border-onyx/10 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-fern animate-pulse" />
            <p className="text-xs font-semibold uppercase tracking-wider text-onyx-500">
              Active Shift
            </p>
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            My Deliveries
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Assigned to <strong className="text-onyx">{user?.full_name || 'Rider'}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5"
            title="Refresh assigned deliveries"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Quick Status Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div
          onClick={() => setActiveTab('active')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('active')}
          className={`cursor-pointer rounded-card border p-3 sm:p-4 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
            activeTab === 'active'
              ? 'border-honey bg-honey/10 shadow-xs'
              : 'border-onyx/10 bg-white hover:border-onyx/20'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-600">
              To Deliver
            </span>
            <Truck className="h-4 w-4 text-slate" aria-hidden="true" />
          </div>
          <div className="mt-1 font-heading text-2xl font-bold text-onyx sm:text-3xl">
            {isLoading ? '—' : activeOrders.length}
          </div>
          <p className="mt-0.5 text-[11px] text-onyx-500">
            {activeOrders.filter((o) => o.status === 'out_for_delivery').length} on the road
          </p>
        </div>

        <div
          onClick={() => setActiveTab('delivered')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('delivered')}
          className={`cursor-pointer rounded-card border p-3 sm:p-4 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
            activeTab === 'delivered'
              ? 'border-fern bg-fern/10 shadow-xs'
              : 'border-onyx/10 bg-white hover:border-onyx/20'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-onyx-600">
              Completed
            </span>
            <CheckCircle2 className="h-4 w-4 text-fern" aria-hidden="true" />
          </div>
          <div className="mt-1 font-heading text-2xl font-bold text-onyx sm:text-3xl">
            {isLoading ? '—' : deliveredOrders.length}
          </div>
          <p className="mt-0.5 text-[11px] text-onyx-500">Delivered successfully</p>
        </div>
      </div>

      {/* Tabs Filter Bar */}
      <div className="flex border-b border-onyx/10">
        <button
          type="button"
          onClick={() => setActiveTab('active')}
          className={`relative flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
            activeTab === 'active'
              ? 'border-honey text-onyx'
              : 'border-transparent text-onyx-500 hover:text-onyx'
          }`}
        >
          <span>Active Drops</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              activeTab === 'active'
                ? 'bg-onyx text-bone'
                : 'bg-onyx/10 text-onyx-600'
            }`}
          >
            {activeOrders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('delivered')}
          className={`relative flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
            activeTab === 'delivered'
              ? 'border-honey text-onyx'
              : 'border-transparent text-onyx-500 hover:text-onyx'
          }`}
        >
          <span>Delivered History</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              activeTab === 'delivered'
                ? 'bg-onyx text-bone'
                : 'bg-onyx/10 text-onyx-600'
            }`}
          >
            {deliveredOrders.length}
          </span>
        </button>
      </div>

      {/* Content Section */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-card" />
          <Skeleton className="h-44 w-full rounded-card" />
        </div>
      ) : isError ? (
        <Card className="p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rust" aria-hidden="true" />
          <h2 className="mt-2 text-base font-bold text-onyx">Could not load deliveries</h2>
          <p className="mt-1 text-xs text-onyx-600">
            {getApiErrorMessage(error, 'Check your connection and try again.')}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="mt-4"
          >
            Try Again
          </Button>
        </Card>
      ) : displayedOrders.length === 0 ? (
        <EmptyState
          icon={activeTab === 'active' ? Truck : CheckCircle2}
          title={
            activeTab === 'active'
              ? 'No active deliveries assigned'
              : 'No delivered orders recorded yet'
          }
          description={
            activeTab === 'active'
              ? 'When store staff assigns customer orders to you, they will appear here right away.'
              : 'Orders you successfully drop off and mark delivered will be saved here.'
          }
        />
      ) : (
        <div className="space-y-4">
          {displayedOrders.map((order) => {
            const hasSwap = order.items?.some((it) => it.swap);
            const totalCylinders = order.items?.reduce(
              (sum, it) => sum + Number(it.quantity || 0),
              0
            );

            return (
              <Card
                key={order.id}
                className={`overflow-hidden p-4 sm:p-5 transition-all ${
                  order.status === 'out_for_delivery'
                    ? 'border-slate/40 shadow-md ring-1 ring-slate/20'
                    : ''
                }`}
              >
                {/* Top Row: Order ID, Timestamp & Status Badge */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-onyx/10 pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-onyx-500">
                      Order ID
                    </span>
                    <h2 className="font-heading text-xl font-bold tracking-wide text-onyx">
                      #ORD-{String(order.id).padStart(4, '0')}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge status={order.status}>
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                  </div>
                </div>

                {/* Customer Details Box */}
                <div className="mt-3.5 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-sm">
                    <div className="font-semibold text-onyx">
                      {order.customer_name || 'Customer'}
                    </div>

                    {order.customer_contact && (
                      <a
                        href={`tel:${order.customer_contact}`}
                        className="inline-flex items-center gap-1.5 self-start rounded-[6px] bg-slate/10 px-2.5 py-1 text-xs font-semibold text-slate transition-colors hover:bg-slate/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
                      >
                        <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{order.customer_contact}</span>
                      </a>
                    )}
                  </div>

                  {/* Delivery Address with Open in Maps */}
                  <div className="rounded-[6px] bg-bone-100/70 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 text-xs text-onyx-700">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-rust"
                          aria-hidden="true"
                        />
                        <span className="font-medium leading-relaxed">
                          {order.delivery_address}
                        </span>
                      </div>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          order.delivery_address
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-[4px] bg-white px-2 py-1 text-[11px] font-semibold text-onyx shadow-xs transition-colors hover:bg-honey hover:text-onyx focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
                        title="Open in Google Maps"
                      >
                        <Navigation className="h-3 w-3 text-slate" aria-hidden="true" />
                        <span>Maps</span>
                        <ExternalLink className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Cylinder Items Breakdown */}
                <div className="mt-3.5 border-t border-onyx/10 pt-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-onyx-500">
                    Cylinders to Drop Off ({totalCylinders})
                  </p>
                  <ul className="mt-2 divide-y divide-onyx/5">
                    {order.items?.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between py-1.5 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Package className="h-3.5 w-3.5 text-onyx-400" aria-hidden="true" />
                          <span className="font-semibold text-onyx">
                            {item.quantity}x {item.brand} {item.size}
                          </span>
                        </div>

                        <div>
                          {item.swap ? (
                            <span className="inline-flex items-center gap-1 rounded bg-honey/30 px-2 py-0.5 text-[11px] font-bold text-onyx">
                              <Repeat className="h-3 w-3" aria-hidden="true" />
                              Swap (Collect empty)
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded bg-slate/15 px-2 py-0.5 text-[11px] font-semibold text-slate">
                              New tank (No empty tank)
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Payment & Cash on Delivery Callout */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-card bg-onyx p-3 text-bone">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-honey">
                      Payment Mode: Cash on Delivery (COD)
                    </span>
                    <span className="text-xs text-bone/70">
                      Amount to collect from customer:
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-heading text-xl font-bold tracking-wide text-honey sm:text-2xl">
                      {formatMoney(order.total)}
                    </span>
                  </div>
                </div>

                {/* Rider Action Buttons */}
                {order.status === 'confirmed' && (
                  <div className="mt-4">
                    <Button
                      variant="primary"
                      className="w-full justify-center bg-slate text-white hover:bg-slate/90"
                      onClick={() => handleStartDelivery(order)}
                      disabled={statusMutation.isPending}
                    >
                      <Truck className="h-4 w-4" aria-hidden="true" />
                      <span>Start Delivery (Out for Delivery)</span>
                    </Button>
                  </div>
                )}

                {order.status === 'out_for_delivery' && (
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <Button
                      variant="primary"
                      className="flex-1 justify-center bg-fern text-white hover:bg-fern-700 font-bold"
                      onClick={() => setDeliveringOrder(order)}
                      disabled={statusMutation.isPending}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Mark Delivered & Collected</span>
                    </Button>
                  </div>
                )}

                {order.status === 'delivered' && (
                  <div className="mt-3.5 flex items-center justify-between border-t border-onyx/10 pt-2 text-xs text-onyx-500">
                    <span className="flex items-center gap-1 text-fern font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delivered
                    </span>
                    <span>{formatDateTime(order.delivered_at || order.updated_at)}</span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Confirmation Dialog for Marking Delivered */}
      <ConfirmDialog
        open={Boolean(deliveringOrder)}
        title={`Confirm Delivery for #ORD-${String(deliveringOrder?.id || '').padStart(4, '0')}`}
        description={
          deliveringOrder
            ? `Please confirm that you have collected ${formatMoney(
                deliveringOrder.total
              )} in cash${
                deliveringOrder.items?.some((it) => it.swap)
                  ? ' and received the agreed number of empty LPG cylinders from the customer'
                  : ''
              }. Once confirmed, the order will be marked as Delivered and store inventory will be deducted.`
            : ''
        }
        confirmText="Yes, Order Delivered & Cash Collected"
        cancelText="Cancel"
        confirmVariant="primary"
        loading={statusMutation.isPending}
        onConfirm={handleConfirmDelivered}
        onClose={() => setDeliveringOrder(null)}
      />
    </div>
  );
}

export default RiderDeliveriesPage;
