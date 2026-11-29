/**
 * W09 — Order Queue & Dispatch Console
 *
 * Backed by GET /api/orders, PUT /api/orders/:id/confirm,
 * PUT /api/orders/:id/assign, PUT /api/orders/:id/status, and POST /api/orders.
 * Staff and owner manage the fulfillment lifecycle:
 * 1. Review pending orders & set delivery fees.
 * 2. Assign delivery riders.
 * 3. Encode phone orders.
 * 4. Cancel unfulfillable orders.
 */

import React, { useMemo, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Filter,
  Package,
  Phone,
  PhoneCall,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Truck,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Skeleton,
} from '@/components/ui';
import orderApi from '@/api/orders';
import userApi from '@/api/users';
import customerApi from '@/api/customers';
import productApi from '@/api/products';
import { formatDateTime, formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';
import { getOrderStatusLabel } from './orderStatus';

const phoneOrderSchema = z.object({
  customer_id: z.coerce
    .number({
      required_error: 'Please select a customer',
      invalid_type_error: 'Please select a customer',
    })
    .positive('Customer is required'),
  delivery_address: z
    .string()
    .trim()
    .min(3, 'Delivery address is required'),
  delivery_fee: z.coerce
    .number({ invalid_type_error: 'Delivery fee must be a number' })
    .min(0, 'Delivery fee cannot be negative')
    .default(0),
  items: z
    .array(
      z.object({
        product_id: z.coerce
          .number({ required_error: 'Select product' })
          .positive('Select product'),
        quantity: z.coerce
          .number({ required_error: 'Qty required' })
          .int()
          .positive('Min 1'),
        swap: z.boolean().default(true),
      })
    )
    .min(1, 'Add at least one cylinder item'),
});

export function OrderQueuePage() {
  const queryClient = useQueryClient();
  const location = useLocation();

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Modals state
  const [isEncodeModalOpen, setIsEncodeModalOpen] = useState(false);
  const [confirmingOrder, setConfirmingOrder] = useState(null);
  const [assigningOrder, setAssigningOrder] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(null);

  const [deliveryFeeInput, setDeliveryFeeInput] = useState('50');
  const [selectedRiderId, setSelectedRiderId] = useState('');

  // Auto-open Encode modal if navigated with ?action=new
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'new') {
      setIsEncodeModalOpen(true);
    }
  }, [location.search]);

  // 1. Fetch Orders
  const {
    data: orders = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['orders', 'all'],
    queryFn: () => orderApi.getAll(),
    refetchInterval: 30000,
  });

  // 2. Fetch Active Riders for Assignment
  const { data: riders = [] } = useQuery({
    queryKey: ['users', 'riders'],
    queryFn: () => userApi.getRiders(),
  });

  // 3. Fetch Customers & Products for Phone Order encoding
  const { data: customers = [] } = useQuery({
    queryKey: ['customers', 'all_for_order'],
    queryFn: () => customerApi.search(''),
    enabled: isEncodeModalOpen,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products', 'all_for_order'],
    queryFn: () => productApi.getAll(),
    enabled: isEncodeModalOpen,
  });

  // 4. Phone Order Form
  const {
    register,
    control,
    handleSubmit,
    reset: resetPhoneOrder,
    watch,
    setValue,
    formState: { errors: formErrors, isSubmitting: isSubmittingPhoneOrder },
  } = useForm({
    resolver: zodResolver(phoneOrderSchema),
    defaultValues: {
      customer_id: '',
      delivery_address: '',
      delivery_fee: 50,
      items: [{ product_id: '', quantity: 1, swap: true }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const selectedCustomerId = watch('customer_id');
  useEffect(() => {
    if (selectedCustomerId) {
      const match = customers.find((c) => String(c.id) === String(selectedCustomerId));
      if (match?.address) {
        setValue('delivery_address', match.address);
      }
    }
  }, [selectedCustomerId, customers, setValue]);

  const watchedItems = watch('items') || [];
  const watchedDeliveryFee = watch('delivery_fee') || 0;

  const phoneOrderBreakdown = useMemo(() => {
    let refillSubtotal = 0;
    let depositTotal = 0;
    for (const it of watchedItems) {
      if (!it.product_id) continue;
      const prod = products.find((p) => String(p.id) === String(it.product_id));
      if (!prod) continue;
      const qty = Math.max(1, Number(it.quantity || 1));
      const refillPrice = Number(prod.price || 0);
      const depositPrice = it.swap ? 0 : Number(prod.deposit_price || 0);
      refillSubtotal += qty * refillPrice;
      depositTotal += qty * depositPrice;
    }
    const fee = Math.max(0, Number(watchedDeliveryFee || 0));
    return {
      refillSubtotal,
      depositTotal,
      deliveryFee: fee,
      grandTotal: refillSubtotal + depositTotal + fee,
    };
  }, [watchedItems, products, watchedDeliveryFee]);

  // 5. Mutations
  const confirmMutation = useMutation({
    mutationFn: ({ id, fee }) => orderApi.confirm(id, fee),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Order confirmed successfully!');
      setConfirmingOrder(null);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to confirm order.'));
    },
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, riderId }) => orderApi.assignRider(id, riderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Rider assigned successfully! Delivery dispatched.');
      setAssigningOrder(null);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to assign rider.'));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => orderApi.updateStatus(id, 'cancelled'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Order cancelled.');
      setCancellingOrder(null);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to cancel order.'));
    },
  });

  const encodeOrderMutation = useMutation({
    mutationFn: (payload) => orderApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Phone order encoded and queued successfully!');
      setIsEncodeModalOpen(false);
      resetPhoneOrder();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to encode order.'));
    },
  });

  const onSubmitPhoneOrder = (values) => {
    encodeOrderMutation.mutate({
      source: 'phone',
      customer_id: Number(values.customer_id),
      delivery_address: values.delivery_address,
      delivery_fee: Number(values.delivery_fee || 0),
      items: values.items.map((it) => ({
        product_id: Number(it.product_id),
        quantity: Number(it.quantity),
        swap: Boolean(it.swap),
      })),
    });
  };

  // Filter orders by search & status
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'all' ? true : order.status === statusFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        String(order.id).includes(q) ||
        order.customer_name?.toLowerCase().includes(q) ||
        order.delivery_address?.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, search]);

  const counts = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter((o) => o.status === 'pending').length,
      confirmed: orders.filter((o) => o.status === 'confirmed').length,
      out_for_delivery: orders.filter((o) => o.status === 'out_for_delivery').length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
    };
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            Order Queue & Dispatch
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Fulfill online & phone orders: confirm pricing, assign delivery riders, and track statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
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
            onClick={() => setIsEncodeModalOpen(true)}
            className="flex items-center gap-1.5 bg-fern text-white hover:bg-fern-700 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Encode Phone Order</span>
          </Button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex overflow-x-auto border-b border-onyx/10 gap-1 pb-px">
        {[
          { key: 'all', label: 'All Orders', count: counts.all },
          { key: 'pending', label: 'Pending Review', count: counts.pending, alert: counts.pending > 0 },
          { key: 'confirmed', label: 'Confirmed (Needs Rider)', count: counts.confirmed },
          { key: 'out_for_delivery', label: 'Out for Delivery', count: counts.out_for_delivery },
          { key: 'delivered', label: 'Delivered', count: counts.delivered },
          { key: 'cancelled', label: 'Cancelled', count: counts.cancelled },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
              statusFilter === tab.key
                ? 'border-honey text-onyx'
                : 'border-transparent text-onyx-500 hover:text-onyx'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                tab.alert
                  ? 'bg-honey text-onyx'
                  : statusFilter === tab.key
                  ? 'bg-onyx text-bone'
                  : 'bg-onyx/10 text-onyx-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <Card className="p-3.5">
        <div className="relative max-w-md">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-onyx-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, customer name, or address..."
            className="w-full rounded-[6px] border border-onyx/20 bg-white py-1.5 pl-9 pr-3 text-xs text-onyx placeholder:text-onyx-400 focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
          />
        </div>
      </Card>

      {/* Orders List */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full rounded" />
          <Skeleton className="h-28 w-full rounded" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description="There are no orders matching this filter."
        />
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const isPending = order.status === 'pending';
            const isConfirmed = order.status === 'confirmed';
            const isOutForDelivery = order.status === 'out_for_delivery';
            const isDelivered = order.status === 'delivered';
            const isCancelled = order.status === 'cancelled';

            return (
              <Card
                key={order.id}
                className={`p-4 transition-all ${
                  isPending
                    ? 'border-honey/60 shadow-xs ring-1 ring-honey/30'
                    : ''
                }`}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  {/* Order Meta & Customer Info */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-lg font-bold text-onyx">
                        #ORD-{String(order.id).padStart(4, '0')}
                      </span>
                      <Badge status={order.status}>
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                      <span className="rounded bg-onyx/5 px-2 py-0.5 text-[10px] font-semibold text-onyx-600 uppercase">
                        {order.source} order
                      </span>
                      <span className="text-xs text-onyx-500">
                        {formatDateTime(order.created_at)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-onyx">
                        {order.customer_name || 'Customer'}
                      </span>
                      {order.customer_contact && (
                        <a
                          href={`tel:${order.customer_contact}`}
                          className="inline-flex items-center gap-1 rounded bg-slate/10 px-2 py-0.5 font-semibold text-slate hover:bg-slate/20"
                        >
                          <PhoneCall className="h-3 w-3" />
                          <span>{order.customer_contact}</span>
                        </a>
                      )}
                      <span className="text-onyx-400">•</span>
                      <span className="text-onyx-600 truncate max-w-md">
                        {order.delivery_address}
                      </span>
                    </div>

                    {/* Order items list */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {order.items?.map((it) => (
                        <span
                          key={it.id}
                          className="inline-flex items-center gap-1 rounded bg-bone-100 px-2 py-0.5 text-[11px] font-medium text-onyx"
                        >
                          <strong>{it.quantity}x</strong> {it.brand} {it.size}
                          {it.swap ? (
                            <span className="text-honey-700 font-semibold">(Swap)</span>
                          ) : (
                            <span className="text-slate font-semibold">
                              (New +{formatMoney(it.deposit_price)} dep)
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Rider Assignment & Pricing */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:self-center">
                    <div className="text-left sm:text-right">
                      <div className="text-[11px] text-onyx-500">
                        Fee: {formatMoney(order.delivery_fee)}
                      </div>
                      <div className="font-heading text-xl font-bold text-onyx">
                        {formatMoney(order.total)}
                      </div>
                      <div className="text-[11px] text-onyx-600">
                        Rider:{' '}
                        {order.rider_name ? (
                          <strong className="text-slate">{order.rider_name}</strong>
                        ) : (
                          <span className="italic text-onyx-400">Unassigned</span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      {isPending && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            className="bg-fern text-white hover:bg-fern-700 font-bold"
                            onClick={() => {
                              setConfirmingOrder(order);
                              setDeliveryFeeInput(String(order.delivery_fee || 50));
                            }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Confirm Order</span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            className="text-rust border-rust hover:bg-rust/10"
                            onClick={() => setCancellingOrder(order)}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Cancel</span>
                          </Button>
                        </>
                      )}

                      {isConfirmed && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            className="bg-slate text-white hover:bg-slate-700 font-bold"
                            onClick={() => {
                              setAssigningOrder(order);
                              setSelectedRiderId(String(order.rider_id || ''));
                            }}
                          >
                            <Truck className="h-3.5 w-3.5" />
                            <span>
                              {order.rider_id ? 'Reassign Rider' : 'Assign Rider'}
                            </span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            className="text-rust border-rust hover:bg-rust/10"
                            onClick={() => setCancellingOrder(order)}
                          >
                            <span>Cancel</span>
                          </Button>
                        </>
                      )}

                      {isOutForDelivery && (
                        <div className="inline-flex items-center gap-1.5 rounded bg-slate/10 px-3 py-1.5 text-xs font-semibold text-slate">
                          <Truck className="h-3.5 w-3.5" />
                          <span>Out for delivery by {order.rider_name}</span>
                        </div>
                      )}

                      {isDelivered && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-fern">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Delivered
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal 1: Confirm Order & Set Delivery Fee */}
      <Modal
        open={Boolean(confirmingOrder)}
        onClose={() => setConfirmingOrder(null)}
        title={`Confirm Order #ORD-${String(confirmingOrder?.id || '').padStart(4, '0')}`}
        description="Verify delivery fee before confirming this customer order."
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Delivery Fee (PHP)
            </label>
            <Input
              type="number"
              min="0"
              step="1"
              value={deliveryFeeInput}
              onChange={(e) => setDeliveryFeeInput(e.target.value)}
            />
            <p className="mt-1 text-[11px] text-onyx-500">
              Items Subtotal: {formatMoney((confirmingOrder?.total || 0) - (confirmingOrder?.delivery_fee || 0))}
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-onyx/10">
            <Button variant="outline" onClick={() => setConfirmingOrder(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="bg-fern text-white hover:bg-fern-700 font-bold"
              disabled={confirmMutation.isPending}
              onClick={() => {
                confirmMutation.mutate({
                  id: confirmingOrder.id,
                  fee: Number(deliveryFeeInput || 0),
                });
              }}
            >
              {confirmMutation.isPending ? 'Confirming...' : 'Confirm Order'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal 2: Assign Rider */}
      <Modal
        open={Boolean(assigningOrder)}
        onClose={() => setAssigningOrder(null)}
        title={`Assign Delivery Rider for #ORD-${String(assigningOrder?.id || '').padStart(4, '0')}`}
        description="Choose an active delivery rider to pick up and deliver this order."
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Select Rider <span className="text-rust">*</span>
            </label>
            <select
              value={selectedRiderId}
              onChange={(e) => setSelectedRiderId(e.target.value)}
              className="w-full rounded-[6px] border border-onyx/20 bg-white px-3 py-2 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
            >
              <option value="">-- Choose Active Rider --</option>
              {riders.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.full_name} (@{r.username})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-onyx/10">
            <Button variant="outline" onClick={() => setAssigningOrder(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="bg-slate text-white hover:bg-slate-700 font-bold"
              disabled={assignMutation.isPending || !selectedRiderId}
              onClick={() => {
                assignMutation.mutate({
                  id: assigningOrder.id,
                  riderId: selectedRiderId,
                });
              }}
            >
              {assignMutation.isPending ? 'Assigning...' : 'Dispatch to Rider'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal 3: Encode Phone Order */}
      <Modal
        open={isEncodeModalOpen}
        onClose={() => {
          setIsEncodeModalOpen(false);
          resetPhoneOrder();
        }}
        title="Encode Phone Order"
        description="Take an order over the phone from a customer and queue it for delivery."
      >
        <form onSubmit={handleSubmit(onSubmitPhoneOrder)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Customer <span className="text-rust">*</span>
            </label>
            <select
              {...register('customer_id')}
              className="w-full rounded-[6px] border border-onyx/20 bg-white px-3 py-2 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.contact_number})
                </option>
              ))}
            </select>
            {formErrors.customer_id && (
              <p className="mt-1 text-xs text-rust font-semibold">
                {formErrors.customer_id.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Delivery Address <span className="text-rust">*</span>
            </label>
            <Input
              {...register('delivery_address')}
              error={formErrors.delivery_address?.message}
              placeholder="e.g. 123 Rizal St, Makati"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Delivery Fee (PHP)
            </label>
            <Input
              type="number"
              min="0"
              {...register('delivery_fee')}
              error={formErrors.delivery_fee?.message}
            />
          </div>

          {/* Cylinder Items Subform */}
          <div className="space-y-2 border-t border-onyx/10 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-onyx-700">
                Cylinders Ordered
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-[11px] px-2 py-0.5"
                onClick={() =>
                  append({ product_id: '', quantity: 1, swap: true })
                }
              >
                + Add Cylinder
              </Button>
            </div>

            {fields.map((field, idx) => (
              <div
                key={field.id}
                className="flex items-center gap-2 rounded bg-bone-100 p-2 text-xs"
              >
                <select
                  {...register(`items.${idx}.product_id`)}
                  className="flex-1 rounded border border-onyx/20 bg-white px-2 py-1 text-xs text-onyx"
                >
                  <option value="">-- Select Cylinder --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} {p.size} (Refill: {formatMoney(p.price)}{Number(p.deposit_price) > 0 ? ` | Deposit: ${formatMoney(p.deposit_price)}` : ''})
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min="1"
                  {...register(`items.${idx}.quantity`)}
                  className="w-14 rounded border border-onyx/20 bg-white px-2 py-1 text-xs text-onyx text-center"
                  placeholder="Qty"
                />

                <label className="flex items-center gap-1 text-[11px] font-semibold text-onyx select-none">
                  <input
                    type="checkbox"
                    {...register(`items.${idx}.swap`)}
                    className="h-3.5 w-3.5 rounded"
                  />
                  <span>Swap</span>
                </label>

                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(idx)}
                    className="text-rust hover:text-rust-700 p-1"
                    title="Remove item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Estimated Total Breakdown */}
          <div className="rounded-[6px] border border-onyx/10 bg-bone-100/60 p-3 space-y-1 text-xs">
            <div className="flex justify-between text-onyx-600">
              <span>Refill Subtotal:</span>
              <span className="font-semibold tabular-nums">{formatMoney(phoneOrderBreakdown.refillSubtotal)}</span>
            </div>
            {phoneOrderBreakdown.depositTotal > 0 && (
              <div className="flex justify-between text-slate font-medium">
                <span>Cylinder Deposit Fee (Non-swap):</span>
                <span className="font-semibold tabular-nums">+{formatMoney(phoneOrderBreakdown.depositTotal)}</span>
              </div>
            )}
            <div className="flex justify-between text-onyx-600">
              <span>Delivery Fee:</span>
              <span className="font-semibold tabular-nums">+{formatMoney(phoneOrderBreakdown.deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t border-onyx/10 pt-1.5 font-bold text-onyx text-sm">
              <span>Estimated Order Total:</span>
              <span className="font-heading text-base">{formatMoney(phoneOrderBreakdown.grandTotal)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-onyx/10">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEncodeModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="bg-fern text-white hover:bg-fern-700 font-bold"
              disabled={isSubmittingPhoneOrder || encodeOrderMutation.isPending}
            >
              {encodeOrderMutation.isPending ? 'Queuing Order...' : 'Queue Order'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Dialog for Cancelling Order */}
      <ConfirmDialog
        open={Boolean(cancellingOrder)}
        title={`Cancel Order #ORD-${String(cancellingOrder?.id || '').padStart(4, '0')}`}
        description="Are you sure you want to cancel this order? This action cannot be undone."
        confirmText="Yes, Cancel Order"
        cancelText="Keep Order"
        confirmVariant="danger"
        loading={cancelMutation.isPending}
        onConfirm={() => cancelMutation.mutate(cancellingOrder.id)}
        onClose={() => setCancellingOrder(null)}
      />
    </div>
  );
}

export default OrderQueuePage;
