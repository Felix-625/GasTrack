/**
 * W06 — Inventory Management
 *
 * Backed by GET /api/inventory and POST /api/inventory/deliveries.
 * Staff and owner can view live full/empty cylinder counts, see low-stock flags,
 * and record incoming deliveries from suppliers.
 */

import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Filter,
  Package,
  Plus,
  RefreshCw,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
  Table,
} from '@/components/ui';
import inventoryApi from '@/api/inventory';
import { getApiErrorMessage } from '@/utils/errors';
import { formatMoney } from '@/utils/format';

const deliverySchema = z.object({
  product_id: z.coerce
    .number({
      required_error: 'Please select a cylinder',
      invalid_type_error: 'Please select a valid cylinder',
    })
    .positive('Please select a valid cylinder'),
  quantity: z.coerce
    .number({
      required_error: 'Quantity is required',
      invalid_type_error: 'Quantity must be a number',
    })
    .int('Quantity must be an integer')
    .positive('Quantity must be greater than zero'),
  delivery_date: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: 'Date must follow YYYY-MM-DD format',
    }),
});

export function InventoryPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [selectedProductForDelivery, setSelectedProductForDelivery] = useState(null);

  // 1. Fetch inventory
  const {
    data: items = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => inventoryApi.getAll(),
  });

  // 2. React Hook Form for supplier delivery
  const todayDate = new Date().toISOString().split('T')[0];
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      product_id: '',
      quantity: 10,
      delivery_date: todayDate,
    },
  });

  // 3. Record supplier delivery mutation
  const deliveryMutation = useMutation({
    mutationFn: (payload) => inventoryApi.recordDelivery(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(`Successfully recorded delivery of ${variables.quantity} cylinder(s)!`);
      setIsDeliveryModalOpen(false);
      reset();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to record supplier delivery.'));
    },
  });

  const onSubmitDelivery = (values) => {
    deliveryMutation.mutate({
      product_id: Number(values.product_id),
      quantity: Number(values.quantity),
      delivery_date: values.delivery_date ? values.delivery_date : undefined,
    });
  };

  const handleOpenDelivery = (product = null) => {
    if (product) {
      setValue('product_id', String(product.product_id));
      setSelectedProductForDelivery(product);
    } else {
      setSelectedProductForDelivery(null);
    }
    setIsDeliveryModalOpen(true);
  };

  // Filter items by search query and low stock checkbox
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.brand?.toLowerCase().includes(search.toLowerCase()) ||
        item.size?.toLowerCase().includes(search.toLowerCase());
      const matchesLowStock = filterLowStockOnly ? item.low_stock : true;
      return matchesSearch && matchesLowStock;
    });
  }, [items, search, filterLowStockOnly]);

  const totalFull = items.reduce((sum, i) => sum + Number(i.full_qty || 0), 0);
  const totalEmpty = items.reduce((sum, i) => sum + Number(i.empty_qty || 0), 0);
  const totalLowStock = items.filter((i) => i.low_stock).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            Inventory Management
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Monitor real-time full stock, empty return cylinders, and record supplier replenishments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5"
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
            onClick={() => handleOpenDelivery()}
            className="flex items-center gap-1.5 bg-fern text-white hover:bg-fern-700 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Record Delivery</span>
          </Button>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
            Total Full Cylinders
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-fern sm:text-3xl">
              {isLoading ? '—' : totalFull}
            </span>
            <span className="text-xs text-onyx-500">ready for sale/swap</span>
          </div>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
            Total Empty Cylinders
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-slate sm:text-3xl">
              {isLoading ? '—' : totalEmpty}
            </span>
            <span className="text-xs text-onyx-500">awaiting refilling</span>
          </div>
        </Card>

        <Card className={`p-4 ${totalLowStock > 0 ? 'border-rust/40 bg-rust/5' : ''}`}>
          <span className="text-xs font-bold uppercase tracking-wider text-onyx-500">
            Low Stock Alerts
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className={`font-heading text-2xl font-bold sm:text-3xl ${totalLowStock > 0 ? 'text-rust' : 'text-onyx'}`}>
              {isLoading ? '—' : totalLowStock}
            </span>
            <span className="text-xs text-onyx-500">items below safety threshold</span>
          </div>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-onyx-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by brand or size (e.g., Solane, 11kg)..."
              className="w-full rounded-[6px] border border-onyx/20 bg-white py-1.5 pl-9 pr-3 text-xs text-onyx placeholder:text-onyx-400 focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-onyx">
            <input
              type="checkbox"
              checked={filterLowStockOnly}
              onChange={(e) => setFilterLowStockOnly(e.target.checked)}
              className="h-4 w-4 rounded border-onyx/30 text-onyx focus:ring-honey"
            />
            <span>Show Low Stock Only</span>
          </label>
        </div>
      </Card>

      {/* Inventory Table */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full rounded" />
          <Skeleton className="h-12 w-full rounded" />
          <Skeleton className="h-12 w-full rounded" />
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="No cylinders found"
          description="Try adjusting your search or clear the low stock filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-onyx/10 bg-bone-100/60 uppercase tracking-wider text-[11px] font-bold text-onyx-600">
                <tr>
                  <th className="px-4 py-3">Product / Cylinder</th>
                  <th className="px-4 py-3">Unit Price</th>
                  <th className="px-4 py-3 text-center">Full Stock</th>
                  <th className="px-4 py-3 text-center">Empty Returns</th>
                  <th className="px-4 py-3 text-center">Safety Min</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-onyx/5">
                {filteredItems.map((item) => {
                  const isOut = Number(item.full_qty) === 0;
                  const isLow = Number(item.full_qty) < Number(item.min_stock);

                  return (
                    <tr
                      key={item.product_id}
                      className={`hover:bg-bone-100/30 transition-colors ${
                        isLow ? 'bg-rust/5' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-onyx">
                          {item.brand} {item.size}
                        </div>
                        <div className="text-[11px] text-onyx-500">
                          Product ID #{item.product_id}
                        </div>
                      </td>

                      <td className="px-4 py-3 font-medium text-onyx">
                        {formatMoney(item.price)}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-block font-heading text-lg font-bold ${
                            isOut
                              ? 'text-rust'
                              : isLow
                              ? 'text-honey-600'
                              : 'text-fern'
                          }`}
                        >
                          {item.full_qty}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span className="font-heading text-lg font-bold text-slate">
                          {item.empty_qty}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-center text-onyx-600 font-medium">
                        {item.min_stock}
                      </td>

                      <td className="px-4 py-3 text-center">
                        {isOut ? (
                          <Badge variant="out_of_stock">Out of Stock</Badge>
                        ) : isLow ? (
                          <Badge variant="low_stock">Low Stock</Badge>
                        ) : (
                          <Badge variant="in_stock">In Stock</Badge>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenDelivery(item)}
                          className="px-2.5 py-1 text-xs"
                        >
                          + Restock
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Record Supplier Delivery Modal */}
      <Modal
        open={isDeliveryModalOpen}
        onClose={() => {
          setIsDeliveryModalOpen(false);
          reset();
        }}
        title="Record Supplier Delivery"
        description="Add newly received full cylinders from the supplier into store inventory."
      >
        <form onSubmit={handleSubmit(onSubmitDelivery)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Select Cylinder <span className="text-rust">*</span>
            </label>
            <select
              {...register('product_id')}
              className="w-full rounded-[6px] border border-onyx/20 bg-white px-3 py-2 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
            >
              <option value="">-- Choose Cylinder --</option>
              {items.map((prod) => (
                <option key={prod.product_id} value={prod.product_id}>
                  {prod.brand} {prod.size} (Current: {prod.full_qty} full)
                </option>
              ))}
            </select>
            {errors.product_id && (
              <p className="mt-1 text-xs text-rust font-semibold">
                {errors.product_id.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Quantity Delivered <span className="text-rust">*</span>
            </label>
            <Input
              type="number"
              min="1"
              {...register('quantity')}
              error={errors.quantity?.message}
              placeholder="e.g. 20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Delivery Date
            </label>
            <Input
              type="date"
              {...register('delivery_date')}
              error={errors.delivery_date?.message}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-onyx/10">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeliveryModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting || deliveryMutation.isPending}
              className="bg-fern text-white hover:bg-fern-700 font-bold"
            >
              {deliveryMutation.isPending ? 'Recording...' : 'Confirm Delivery'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default InventoryPage;
