/**
 * W03B — Checkout
 *
 * Creates an online order from the whole cart (POST /api/orders with just the
 * delivery address). The backend derives prices, clears the cart on success, and
 * starts the order in `pending` status. Payment is cash on delivery only.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UserRound,
  Wallet,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Skeleton,
  Textarea,
} from '@/components/ui';
import cartApi from '@/api/cart';
import orderApi from '@/api/orders';
import { useAuth } from '@/features/auth/AuthContext';
import { getOrderStatusLabel } from '@/features/orders/orderStatus';
import { formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';

const checkoutSchema = z.object({
  delivery_address: z
    .string()
    .trim()
    .min(3, 'Please enter the complete delivery address'),
});

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, customer } = useAuth();
  const [placed, setPlaced] = useState(null);

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
    enabled: !placed,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      delivery_address: customer?.address || '',
    },
    mode: 'onTouched',
  });

  const createOrder = useMutation({
    mutationFn: (payload) => orderApi.create(payload),
    onSuccess: (data) => {
      setPlaced(data);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'mine'] });
      toast.success('Order placed. The store will confirm it shortly.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Could not place your order. Please try again.')
      );
    },
  });

  const cart = cartQuery.data;
  const items = cart?.items || [];
  const blockedItems = items.filter(
    (item) => !item.in_stock || item.is_listed === false
  );
  const hasBlockedItems = blockedItems.length > 0;

  const onSubmit = (values) => {
    createOrder.mutate({ delivery_address: values.delivery_address });
  };

  /* ---------------------------- success screen ---------------------------- */
  if (placed) {
    const order = placed.order;

    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Card className="overflow-hidden">
          <div className="bg-fern px-5 py-8 text-center text-white sm:px-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
              Order placed
            </p>
            <h1 className="mt-1 font-display text-4xl uppercase tracking-[0.03em] sm:text-5xl">
              Thank you!
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/80">
              The store will confirm your order and assign a rider. Keep your
              phone nearby.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-onyx/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
                  Order number
                </p>
                <p className="font-display text-2xl tracking-wide text-onyx">
                  #{String(order.id).padStart(4, '0')}
                </p>
              </div>
              <Badge status={order.status} size="md">
                {getOrderStatusLabel(order.status)}
              </Badge>
            </div>

            <ul className="divide-y divide-onyx/5 py-2">
              {(placed.items || []).map((item) => {
                const linePrice =
                  (Number(item.unit_price) +
                    (item.swap ? 0 : Number(item.deposit_price || 0))) *
                  item.quantity;
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  >
                    <span className="text-onyx-600">
                      {item.quantity} × {item.brand} {item.size}
                      {item.swap ? (
                        <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-honey-700">
                          swap
                        </span>
                      ) : (
                        <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate">
                          new tank (+deposit)
                        </span>
                      )}
                    </span>
                    <span className="font-semibold tabular-nums text-onyx">
                      {formatMoney(linePrice)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-end justify-between border-t border-onyx/10 pt-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
                  Total (cash on delivery)
                </p>
                <p className="mt-0.5 flex items-start gap-1.5 text-xs text-onyx-500">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {order.delivery_address}
                </p>
              </div>
              <p className="font-display text-3xl leading-none tracking-wide text-onyx">
                {formatMoney(order.total)}
              </p>
            </div>

            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => navigate('/orders')}
              >
                Track my order
              </Button>
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => navigate('/shop')}
              >
                Continue shopping
              </Button>
            </div>
          </div>
        </Card>

        <p className="text-center text-xs leading-5 text-onyx-400">
          You can follow every status change on My Orders. Payment is collected
          by the rider on delivery.
        </p>
      </div>
    );
  }

  /* ------------------------------ loading/error --------------------------- */
  if (cartQuery.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-64 w-full rounded-card" />
          <Skeleton className="h-72 w-full rounded-card" />
        </div>
      </div>
    );
  }

  if (cartQuery.isError) {
    return (
      <Card className="p-6 text-center sm:p-8">
        <AlertTriangle className="mx-auto h-8 w-8 text-rust" aria-hidden="true" />
        <h1 className="mt-3 font-display text-2xl uppercase tracking-wide text-onyx">
          Couldn&apos;t load checkout
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-onyx-500">
          {getApiErrorMessage(cartQuery.error)}
        </p>
        <Button
          variant="primary"
          icon={RefreshCw}
          className="mt-5"
          loading={cartQuery.isFetching}
          onClick={() => cartQuery.refetch()}
        >
          Try again
        </Button>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Nothing to check out"
        description="Your cart is empty. Add a cylinder first, then come back to place the order."
        actionLabel="Browse cylinders"
        onAction={() => navigate('/shop')}
      />
    );
  }

  /* --------------------------------- form -------------------------------- */
  return (
    <div className="space-y-5">
      <header>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-onyx-400 hover:text-onyx focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to cart
        </Link>

        <h1 className="mt-2 font-display text-4xl uppercase leading-none tracking-[0.02em] text-onyx sm:text-5xl">
          Checkout
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-onyx-500">
          Confirm where the rider should deliver. You pay in cash when the
          cylinders arrive.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px] lg:items-start">
        <form
          id="checkout-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <Card className="overflow-hidden">
            <div className="border-b border-onyx/5 p-4 sm:p-5">
              <h2 className="font-display text-xl uppercase tracking-wide text-onyx">
                Delivery details
              </h2>
              <p className="mt-0.5 text-xs text-onyx-400">
                The rider will call this number when they arrive.
              </p>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[6px] border border-onyx/10 bg-bone-50 p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-onyx-400">
                    <UserRound className="h-3 w-3" aria-hidden="true" />
                    Recipient
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-onyx">
                    {user?.full_name || '—'}
                  </p>
                </div>

                <div className="rounded-[6px] border border-onyx/10 bg-bone-50 p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-onyx-400">
                    <Phone className="h-3 w-3" aria-hidden="true" />
                    Contact number
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-onyx">
                    {customer?.contact_number || 'Not set'}
                  </p>
                </div>
              </div>

              {!customer?.contact_number && (
                <p className="rounded-[6px] border border-honey/40 bg-honey/10 p-3 text-xs leading-5 text-onyx-600">
                  Add a contact number in{' '}
                  <Link
                    to="/account"
                    className="font-semibold text-slate underline underline-offset-4"
                  >
                    My Account
                  </Link>{' '}
                  so the rider can reach you.
                </p>
              )}

              <Textarea
                label="Delivery address"
                id="checkout-address"
                rows={3}
                required
                autoComplete="street-address"
                placeholder="House number, street, barangay, city"
                helperText="Prefilled from your saved address. You can edit it for this order only."
                error={errors.delivery_address?.message}
                {...register('delivery_address')}
              />
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-onyx/5 p-4 sm:p-5">
              <h2 className="font-display text-xl uppercase tracking-wide text-onyx">
                Payment
              </h2>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-start gap-3 rounded-[6px] border-2 border-fern bg-fern/5 p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-fern text-white">
                  <Wallet className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-onyx">
                    Cash on delivery
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-onyx-500">
                    Prepare the exact amount if you can. The rider collects
                    payment when the order is handed over.
                  </p>
                </div>
                <CheckCircle2
                  className="ml-auto h-5 w-5 shrink-0 text-fern"
                  aria-hidden="true"
                />
              </div>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-onyx-400">
                <ShieldCheck className="h-3.5 w-3.5 text-fern" aria-hidden="true" />
                GasTrack does not ask for card details or online payments.
              </p>
            </div>
          </Card>

          {hasBlockedItems && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[6px] border border-rust/25 bg-rust/5 p-3 text-sm leading-5 text-rust"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p>
                Some cart items no longer have enough stock. Go back to the cart
                and adjust them before placing this order.
              </p>
            </div>
          )}

          {createOrder.isError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[6px] border border-rust/25 bg-rust/5 p-3 text-sm leading-5 text-rust"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p>
                {getApiErrorMessage(
                  createOrder.error,
                  'Could not place your order. Please try again.'
                )}
              </p>
            </div>
          )}
        </form>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24">
          <Card className="overflow-hidden">
            <div className="border-b border-onyx/5 p-4 sm:p-5">
              <h2 className="font-display text-xl uppercase tracking-wide text-onyx">
                Your order
              </h2>
              <p className="mt-0.5 text-xs text-onyx-400">
                {cart.item_count}{' '}
                {cart.item_count === 1 ? 'cylinder' : 'cylinders'}
              </p>
            </div>

            <ul className="divide-y divide-onyx/5 px-4 sm:px-5">
              {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3 py-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bone-200 text-[11px] font-bold text-onyx">
                    {item.quantity}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-onyx">
                      {item.brand} {item.size}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-onyx-400">
                      {item.swap ? (
                        <>
                          <span>{formatMoney(item.price)} each</span>
                          <span className="rounded-[4px] bg-honey/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-onyx">
                            Swap
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-semibold text-onyx">
                            {formatMoney(Number(item.price) + Number(item.deposit_price || 0))} each
                          </span>
                          <span className="rounded-[4px] bg-slate/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate">
                            New tank (+Deposit {formatMoney(item.deposit_price)})
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-onyx">
                    {formatMoney(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 border-t border-onyx/5 p-4 sm:p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-onyx-500">Refill Subtotal</span>
                <span className="font-semibold tabular-nums text-onyx">
                  {formatMoney(cart.total_refill ?? cart.total_amount)}
                </span>
              </div>
              {Number(cart.total_deposit) > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-onyx-500">Cylinder Deposits</span>
                  <span className="font-semibold tabular-nums text-onyx">
                    +{formatMoney(cart.total_deposit)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-onyx-500">Delivery fee</span>
                <span className="text-xs font-medium text-onyx-400">
                  Confirmed by store
                </span>
              </div>
              <div className="flex items-end justify-between border-t border-onyx/10 pt-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-onyx-400">
                  Total
                </span>
                <span className="font-display text-3xl leading-none tracking-wide text-onyx">
                  {formatMoney(cart.total_amount)}
                </span>
              </div>

              <Button
                variant="success"
                size="lg"
                fullWidth
                type="submit"
                form="checkout-form"
                icon={ArrowRight}
                iconPosition="right"
                loading={createOrder.isPending}
                disabled={hasBlockedItems || !customer?.contact_number}
              >
                Place order
              </Button>

              {!customer?.contact_number && (
                <p className="text-center text-[11px] font-medium text-rust">
                  Add a contact number in My Account first.
                </p>
              )}

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-onyx-400">
                <Truck className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
                Delivered by a GasTrack rider
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default CheckoutPage;
