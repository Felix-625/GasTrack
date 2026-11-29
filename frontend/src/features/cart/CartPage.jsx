/**
 * W03C — Cart
 *
 * Backed by GET /api/cart. Quantities save immediately (PUT /cart/:itemId) and
 * removal asks for confirmation first. Checkout always orders every item in the
 * cart — the API has no per-item selection, so the UI does not pretend otherwise.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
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
import { ProductImage } from '@/components/shared/ProductImage';
import { QuantityStepper } from '@/components/shared/QuantityStepper';
import cartApi from '@/api/cart';
import { formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';

function CartRow({ item, onQuantityChange, onSwapToggle, onRemove, updating }) {
  const unavailable = !item.in_stock || item.is_listed === false;
  const unitRefill = Number(item.price || 0);
  const unitDeposit = Number(item.deposit_price || 0);
  const effectivePrice = item.swap ? unitRefill : unitRefill + unitDeposit;

  return (
    <Card className={`p-3 sm:p-4 ${unavailable ? 'border-rust/25' : ''}`}>
      <div className="flex gap-3 sm:gap-4">
        <Link
          to={`/shop/${item.product_id}`}
          className="shrink-0 overflow-hidden rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
          aria-label={`View ${item.brand} ${item.size}`}
        >
          <ProductImage
            src={item.photo_url}
            alt={`${item.brand} ${item.size} cylinder`}
            className="h-20 w-20 sm:h-24 sm:w-24"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
                {item.brand}
              </p>

              <Link
                to={`/shop/${item.product_id}`}
                className="mt-0.5 block truncate font-display text-xl uppercase leading-none tracking-wide text-onyx hover:text-slate focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
              >
                {item.size}
              </Link>

              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {item.swap ? (
                  <button
                    type="button"
                    onClick={() => onSwapToggle && onSwapToggle(item, false)}
                    title="Click to switch to New Cylinder Package (No swap)"
                    className="inline-flex items-center gap-1 rounded-[4px] bg-honey/20 border border-honey/40 px-2 py-0.5 text-[10px] font-semibold text-onyx hover:bg-honey/30 transition-colors"
                  >
                    <span>Swap (Refill only)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSwapToggle && onSwapToggle(item, true)}
                    title="Click to switch to Cylinder Swap"
                    className="inline-flex items-center gap-1 rounded-[4px] bg-slate/15 border border-slate/30 px-2 py-0.5 text-[10px] font-semibold text-slate hover:bg-slate/25 transition-colors"
                  >
                    <span>New Tank (+ Deposit {formatMoney(unitDeposit)})</span>
                  </button>
                )}

                {unavailable && (
                  <Badge stockStatus="out_of_stock" size="sm">
                    {item.is_listed === false ? 'Unavailable' : 'Not enough stock'}
                  </Badge>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onRemove(item)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-onyx-400 transition-colors hover:bg-rust/10 hover:text-rust focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
              aria-label={`Remove ${item.brand} ${item.size} from cart`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-1 text-[11px] text-onyx-600">
                {item.swap ? (
                  <span>{formatMoney(unitRefill)} each</span>
                ) : (
                  <span>
                    <span className="font-semibold text-onyx">
                      {formatMoney(effectivePrice)} each
                    </span>
                    <span className="block text-[10px] text-onyx-500">
                      (Refill: {formatMoney(unitRefill)} + Deposit: {formatMoney(unitDeposit)})
                    </span>
                  </span>
                )}
              </div>

              <QuantityStepper
                value={item.quantity}
                onChange={(next) => onQuantityChange(item, next)}
                min={1}
                max={99}
                editable={false}
                disabled={updating}
                label={`${item.brand} ${item.size} quantity`}
              />
            </div>

            <p className="text-sm font-bold tabular-nums text-onyx">
              {formatMoney(item.subtotal)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function CartPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [removeTarget, setRemoveTarget] = useState(null);

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity, swap }) =>
      cartApi.updateItem(itemId, { quantity, swap }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Could not update your cart. Try again.')
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: (itemId) => cartApi.removeItem(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      setRemoveTarget(null);
      toast.success('Item removed from your cart.');
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Could not remove this item. Try again.')
      );
    },
  });

  const cart = cartQuery.data;
  const items = cart?.items || [];

  const blockedItems = items.filter(
    (item) => !item.in_stock || item.is_listed === false
  );
  const hasBlockedItems = blockedItems.length > 0;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate">
          Shop
        </p>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none tracking-[0.02em] text-onyx sm:text-5xl">
          Your cart
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-onyx-500">
          Review your cylinders, adjust quantities, and check out. You pay the
          rider in cash when the order arrives.
        </p>
      </header>

      {cartQuery.isPending && (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <Card key={index} className="p-4">
                <div className="flex gap-4">
                  <Skeleton className="h-20 w-20 rounded-[6px]" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-9 w-28" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <Skeleton className="h-56 w-full rounded-card" />
        </div>
      )}

      {cartQuery.isError && (
        <Card className="p-6 text-center sm:p-8">
          <AlertTriangle className="mx-auto h-8 w-8 text-rust" aria-hidden="true" />
          <h2 className="mt-3 font-display text-2xl uppercase tracking-wide text-onyx">
            Couldn&apos;t load your cart
          </h2>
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
      )}

      {cartQuery.isSuccess && items.length === 0 && (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add a cylinder from the shop and it will show up here, ready for checkout."
          actionLabel="Browse cylinders"
          onAction={() => navigate('/shop')}
        />
      )}

      {cartQuery.isSuccess && items.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-3">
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
                  Some items no longer have enough stock. Remove or reduce{' '}
                  {blockedItems.length === 1 ? 'that item' : 'those items'} before
                  checking out.
                </p>
              </div>
            )}

            {items.map((item) => (
              <CartRow
                key={item.id}
                item={item}
                onQuantityChange={(target, quantity) =>
                  updateMutation.mutate({ itemId: target.id, quantity })
                }
                onSwapToggle={(target, nextSwap) =>
                  updateMutation.mutate({ itemId: target.id, swap: nextSwap })
                }
                onRemove={setRemoveTarget}
                updating={
                  updateMutation.isPending &&
                  updateMutation.variables?.itemId === item.id
                }
              />
            ))}

            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate underline underline-offset-4 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Continue shopping
            </Link>
          </div>

          {/* Summary */}
          <aside className="lg:sticky lg:top-24">
            <Card className="overflow-hidden">
              <div className="border-b border-onyx/5 p-4 sm:p-5">
                <h2 className="font-display text-xl uppercase tracking-wide text-onyx">
                  Order summary
                </h2>
                <p className="mt-0.5 text-xs text-onyx-400">
                  {cart.item_count}{' '}
                  {cart.item_count === 1 ? 'cylinder' : 'cylinders'} in cart
                </p>
              </div>

              <div className="space-y-3 p-4 sm:p-5">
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
                    Added by the store
                  </span>
                </div>

                <div className="flex items-end justify-between border-t border-onyx/10 pt-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-onyx-400">
                    Total
                  </span>
                  <span className="font-display text-3xl leading-none tracking-wide text-onyx">
                    {formatMoney(cart.total_amount)}
                  </span>
                </div>

                <p className="text-[11px] leading-5 text-onyx-400">
                  Delivery fee, if any, is confirmed by the store with your order.
                  You pay everything in cash on delivery.
                </p>

                {hasBlockedItems ? (
                  <Button variant="primary" size="lg" fullWidth disabled>
                    Checkout unavailable
                  </Button>
                ) : (
                  <Button
                    variant="success"
                    size="lg"
                    fullWidth
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={() => navigate('/checkout')}
                  >
                    Check out ({cart.item_count})
                  </Button>
                )}

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-onyx-400">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-fern"
                    aria-hidden="true"
                  />
                  Cash on delivery · No online payment
                </p>
              </div>

              <div className="border-t border-onyx/5 bg-bone-50 p-4 text-xs leading-5 text-onyx-500 sm:p-5">
                <span className="mb-1 flex items-center gap-1.5 font-semibold text-onyx">
                  <Truck className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
                  Store delivery
                </span>
                A store rider delivers your order. Checkout includes every item
                in your cart.
              </div>
            </Card>
          </aside>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => removeMutation.mutate(removeTarget.id)}
        title="Remove this item?"
        message={
          removeTarget
            ? `${removeTarget.brand} ${removeTarget.size} will be removed from your cart.`
            : ''
        }
        confirmText="Remove item"
        cancelText="Keep it"
        variant="danger"
        loading={removeMutation.isPending}
      />
    </div>
  );
}

export default CartPage;
