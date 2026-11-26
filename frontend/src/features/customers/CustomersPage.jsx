/**
 * W07 — Customer Management Directory
 *
 * Backed by GET /api/customers?q=, POST /api/customers, and PUT /api/customers/:id.
 * Staff and owner can search customers, register walk-in/phone customers,
 * and update delivery addresses and contact information.
 */

import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  Edit2,
  Phone,
  PhoneCall,
  Plus,
  RefreshCw,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Skeleton,
  Textarea,
} from '@/components/ui';
import customerApi from '@/api/customers';
import { formatDate } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';

const customerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(100, 'Full name cannot exceed 100 characters'),
  contact_number: z
    .string()
    .trim()
    .min(7, 'Contact number must be at least 7 digits')
    .max(20, 'Contact number cannot exceed 20 characters')
    .regex(/^[0-9+\-\s()]+$/, 'Use valid phone characters (+, -, digits)'),
  address: z
    .string()
    .trim()
    .min(3, 'Address is required')
    .max(255, 'Address cannot exceed 255 characters'),
});

export function CustomersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  // 1. Fetch customers with search query
  const {
    data: customers = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['customers', search],
    queryFn: () => customerApi.search(search),
  });

  // 2. React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      full_name: '',
      contact_number: '',
      address: '',
    },
  });

  // 3. Create / Update Mutation
  const saveMutation = useMutation({
    mutationFn: ({ id, data }) => {
      if (id) {
        return customerApi.update(id, data);
      }
      return customerApi.create(data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success(
        variables.id
          ? 'Customer details updated successfully!'
          : 'New customer registered successfully!'
      );
      closeModal();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to save customer profile.'));
    },
  });

  const openAddModal = () => {
    setEditingCustomer(null);
    reset({
      full_name: '',
      contact_number: '',
      address: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (cust) => {
    setEditingCustomer(cust);
    reset({
      full_name: cust.full_name,
      contact_number: cust.contact_number,
      address: cust.address,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(null);
    reset();
  };

  const onSubmit = (values) => {
    saveMutation.mutate({
      id: editingCustomer?.id,
      data: values,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            Customer Directory
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Manage customer records for walk-in shoppers, phone orders, and online account holders.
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
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Customer</span>
          </Button>
        </div>
      </div>

      {/* Search Input Card */}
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
            placeholder="Search by customer name or phone number..."
            className="w-full rounded-[6px] border border-onyx/20 bg-white py-1.5 pl-9 pr-3 text-xs text-onyx placeholder:text-onyx-400 focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
          />
        </div>
      </Card>

      {/* Customers Table */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full rounded" />
          <Skeleton className="h-14 w-full rounded" />
          <Skeleton className="h-14 w-full rounded" />
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customer records found"
          description={
            search
              ? 'No customers match your search query.'
              : "Click 'Add Customer' above to record your first walk-in or phone buyer."
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-onyx/10 bg-bone-100/60 uppercase tracking-wider text-[11px] font-bold text-onyx-600">
                <tr>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Contact Number</th>
                  <th className="px-4 py-3">Delivery Address</th>
                  <th className="px-4 py-3 text-center">Account Type</th>
                  <th className="px-4 py-3 text-center">Registered Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-onyx/5">
                {customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-bone-100/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-onyx">
                        {cust.full_name}
                      </div>
                      <div className="text-[11px] text-onyx-500">
                        Customer #{cust.id}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <a
                        href={`tel:${cust.contact_number}`}
                        className="inline-flex items-center gap-1.5 rounded-[4px] bg-slate/10 px-2 py-0.5 text-xs font-semibold text-slate transition-colors hover:bg-slate/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey"
                      >
                        <PhoneCall className="h-3 w-3" />
                        <span>{cust.contact_number}</span>
                      </a>
                    </td>

                    <td className="px-4 py-3 text-onyx-700 max-w-xs truncate">
                      {cust.address}
                    </td>

                    <td className="px-4 py-3 text-center">
                      {cust.user_id ? (
                        <span className="inline-flex items-center gap-1 rounded bg-fern/10 px-2 py-0.5 text-[11px] font-semibold text-fern">
                          <UserCheck className="h-3 w-3" />
                          Online User
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded bg-onyx/10 px-2 py-0.5 text-[11px] font-medium text-onyx-600">
                          Walk-in / Phone
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-center text-onyx-500">
                      {formatDate(cust.created_at)}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(cust)}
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

      {/* Add / Edit Customer Modal */}
      <Modal
        open={isModalOpen}
        onClose={closeModal}
        title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
        description="Add or update customer profile and primary delivery address."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Full Name <span className="text-rust">*</span>
            </label>
            <Input
              {...register('full_name')}
              error={errors.full_name?.message}
              placeholder="e.g. Maria Santos"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Contact Number <span className="text-rust">*</span>
            </label>
            <Input
              {...register('contact_number')}
              error={errors.contact_number?.message}
              placeholder="e.g. 09171234567"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Primary Address <span className="text-rust">*</span>
            </label>
            <Textarea
              {...register('address')}
              error={errors.address?.message}
              placeholder="e.g. Block 5 Lot 12 Sampaguita St, Brgy. Poblacion"
              rows={3}
            />
          </div>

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
              {saveMutation.isPending ? 'Saving...' : 'Save Customer'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default CustomersPage;
