/**
 * W13 — Product Catalog Management
 *
 * Backed by GET /api/products, POST /api/products, and PUT /api/products/:id.
 * Staff and owner can add new LPG cylinder sizes, adjust prices, toggle public
 * listing, change safety thresholds, and upload product photos.
 */

import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  Check,
  Edit2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Package,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Skeleton,
} from '@/components/ui';
import { ProductImage } from '@/components/shared/ProductImage';
import productApi from '@/api/products';
import { formatMoney } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';

const productSchema = z.object({
  brand: z.string().trim().min(1, 'Brand is required').max(50),
  size: z.string().trim().min(1, 'Size is required').max(20),
  price: z.coerce
    .number({
      required_error: 'Price is required',
      invalid_type_error: 'Price must be a number',
    })
    .positive('Price must be greater than zero'),
  deposit_price: z.coerce
    .number({
      invalid_type_error: 'Deposit price must be a number',
    })
    .min(0, 'Deposit price cannot be negative')
    .default(0),
  min_stock: z.coerce
    .number({
      required_error: 'Minimum stock is required',
      invalid_type_error: 'Minimum stock must be a number',
    })
    .int('Must be an integer')
    .min(0, 'Minimum stock cannot be negative'),
  is_listed: z.boolean().default(true),
});

export function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  // 1. Fetch all products (staff/owner view includes is_listed false & stock)
  const {
    data: products = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['products', 'all'],
    queryFn: () => productApi.getAll(),
  });

  // 2. React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      brand: '',
      size: '',
      price: '',
      deposit_price: 0,
      min_stock: 5,
      is_listed: true,
    },
  });

  const isListedValue = watch('is_listed');

  // 3. Create / Update Mutation
  const saveMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const formData = new FormData();
      formData.append('brand', data.brand);
      formData.append('size', data.size);
      formData.append('price', String(data.price));
      formData.append('deposit_price', String(data.deposit_price ?? 0));
      formData.append('min_stock', String(data.min_stock));
      formData.append('is_listed', String(data.is_listed));
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      if (id) {
        return productApi.update(id, formData);
      }
      return productApi.create(formData);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast.success(
        variables.id
          ? 'Product updated successfully!'
          : 'New product added to catalog!'
      );
      closeModal();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to save product.'));
    },
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setPhotoFile(null);
    reset({
      brand: '',
      size: '',
      price: '',
      deposit_price: 0,
      min_stock: 5,
      is_listed: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setPhotoFile(null);
    reset({
      brand: prod.brand,
      size: prod.size,
      price: prod.price,
      deposit_price: prod.deposit_price ?? 0,
      min_stock: prod.min_stock ?? 5,
      is_listed: prod.is_listed !== false,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setPhotoFile(null);
    reset();
  };

  const onSubmit = (values) => {
    saveMutation.mutate({
      id: editingProduct?.id,
      data: values,
    });
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = search.toLowerCase();
      return (
        p.brand?.toLowerCase().includes(q) || p.size?.toLowerCase().includes(q)
      );
    });
  }, [products, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            Product Catalog
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Manage LPG cylinder inventory models, pricing, public visibility, and photos.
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
            onClick={openAddModal}
            className="flex items-center gap-1.5 bg-fern text-white hover:bg-fern-700 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Product</span>
          </Button>
        </div>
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
            placeholder="Search by brand or size..."
            className="w-full rounded-[6px] border border-onyx/20 bg-white py-1.5 pl-9 pr-3 text-xs text-onyx placeholder:text-onyx-400 focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
          />
        </div>
      </Card>

      {/* Products Table */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full rounded" />
          <Skeleton className="h-14 w-full rounded" />
          <Skeleton className="h-14 w-full rounded" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products found"
          description="Click 'Add Product' above to create your first cylinder listing."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-onyx/10 bg-bone-100/60 uppercase tracking-wider text-[11px] font-bold text-onyx-600">
                <tr>
                  <th className="px-4 py-3">Photo</th>
                  <th className="px-4 py-3">Brand & Size</th>
                  <th className="px-4 py-3">Refill Price</th>
                  <th className="px-4 py-3">Deposit Fee</th>
                  <th className="px-4 py-3 text-center">Safety Min</th>
                  <th className="px-4 py-3 text-center">Shop Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-onyx/5">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-bone-100/30 transition-colors">
                    <td className="px-4 py-2.5">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[6px] border border-onyx/10 bg-bone-100">
                        <ProductImage
                          src={p.photo_url}
                          alt={`${p.brand} ${p.size}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </td>

                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-onyx">
                        {p.brand} {p.size}
                      </div>
                      <div className="text-[11px] text-onyx-500">ID #{p.id}</div>
                    </td>

                    <td className="px-4 py-2.5 font-bold text-onyx">
                      {formatMoney(p.price)}
                    </td>

                    <td className="px-4 py-2.5 font-medium text-onyx-600">
                      {formatMoney(p.deposit_price || 0)}
                    </td>

                    <td className="px-4 py-2.5 text-center text-onyx-600 font-medium">
                      {p.min_stock ?? 5} units
                    </td>

                    <td className="px-4 py-2.5 text-center">
                      {p.is_listed !== false ? (
                        <span className="inline-flex items-center gap-1 rounded bg-fern/10 px-2 py-0.5 text-[11px] font-semibold text-fern">
                          <Eye className="h-3 w-3" />
                          Listed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-onyx/10 px-2 py-0.5 text-[11px] font-semibold text-onyx-600">
                          <EyeOff className="h-3 w-3" />
                          Hidden
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-2.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(p)}
                        className="px-2.5 py-1 text-xs inline-flex items-center gap-1"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>Edit</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        open={isModalOpen}
        onClose={closeModal}
        title={editingProduct ? 'Edit Product' : 'Add New Cylinder'}
        description="Configure specifications, retail pricing, minimum inventory alerts, and cylinder image."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
                Brand <span className="text-rust">*</span>
              </label>
              <Input
                {...register('brand')}
                error={errors.brand?.message}
                placeholder="e.g. Solane, Petron Gasul"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
                Size <span className="text-rust">*</span>
              </label>
              <Input
                {...register('size')}
                error={errors.size?.message}
                placeholder="e.g. 11kg, 2.7kg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
                Refill Price (PHP) <span className="text-rust">*</span>
              </label>
              <Input
                type="number"
                step="0.01"
                min="1"
                {...register('price')}
                error={errors.price?.message}
                placeholder="e.g. 1335.00"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
                Cylinder Deposit (PHP) <span className="text-rust">*</span>
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                {...register('deposit_price')}
                error={errors.deposit_price?.message}
                placeholder="e.g. 1400.00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
                Min Stock Alert Level <span className="text-rust">*</span>
              </label>
              <Input
                type="number"
                min="0"
                {...register('min_stock')}
                error={errors.min_stock?.message}
                placeholder="e.g. 5"
              />
            </div>
          </div>

          {/* Photo File Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Product Photo (JPG/PNG, Max 2MB)
            </label>
            <input
              type="file"
              accept="image/png, image/jpeg, image/jpg"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-onyx file:mr-3 file:py-1.5 file:px-3 file:rounded-[4px] file:border-0 file:text-xs file:font-semibold file:bg-onyx file:text-bone hover:file:bg-onyx-800 cursor-pointer"
            />
            {editingProduct?.photo_url && !photoFile && (
              <p className="mt-1 text-[11px] text-onyx-500">
                Current photo uploaded. Choose a file above to replace it.
              </p>
            )}
          </div>

          {/* Is Listed Checkbox */}
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-onyx pt-1">
            <input
              type="checkbox"
              checked={isListedValue}
              onChange={(e) => setValue('is_listed', e.target.checked)}
              className="h-4 w-4 rounded border-onyx/30 text-onyx focus:ring-honey"
            />
            <span>List this product for customers in the online shop</span>
          </label>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-onyx/10">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting || saveMutation.isPending}
              className="bg-fern text-white hover:bg-fern-700 font-bold"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save Product'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default ProductsPage;
