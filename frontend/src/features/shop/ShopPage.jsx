/**
 * W03 — Shop
 *
 * Customer product list backed by GET /api/products.
 * Search and size chips filter in the browser because the catalog is small;
 * adding to cart goes straight to POST /api/cart and refreshes the header badge.
 */

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { Badge, Button, Card, EmptyState, SkeletonCard } from '@/components/ui';
import { ProductImage } from '@/components/shared/ProductImage';
import heroCylinders from '@/assets/hero-cylinders-banner.jpg';
import productApi from '@/api/products';
import cartApi from '@/api/cart';
import { formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';
import { useAddToCart } from './useAddToCart';

const sizeValue = (size) => {
  const parsed = Number.parseFloat(String(size).replace(/[^\d.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
};

function ProductCard({ product, inCart, onAdd, adding }) {
  return (
    <Card
      hover
      className="group relative flex flex-col overflow-hidden focus-within:ring-2 focus-within:ring-honey"
    >
      {/* Stretched link keeps the whole card clickable without nesting buttons. */}
      <Link
        to={`/shop/${product.id}`}
        className="absolute inset-0 z-10 rounded-card focus:outline-none"
      >
        <span className="sr-only">
          View {product.brand} {product.size}
        </span>
      </Link>

      <div className="relative">
        <ProductImage
          src={product.photo_url}
          alt={`${product.brand} ${product.size} LPG cylinder`}
          className="aspect-[4/3] w-full"
        />

        <div className="absolute left-2.5 top-2.5">
          <Badge
            stockStatus={product.in_stock ? 'in_stock' : 'out_of_stock'}
            size="sm"
          >
            {product.in_stock ? 'In stock' : 'Out of stock'}
          </Badge>
        </div>

        <span
          className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full text-onyx transition-opacity ${
            inCart > 0 ? 'bg-honey opacity-100' : 'opacity-0'
          }`}
          aria-hidden={inCart === 0}
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
          {product.brand}
        </p>
        <h3 className="mt-0.5 font-display text-xl uppercase leading-none tracking-wide text-onyx">
          {product.size}
        </h3>

        <p className="mt-2 text-sm font-bold tabular-nums text-fern">
          {formatMoney(product.price)}
        </p>

        <p className="mt-1 min-h-[16px] text-[11px] font-medium text-onyx-400">
          {inCart > 0
            ? `${inCart} in your cart`
            : product.in_stock
              ? 'Cash on delivery'
              : 'Restocking soon'}
        </p>

        <div className="mt-auto pt-3">
          <Button
            variant={product.in_stock ? 'primary' : 'secondary'}
            size="sm"
            fullWidth
            icon={product.in_stock ? Plus : undefined}
            disabled={!product.in_stock}
            loading={adding}
            onClick={() => onAdd(product)}
            className="relative z-20"
          >
            {product.in_stock ? 'Add to cart' : 'Unavailable'}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function ShopPage() {
  const [search, setSearch] = useState('');
  const [activeSize, setActiveSize] = useState('all');

  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: productApi.getAll,
  });

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
  });

  const addToCart = useAddToCart();

  const products = useMemo(() => productsQuery.data || [], [productsQuery.data]);

  const sizes = useMemo(() => {
    const unique = [...new Set(products.map((product) => product.size))];
    return unique.sort((a, b) => sizeValue(a) - sizeValue(b));
  }, [products]);

  const cartCounts = useMemo(() => {
    const counts = new Map();
    (cartQuery.data?.items || []).forEach((item) => {
      counts.set(item.product_id, item.quantity);
    });
    return counts;
  }, [cartQuery.data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSize =
        activeSize === 'all' || product.size === activeSize;
      const matchesTerm =
        !term ||
        product.brand.toLowerCase().includes(term) ||
        product.size.toLowerCase().includes(term);

      return matchesSize && matchesTerm;
    });
  }, [products, search, activeSize]);

  const filtersActive = search.trim() !== '' || activeSize !== 'all';

  const clearFilters = () => {
    setSearch('');
    setActiveSize('all');
  };

  const handleAdd = (product) => {
    addToCart.mutate(
      { product_id: product.id, quantity: 1, swap: true },
      {
        onSuccess: () => {
          toast.success(`${product.brand} ${product.size} added to your cart`);
        },
        onError: (error) => {
          toast.error(
            getApiErrorMessage(error, 'Could not add this item. Please try again.')
          );
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner with Product Lineup */}
      <section className="relative overflow-hidden rounded-card bg-[#0D0D0D] text-bone flex flex-col md:flex-row md:items-stretch justify-between shadow-card">
        <div className="relative z-10 flex flex-col justify-center px-5 py-6 sm:px-7 sm:py-8 md:max-w-md lg:max-w-xl">
          <p className="inline-flex items-center gap-1.5 self-start rounded-full border border-honey/30 bg-honey/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-honey">
            <Truck className="h-3 w-3" aria-hidden="true" />
            Delivered by store riders
          </p>

          <h1 className="mt-3 font-display text-4xl uppercase leading-[0.95] tracking-[0.02em] sm:text-5xl">
            Find your cylinder
          </h1>

          <p className="mt-2 text-sm leading-6 text-bone/65">
            Order LPG online and pay cash when it arrives. Swap an empty tank or
            buy a new one.
          </p>

          <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-bone/50">
            <ShieldCheck className="h-3.5 w-3.5 text-honey" aria-hidden="true" />
            No online payment needed
          </p>
        </div>

        <div className="relative w-full md:w-[46%] lg:w-[42%] min-h-[170px] sm:min-h-[190px] md:min-h-[200px] shrink-0 overflow-hidden flex items-center justify-end bg-[#070707]">
          <img
            src={heroCylinders}
            alt="LPG cylinders lineup"
            className="h-full w-full object-cover object-right-bottom"
          />
        </div>
      </section>

      {/* Search and filters */}
      <section aria-label="Search and filters" className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-onyx-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search brand or size, e.g. 11 kg"
            aria-label="Search products by brand or size"
            className="h-11 w-full rounded-[6px] border border-onyx/15 bg-white pl-10 pr-10 text-sm text-onyx placeholder:text-onyx-400 transition-colors hover:border-onyx/30 focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[6px] text-onyx-400 transition-colors hover:bg-bone-100 hover:text-onyx focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveSize('all')}
            aria-pressed={activeSize === 'all'}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
              activeSize === 'all'
                ? 'border-onyx bg-onyx text-bone'
                : 'border-onyx/15 bg-white text-onyx-500 hover:border-onyx/30 hover:text-onyx'
            }`}
          >
            All sizes
          </button>

          {sizes.map((size) => {
            const active = activeSize === size;

            return (
              <button
                key={size}
                type="button"
                onClick={() => setActiveSize(size)}
                aria-pressed={active}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
                  active
                    ? 'border-onyx bg-onyx text-bone'
                    : 'border-onyx/15 bg-white text-onyx-500 hover:border-onyx/30 hover:text-onyx'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results */}
      <section aria-label="Products" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-onyx-400">
            {productsQuery.isPending
              ? 'Loading cylinders…'
              : `${filtered.length} ${filtered.length === 1 ? 'cylinder' : 'cylinders'}`}
          </p>

          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate underline underline-offset-4 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
            >
              Clear filters
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>

        {productsQuery.isPending && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        )}

        {productsQuery.isError && (
          <Card className="p-6 text-center sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rust/10 text-rust">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl uppercase tracking-wide text-onyx">
              We couldn&apos;t load the shop
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-onyx-500">
              {getApiErrorMessage(
                productsQuery.error,
                'Check that the GasTrack server is running, then try again.'
              )}
            </p>
            <Button
              variant="primary"
              icon={RefreshCw}
              className="mt-5"
              loading={productsQuery.isFetching}
              onClick={() => productsQuery.refetch()}
            >
              Try again
            </Button>
          </Card>
        )}

        {productsQuery.isSuccess && products.length === 0 && (
          <EmptyState
            icon={ShoppingBag}
            title="No cylinders yet"
            description="The store hasn't listed any products. Please check back soon."
            actionLabel="Refresh"
            onAction={() => productsQuery.refetch()}
          />
        )}

        {productsQuery.isSuccess && products.length > 0 && filtered.length === 0 && (
          <EmptyState
            icon={Search}
            title="No match"
            description="No cylinder matches that search or size. Try a different brand or clear the filters."
            actionLabel="Clear filters"
            onAction={clearFilters}
          />
        )}

        {productsQuery.isSuccess && filtered.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                inCart={cartCounts.get(product.id) || 0}
                onAdd={handleAdd}
                adding={
                  addToCart.isPending &&
                  addToCart.variables?.product_id === product.id
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ShopPage;
