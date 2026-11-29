/**
 * W04 — My Orders
 *
 * GET /api/orders/mine, newest first. Customers can follow the status timeline
 * and re-order a delivered basket. There is no customer cancel endpoint, so the
 * UI does not offer one.
 */

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  BadgeCheck,
  CalendarDays,
  Check,
  MapPin,
  PackageOpen,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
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
import { formatDateTime, formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';
import {
  CUSTOMER_ORDER_FILTERS,
  ORDER_STEPS,
  getOrderStepIndex,
  getOrderStatusLabel,
} from './orderStatus';

function OrderTimeline({ status }) {
  const currentIndex = getOrderStepIndex(status);

  return (
    <ol className="mt-3 grid grid-cols-4 gap-1" aria-label="Order progress">
      {ORDER_STEPS.map((step, index) => {
        const done = currentIndex >= index;
        const current = currentIndex === index;

        return (
          <li key={step.key} className="min-w-0">
            <div className="flex items-center">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  done
                    ? 'bg-fern text-white'
                    : 'border border-onyx/15 bg-white text-onyx-300'
                } ${current ? 'ring-2 ring-honey ring-offset-1' : ''}`}
                aria-hidden="true"
              >
                {done ? <Check className="h-3 w-3" /> : index + 1}
              </span>

              {index < ORDER_STEPS.length - 1 && (
                <span
                  className={`ml-1 h-[2px] flex-1 rounded-full ${
                    currentIndex > index ? 'bg-fern' : 'bg-onyx/10'
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>

            <p
              className={`mt-1 truncate text-[10px] font-semibold uppercase tracking-wide ${
                done ? 'text-onyx' : 'text-onyx-300'
              }`}
            >
              {step.label}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function OrderCard({ order, onBuyAgain }) {
  const isDelivered = order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';
  const itemCount = (order.items || []).reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <Card className={`overflow-hidden ${isCancelled ? 'opacity-90' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-onyx/5 p-4 sm:p-5">
        <div>
          <p className="font-display text-2xl leading-none tracking-wide text-onyx">
            #{String(order.id).padStart(4, '0')}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-onyx-400">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDateTime(order.created_at)}
          </p>
        </div>

        <Badge status={order.status} size="md">
          {getOrderStatusLabel(order.status)}
        </Badge>
      </div>

      <div className="p-4 sm:p-5">
        {!isCancelled && <OrderTimeline status={order.status} />}

        {isCancelled && (
          <p className="rounded-[6px] border border-rust/20 bg-rust/5 px-3 py-2 text-xs leading-5 text-rust">
            This order was cancelled. You can place a fresh order any time.
          </p>
        )}

        <ul className="mt-4 divide-y divide-onyx/5">
          {(order.items || []).map((item) => {
            const lineTotal =
              (Number(item.unit_price) +
                (item.swap ? 0 : Number(item.deposit_price || 0))) *
              item.quantity;
            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2 text-sm"
              >
                <span className="min-w-0 truncate text-onyx-600">
                  <span className="font-semibold text-onyx">{item.quantity}×</span>{' '}
                  {item.brand} {item.size}
                  {item.swap ? (
                    <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-honey-700">
                      swap
                    </span>
                  ) : (
                    <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate">
                      new tank{Number(item.deposit_price) > 0 ? ` (+${formatMoney(item.deposit_price)} deposit)` : ''}
                    </span>
                  )}
                </span>
                <span className="shrink-0 font-medium tabular-nums text-onyx">
                  {formatMoney(lineTotal)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-3 grid gap-1.5 text-xs text-onyx-500">
          <p className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{order.delivery_address}</span>
          </p>

          {order.rider_name ? (
            <p className="flex items-start gap-1.5">
              <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Rider: {order.rider_name}</span>
            </p>
          ) : (
            <p className="flex items-start gap-1.5 text-onyx-400">
              <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Rider assigned after confirmation</span>
            </p>
          )}

          {order.delivered_at && (
            <p className="flex items-start gap-1.5">
              <BadgeCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-fern"
                aria-hidden="true"
              />
              <span>Delivered {formatDateTime(order.delivered_at)}</span>
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-onyx/5 pt-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-onyx-400">
              {itemCount} {itemCount === 1 ? 'cylinder' : 'cylinders'} · cash on delivery
            </p>
            <p className="font-display text-2xl leading-none tracking-wide text-onyx">
              {formatMoney(order.total)}
            </p>
          </div>

          {isDelivered && (
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={() => onBuyAgain(order)}
            >
              Buy again
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export function MyOrdersPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState('all');
  const [buyTarget, setBuyTarget] = useState(null);

  const ordersQuery = useQuery({
    queryKey: ['orders', 'mine'],
    queryFn: orderApi.getMine,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const buyAgain = useMutation({
    mutationFn: (order) =>
      orderApi.create({
        delivery_address: order.delivery_address,
        items: (order.items || []).map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          swap: item.swap,
        })),
      }),
    onSuccess: (data) => {
      setBuyTarget(null);
      queryClient.invalidateQueries({ queryKey: ['orders', 'mine'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success(
        `Order #${String(data.order.id).padStart(4, '0')} placed again.`
      );
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          'Could not place this order again. The item may be out of stock.'
        )
      );
    },
  });

  const orders = useMemo(() => ordersQuery.data || [], [ordersQuery.data]);

  const counts = useMemo(() => {
    const next = {};
    CUSTOMER_ORDER_FILTERS.forEach((filter) => {
      next[filter.key] = orders.filter(filter.matches).length;
    });
    return next;
  }, [orders]);

  const activeMeta =
    CUSTOMER_ORDER_FILTERS.find((filter) => filter.key === activeFilter) ||
    CUSTOMER_ORDER_FILTERS[0];

  const visibleOrders = orders.filter(activeMeta.matches);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate">
            My Orders
          </p>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none tracking-[0.02em] text-onyx sm:text-5xl">
            Order history
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-onyx-500">
            Follow every delivery from pending to delivered, or re-order a basket
            you have received before.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            onClick={() => ordersQuery.refetch()}
            disabled={ordersQuery.isFetching}
          >
            {ordersQuery.isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            icon={ShoppingBag}
            onClick={() => navigate('/shop')}
          >
            Shop
          </Button>
        </div>
      </header>

      {!ordersQuery.isPending && !ordersQuery.isError && orders.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CUSTOMER_ORDER_FILTERS.map((filter) => {
            const active = filter.key === activeFilter;

            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setActiveFilter(filter.key)}
                aria-pressed={active}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
                  active
                    ? 'border-onyx bg-onyx text-bone'
                    : 'border-onyx/15 bg-white text-onyx-500 hover:border-onyx/30 hover:text-onyx'
                }`}
              >
                {filter.label}
                <span
                  className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-bone/20 text-bone' : 'bg-bone-200 text-onyx-500'
                  }`}
                >
                  {counts[filter.key] || 0}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {ordersQuery.isPending && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="p-5">
              <div className="space-y-3">
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-4 w-32" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {ordersQuery.isError && (
        <Card className="p-6 text-center sm:p-8">
          <AlertTriangle className="mx-auto h-8 w-8 text-rust" aria-hidden="true" />
          <h2 className="mt-3 font-display text-2xl uppercase tracking-wide text-onyx">
            Couldn&apos;t load your orders
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-onyx-500">
            {getApiErrorMessage(ordersQuery.error)}
          </p>
          <Button
            variant="primary"
            icon={RefreshCw}
            className="mt-5"
            loading={ordersQuery.isFetching}
            onClick={() => ordersQuery.refetch()}
          >
            Try again
          </Button>
        </Card>
      )}

      {ordersQuery.isSuccess && orders.length === 0 && (
        <EmptyState
          icon={ReceiptText}
          title="No orders yet"
          description="Your first GasTrack order will appear here with a live delivery status."
          actionLabel="Browse cylinders"
          onAction={() => navigate('/shop')}
        />
      )}

      {ordersQuery.isSuccess && orders.length > 0 && visibleOrders.length === 0 && (
        <EmptyState
          icon={PackageOpen}
          title={`No ${activeMeta.label.toLowerCase()} orders`}
          description="Try a different filter to see your other orders."
          actionLabel="Show all orders"
          onAction={() => setActiveFilter('all')}
        />
      )}

      {visibleOrders.length > 0 && (
        <div className="space-y-3">
          {visibleOrders.map((order) => (
            <OrderCard key={order.id} order={order} onBuyAgain={setBuyTarget} />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(buyTarget)}
        onClose={() => setBuyTarget(null)}
        onConfirm={() => buyAgain.mutate(buyTarget)}
        title="Buy this order again?"
        message={
          buyTarget
            ? `We'll create a new pending order for the same items and deliver to ${buyTarget.delivery_address}. You pay cash on delivery.`
            : ''
        }
        confirmText="Place order again"
        cancelText="Cancel"
        variant="primary"
        loading={buyAgain.isPending}
      />
    </div>
  );
}

export default MyOrdersPage;
