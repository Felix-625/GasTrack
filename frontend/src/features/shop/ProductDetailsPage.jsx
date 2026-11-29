/**
 * W03A — Product details
 *
 * Large product view backed by GET /api/products/:id, with sibling sizes from
 * the same brand, swap preference, and quantity. "Order now" adds to the cart
 * and jumps straight to checkout.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  PackageX,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Skeleton,
} from '@/components/ui';
import { ProductImage } from '@/components/shared/ProductImage';
import { QuantityStepper } from '@/components/shared/QuantityStepper';
import productApi from '@/api/products';
import { formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';
import { useAddToCart } from './useAddToCart';

const sizeValue = (size) => {
  const parsed = Number.parseFloat(String(size).replace(/[^\d.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
};

function ProductSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
      <Skeleton className="aspect-square w-full rounded-card" />
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const productId = Number(id);

  const [quantity, setQuantity] = useState(1);
  const [swap, setSwap] = useState(true);

  const productQuery = useQuery({
    queryKey: ['product', productId],
    queryFn: () => productApi.getById(productId),
    enabled: Number.isInteger(productId) && productId > 0,
  });

  const catalogQuery = useQuery({
    queryKey: ['products'],
    queryFn: productApi.getAll,
  });

  const addToCart = useAddToCart();

  // A new size or a different product starts a fresh selection.
  useEffect(() => {
    setQuantity(1);
    setSwap(true);
  }, [productId]);

  const product = productQuery.data;

  const siblings = useMemo(() => {
    if (!product || !catalogQuery.data) return [];
    return catalogQuery.data
      .filter((item) => item.brand === product.brand)
      .sort((a, b) => sizeValue(a.size) - sizeValue(b.size));
  }, [product, catalogQuery.data]);

  const notFound =
    productQuery.isError && productQuery.error?.response?.status === 404;

  const handleAdd = async (goToCheckout = false) => {
    try {
      await addToCart.mutateAsync({
        product_id: product.id,
        quantity,
        swap,
      });

      if (goToCheckout) {
        navigate('/checkout');
        return;
      }

      toast.success(
        `${quantity} × ${product.brand} ${product.size} added to your cart`
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Could not add this item. Please try again.')
      );
    }
  };

  if (productQuery.isPending) {
    return (
      <div className="space-y-4">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-onyx-400 hover:text-onyx"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to shop
        </Link>
        <ProductSkeleton />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-lg py-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rust/10 text-rust">
          <PackageX className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-3xl uppercase tracking-wide text-onyx">
          Product not available
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-onyx-500">
          This cylinder may have been hidden or removed by the store. Browse the
          shop to see what is available today.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-[6px] bg-onyx px-4 text-sm font-medium text-bone transition-colors hover:bg-onyx-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2"
        >
          Back to shop
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  if (productQuery.isError) {
    return (
      <Card className="p-6 text-center sm:p-8">
        <AlertTriangle className="mx-auto h-8 w-8 text-rust" aria-hidden="true" />
        <h1 className="mt-3 font-display text-2xl uppercase tracking-wide text-onyx">
          Couldn&apos;t load this product
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-onyx-500">
          {getApiErrorMessage(productQuery.error)}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Button
            variant="primary"
            icon={RefreshCw}
            loading={productQuery.isFetching}
            onClick={() => productQuery.refetch()}
          >
            Try again
          </Button>
          <Button variant="secondary" onClick={() => navigate('/shop')}>
            Back to shop
          </Button>
        </div>
      </Card>
    );
  }

  if (!product) return null;

  const refillPrice = Number(product.price || 0);
  const depositFee = Number(product.deposit_price || 0);
  const effectiveUnitPrice = refillPrice + (swap ? 0 : depositFee);
  const lineTotal = effectiveUnitPrice * quantity;
  const adding = addToCart.isPending;

  return (
    <div className="space-y-5">
      <nav className="flex items-center gap-1.5 text-xs text-onyx-400">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1 font-semibold hover:text-onyx focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate">{product.brand}</span>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-onyx">{product.size}</span>
      </nav>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        {/* Image */}
        <div className="overflow-hidden rounded-card border border-onyx/10 bg-white shadow-soft">
          <ProductImage
            src={product.photo_url}
            alt={`${product.brand} ${product.size} LPG cylinder`}
            className="aspect-square w-full"
            iconClassName="h-12 w-12"
          />
        </div>

        {/* Details */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate">
              {product.brand}
            </p>
            <Badge
              stockStatus={product.in_stock ? 'in_stock' : 'out_of_stock'}
              size="sm"
            >
              {product.in_stock ? 'In stock' : 'Out of stock'}
            </Badge>
          </div>

          <h1 className="mt-1 font-display text-4xl uppercase leading-none tracking-[0.02em] text-onyx sm:text-5xl">
            {product.size} cylinder
          </h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <p className="font-display text-3xl leading-none tracking-wide text-fern">
              {formatMoney(effectiveUnitPrice)}
            </p>
            {!swap && depositFee > 0 && (
              <span className="text-xs font-medium text-onyx-600 bg-honey/15 border border-honey/30 rounded px-2 py-0.5">
                Refill {formatMoney(refillPrice)} + Deposit {formatMoney(depositFee)}
              </span>
            )}
            {swap && depositFee > 0 && (
              <span className="text-xs font-medium text-onyx-400">
                (Standard swap price)
              </span>
            )}
          </div>

          <p className="mt-3 max-w-md text-sm leading-6 text-onyx-500">
            {product.brand} LPG cylinder, delivered by a GasTrack rider. Pay cash
            when it arrives — no online payment needed.
          </p>

          {/* Sibling sizes */}
          {siblings.length > 1 && (
            <div className="mt-5">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
                Other {product.brand} sizes
              </p>
              <div className="flex flex-wrap gap-2">
                {siblings.map((sibling) => {
                  const isCurrent = sibling.id === product.id;

                  if (isCurrent) {
                    return (
                      <span
                        key={sibling.id}
                        aria-current="true"
                        className="rounded-full border border-onyx bg-onyx px-3.5 py-1.5 text-xs font-semibold text-bone"
                      >
                        {sibling.size}
                      </span>
                    );
                  }

                  if (!sibling.in_stock) {
                    return (
                      <span
                        key={sibling.id}
                        aria-disabled="true"
                        title="Out of stock"
                        className="cursor-not-allowed rounded-full border border-dashed border-onyx/20 px-3.5 py-1.5 text-xs font-semibold text-onyx-300"
                      >
                        {sibling.size}
                      </span>
                    );
                  }

                  return (
                    <Link
                      key={sibling.id}
                      to={`/shop/${sibling.id}`}
                      className="rounded-full border border-onyx/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-onyx-600 transition-colors hover:border-onyx/30 hover:text-onyx focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
                    >
                      {sibling.size}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Swap preference */}
          <div className="mt-5 rounded-card border border-onyx/10 bg-white p-4 shadow-soft">
            <button
              type="button"
              role="switch"
              aria-checked={swap}
              onClick={() => setSwap((current) => !current)}
              className="flex w-full items-start justify-between gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
            >
              <span className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    swap ? 'bg-honey/25 text-onyx' : 'bg-bone-200 text-onyx-400'
                  }`}
                >
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-onyx">
                    Swap an empty cylinder
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-onyx-500">
                    {swap
                      ? 'Return an empty tank to the rider upon delivery (Refill price only, no deposit).'
                      : `No empty tank to return — buying new cylinder (includes ${formatMoney(depositFee)} tank deposit for ${product.brand}).`}
                  </span>
                </span>
              </span>

              <span
                className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors ${
                  swap ? 'bg-fern' : 'bg-onyx-200'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    swap ? 'translate-x-[22px]' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          </div>

          {/* Quantity + actions */}
          <div className="mt-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
                  Quantity
                </p>
                <QuantityStepper
                  value={quantity}
                  onChange={setQuantity}
                  max={99}
                  disabled={!product.in_stock || adding}
                />
              </div>

              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
                  Total
                </p>
                <p className="font-display text-2xl tracking-wide text-onyx">
                  {formatMoney(lineTotal)}
                </p>
                {!swap && depositFee > 0 && (
                  <p className="text-[10px] font-medium text-onyx-500">
                    Includes {formatMoney(depositFee * quantity)} deposit
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button
                variant="secondary"
                size="lg"
                icon={ShoppingCart}
                fullWidth
                disabled={!product.in_stock || adding}
                loading={adding}
                onClick={() => handleAdd(false)}
              >
                Add to cart
              </Button>

              <Button
                variant="success"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                fullWidth
                disabled={!product.in_stock || adding}
                onClick={() => handleAdd(true)}
              >
                Order now
              </Button>
            </div>

            {!product.in_stock && (
              <p className="mt-2 text-center text-xs font-medium text-rust">
                This size is out of stock. Check the other sizes above.
              </p>
            )}
          </div>

          {/* Trust row */}
          <ul className="mt-5 grid gap-2 border-t border-onyx/10 pt-4 text-xs text-onyx-500 sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
              Delivered by store riders
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-fern"
                aria-hidden="true"
              />
              Cash on delivery
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailsPage;
