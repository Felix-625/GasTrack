/**
 * W08 — Swap Sales (Walk-in Over-the-counter POS)
 *
 * Backed by POST /api/sales/swaps and GET /api/sales/swaps?date=.
 * Staff can quickly record an in-person cylinder swap:
 * 1. Lowers full cylinder inventory
 * 2. Raises empty cylinder inventory
 * 3. Records cash sales revenue
 */

import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  Calendar,
  CheckCircle2,
  Package,
  Plus,
  RefreshCcw,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Skeleton,
} from '@/components/ui';
import swapApi from '@/api/swaps';
import inventoryApi from '@/api/inventory';
import customerApi from '@/api/customers';
import { formatDateTime, formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';

const swapSaleSchema = z.object({
  product_id: z.coerce
    .number({
      required_error: 'Please choose a cylinder product',
      invalid_type_error: 'Please choose a cylinder product',
    })
    .positive('Please select a valid cylinder'),
  customer_id: z.preprocess(
    (val) => (!val || val === '' ? null : Number(val)),
    z.number().positive().nullable().optional()
  ),
  quantity: z.coerce
    .number({
      required_error: 'Quantity is required',
      invalid_type_error: 'Quantity must be a number',
    })
    .int('Quantity must be an integer')
    .positive('Quantity must be at least 1'),
  swap: z.boolean().default(true),
});

export function SwapSalePage() {
  const queryClient = useQueryClient();
  const todayDate = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayDate);

  // 1. Fetch live inventory to populate cylinder selector & check available stock
  const { data: inventory = [], isLoading: inventoryLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => inventoryApi.getAll(),
  });

  // 2. Fetch existing customers for the customer dropdown
  const { data: customers = [] } = useQuery({
    queryKey: ['customers', 'all_for_swap'],
    queryFn: () => customerApi.search(''),
  });

  // 3. Fetch swap sales history for the selected date
  const {
    data: swapData,
    isLoading: salesLoading,
    refetch: refetchSales,
    isFetching: salesFetching,
  } = useQuery({
    queryKey: ['swap_sales', selectedDate],
    queryFn: () => swapApi.getAll(selectedDate),
  });

  // Safely extract sales array (handles both array and { sales: [...], total_revenue } shapes)
  const salesHistory = useMemo(() => {
    if (!swapData) return [];
    if (Array.isArray(swapData)) return swapData;
    if (Array.isArray(swapData.sales)) return swapData.sales;
    return [];
  }, [swapData]);

  // Total sales revenue for the selected day
  const totalSalesDay = useMemo(() => {
    if (swapData && typeof swapData.total_revenue === 'number') {
      return swapData.total_revenue;
    }
    return salesHistory.reduce(
      (sum, s) => sum + Number(s.total || 0),
      0
    );
  }, [swapData, salesHistory]);

  // Total cylinders swapped for the selected day
  const totalCylindersDay = useMemo(() => {
    return salesHistory.reduce(
      (sum, s) => sum + Number(s.quantity || 0),
      0
    );
  }, [salesHistory]);

  // 4. React Hook Form for POS entry
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(swapSaleSchema),
    defaultValues: {
      product_id: '',
      customer_id: '',
      quantity: 1,
      swap: true,
    },
  });

  const selectedProductId = watch('product_id');
  const quantityValue = watch('quantity') || 1;
  const swapValue = watch('swap') !== false;

  const chosenProduct = useMemo(() => {
    return inventory.find((p) => String(p.product_id) === String(selectedProductId));
  }, [inventory, selectedProductId]);

  const unitRefillPrice = chosenProduct ? Number(chosenProduct.price) : 0;
  const unitDepositPrice = chosenProduct ? Number(chosenProduct.deposit_price || 0) : 0;
  const effectiveUnitPrice = swapValue ? unitRefillPrice : unitRefillPrice + unitDepositPrice;
  const computedTotal = effectiveUnitPrice * Number(quantityValue || 0);
  const availableStock = chosenProduct ? Number(chosenProduct.full_qty) : 0;
  const isOutOfStock = chosenProduct && availableStock < Number(quantityValue || 0);

  // 5. Submit Swap Sale Mutation
  const saleMutation = useMutation({
    mutationFn: (payload) => swapApi.create(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['swap_sales'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(
        variables.swap
          ? 'Swap sale completed! Full stock deducted and empty tank added to inventory.'
          : 'New cylinder sale completed! Full stock deducted with deposit fee included.'
      );
      reset({
        product_id: '',
        customer_id: '',
        quantity: 1,
        swap: true,
      });
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to record cylinder sale.'));
    },
  });

  const onSubmit = (values) => {
    const payload = {
      product_id: Number(values.product_id),
      quantity: Number(values.quantity),
      customer_id: values.customer_id ? Number(values.customer_id) : null,
      swap: Boolean(values.swap),
    };
    saleMutation.mutate(payload);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            Walk-in Counter Sale (POS)
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Record over-the-counter sales: swap full cylinder for customer's empty tank, or sell a new cylinder package with deposit.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchSales()}
            disabled={salesFetching}
            className="flex items-center gap-1.5"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${salesFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Fast POS Checkout Form */}
        <Card className="p-4 sm:p-5 lg:col-span-5 xl:col-span-4 border-onyx/20 shadow-md">
          <div className="flex items-center gap-2 border-b border-onyx/10 pb-3">
            <RefreshCcw className="h-4 w-4 text-fern" aria-hidden="true" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-onyx">
              New Over-the-Counter Sale
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            {/* Swap vs New Cylinder Toggle Switch */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1.5">
                Transaction Type <span className="text-rust">*</span>
              </label>
              <div className="grid grid-cols-2 gap-1 rounded-[8px] bg-bone-200/80 p-1 border border-onyx/10">
                <button
                  type="button"
                  onClick={() => setValue('swap', true)}
                  className={`flex flex-col items-center justify-center rounded-[6px] py-2 px-2.5 text-xs font-bold transition-all ${
                    swapValue
                      ? 'bg-white text-onyx shadow-xs ring-1 ring-onyx/10'
                      : 'text-onyx-500 hover:text-onyx hover:bg-white/50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <RefreshCcw className="h-3.5 w-3.5 text-fern" />
                    <span>Cylinder Swap</span>
                  </span>
                  <span className="text-[10px] font-normal text-onyx-500 mt-0.5">
                    Refill (With empty tank)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setValue('swap', false)}
                  className={`flex flex-col items-center justify-center rounded-[6px] py-2 px-2.5 text-xs font-bold transition-all ${
                    !swapValue
                      ? 'bg-white text-onyx shadow-xs ring-1 ring-onyx/10'
                      : 'text-onyx-500 hover:text-onyx hover:bg-white/50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-slate" />
                    <span>New Cylinder</span>
                  </span>
                  <span className="text-[10px] font-normal text-onyx-500 mt-0.5">
                    Refill + Cylinder Deposit
                  </span>
                </button>
              </div>
            </div>

            {/* Cylinder Picker */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
                Select Cylinder <span className="text-rust">*</span>
              </label>
              <select
                {...register('product_id')}
                className="w-full rounded-[6px] border border-onyx/20 bg-white px-3 py-2 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
              >
                <option value="">-- Choose Cylinder --</option>
                {inventory.map((prod) => (
                  <option
                    key={prod.product_id}
                    value={prod.product_id}
                    disabled={Number(prod.full_qty) <= 0}
                  >
                    {prod.brand} {prod.size} — Refill: {formatMoney(prod.price)}
                    {Number(prod.deposit_price) > 0 ? ` | Deposit: ${formatMoney(prod.deposit_price)}` : ''} (
                    {prod.full_qty} full in stock)
                  </option>
                ))}
              </select>
              {errors.product_id && (
                <p className="mt-1 text-xs text-rust font-semibold">
                  {errors.product_id.message}
                </p>
              )}
            </div>

            {/* Non-swap Deposit Notice */}
            {!swapValue && chosenProduct && (
              <div className="rounded-[6px] border border-slate/30 bg-slate/5 p-2.5 text-xs text-slate">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-slate" />
                    <span>Cylinder Deposit Fee</span>
                  </span>
                  <span className="text-sm font-heading">
                    {formatMoney(unitDepositPrice)} / unit
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-4 text-onyx-600">
                  Customer has no empty cylinder to return. Deposit fee is included and empty inventory is not increased.
                </p>
              </div>
            )}

            {/* Customer Picker (Optional) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
                Customer (Optional)
              </label>
              <select
                {...register('customer_id')}
                className="w-full rounded-[6px] border border-onyx/20 bg-white px-3 py-2 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
              >
                <option value="">Walk-in Customer (Anonymous)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name} ({c.contact_number})
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
                Quantity <span className="text-rust">*</span>
              </label>
              <Input
                type="number"
                min="1"
                max={availableStock > 0 ? availableStock : 99}
                {...register('quantity')}
                error={errors.quantity?.message}
                placeholder="1"
              />
              {chosenProduct && (
                <p className="mt-1 text-[11px] text-onyx-500">
                  Available in store: <strong>{availableStock}</strong> full cylinder(s)
                </p>
              )}
            </div>

            {/* Price Breakdown Box */}
            <div className="rounded-[6px] bg-bone-100 p-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-onyx-600">
                <span>Unit Refill Price:</span>
                <span className="font-semibold text-onyx">
                  {formatMoney(unitRefillPrice)}
                </span>
              </div>
              {!swapValue ? (
                <div className="flex justify-between text-slate font-medium">
                  <span>Cylinder Deposit Fee:</span>
                  <span className="font-semibold tabular-nums">
                    +{formatMoney(unitDepositPrice)} each
                  </span>
                </div>
              ) : (
                <div className="flex justify-between text-onyx-400 text-[11px]">
                  <span>Cylinder Deposit Fee:</span>
                  <span className="italic">Waived (Cylinder Swapped)</span>
                </div>
              )}
              <div className="flex justify-between text-onyx-600">
                <span>Quantity:</span>
                <span className="font-semibold text-onyx">{quantityValue}</span>
              </div>
              <div className="border-t border-onyx/10 pt-1.5 flex justify-between items-baseline font-bold">
                <span className="text-onyx uppercase tracking-wider text-[11px]">
                  Total Cash Due:
                </span>
                <span className="font-heading text-xl text-fern">
                  {formatMoney(computedTotal)}
                </span>
              </div>
            </div>

            {isOutOfStock && (
              <div className="rounded-[6px] bg-rust/10 p-2.5 text-xs text-rust font-semibold">
                Insufficient stock! Available: {availableStock}, requested: {quantityValue}.
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              disabled={
                isSubmitting ||
                saleMutation.isPending ||
                !selectedProductId ||
                isOutOfStock
              }
              className="w-full justify-center bg-fern text-white hover:bg-fern-700 font-bold py-2.5"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {saleMutation.isPending
                  ? 'Processing...'
                  : swapValue
                  ? 'Complete Swap Sale'
                  : 'Complete New Cylinder Sale'}
              </span>
            </Button>
          </form>
        </Card>

        {/* Right Column: Today's Sales Log */}
        <div className="space-y-4 lg:col-span-7 xl:col-span-8">
          {/* Summary Banner & Date Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-card bg-white p-4 border border-onyx/10 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-fern/15 text-fern">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-onyx-500">
                  Total Counter Sales
                </span>
                <div className="font-heading text-2xl font-bold text-onyx">
                  {formatMoney(totalSalesDay)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-onyx-600">
                Filter Date:
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-[6px] border border-onyx/20 bg-white px-2.5 py-1 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
              />
            </div>
          </div>

          {/* Sales History Table */}
          <Card className="overflow-hidden">
            <div className="border-b border-onyx/10 p-3.5 bg-white flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-onyx">
                Counter Transactions ({salesHistory.length})
              </h3>
              <span className="text-xs text-onyx-500">
                {totalCylindersDay} cylinder(s) sold
              </span>
            </div>

            {salesLoading ? (
              <div className="p-4 space-y-3">
                <Skeleton className="h-10 w-full rounded" />
                <Skeleton className="h-10 w-full rounded" />
              </div>
            ) : salesHistory.length === 0 ? (
              <div className="py-12 text-center text-xs text-onyx-500">
                <Package className="mx-auto h-8 w-8 text-onyx-300 mb-2" />
                No swap sales recorded for this date.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-onyx/10 bg-bone-100/60 uppercase tracking-wider text-[11px] font-bold text-onyx-600">
                    <tr>
                      <th className="px-4 py-2.5">Time</th>
                      <th className="px-4 py-2.5">Cylinder</th>
                      <th className="px-4 py-2.5">Customer</th>
                      <th className="px-4 py-2.5 text-center">Qty</th>
                      <th className="px-4 py-2.5 text-right">Total</th>
                      <th className="px-4 py-2.5 text-right">Staff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-onyx/5">
                    {salesHistory.map((sale) => (
                      <tr key={sale.id} className="hover:bg-bone-100/30 transition-colors">
                        <td className="px-4 py-2.5 text-onyx-600">
                          {formatDateTime(sale.created_at)}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-onyx">
                          <div>
                            {sale.product_brand || sale.brand} {sale.product_size || sale.size}
                          </div>
                          <div className="mt-0.5">
                            {sale.swap !== false ? (
                              <span className="inline-flex items-center rounded bg-honey/20 px-1.5 py-0.5 text-[10px] font-semibold text-onyx">
                                Swap (Refill)
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded bg-slate/15 px-1.5 py-0.5 text-[10px] font-semibold text-slate">
                                New Tank (+Deposit)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-onyx-700">
                          {sale.customer_name || 'Walk-in'}
                        </td>
                        <td className="px-4 py-2.5 text-center font-bold text-onyx">
                          {sale.quantity}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-fern">
                          {formatMoney(sale.total)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-[11px] text-onyx-500">
                          {sale.recorded_by_username || sale.recorded_by_name || 'Staff'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export default SwapSalePage;
