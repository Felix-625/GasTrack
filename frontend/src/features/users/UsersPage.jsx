/**
 * W12 — User Management (Owner Only)
 *
 * Backed by GET /api/users, POST /api/users, and PATCH /api/users/:id/status.
 * Only the store owner can:
 * 1. View all employee and customer accounts.
 * 2. Create new Staff or Rider login credentials.
 * 3. Activate or deactivate staff and rider logins.
 * 4. Self-deactivation protection (owner cannot deactivate their own account).
 */

import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  UserX,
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
import userApi from '@/api/users';
import { useAuth } from '@/features/auth/AuthContext';
import { formatDate } from '@/utils/format';
import { getApiErrorMessage } from '@/utils/errors';

const createUserSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(100, 'Full name cannot exceed 100 characters'),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username cannot exceed 50 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['staff', 'rider'], {
    required_error: 'Please choose either Staff or Rider',
  }),
});

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [togglingUser, setTogglingUser] = useState(null);

  // 1. Fetch all system users
  const {
    data: users = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['users', 'all'],
    queryFn: () => userApi.getAll(),
  });

  // 2. React Hook Form for creating staff or rider
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      full_name: '',
      username: '',
      password: '',
      role: 'staff',
    },
  });

  // 3. Create User Mutation
  const createMutation = useMutation({
    mutationFn: (payload) => userApi.create(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success(
        `Account for ${data.full_name} (${data.role}) created successfully!`
      );
      setIsAddModalOpen(false);
      reset();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to create user account.'));
    },
  });

  // 4. Toggle Active / Inactive Status Mutation
  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) => userApi.updateStatus(id, isActive),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success(
        `User ${data.username} has been ${data.is_active ? 'activated' : 'deactivated'}.`
      );
      setTogglingUser(null);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update user status.'));
    },
  });

  const onSubmit = (values) => {
    createMutation.mutate(values);
  };

  const handleConfirmToggle = () => {
    if (!togglingUser) return;
    statusMutation.mutate({
      id: togglingUser.id,
      isActive: !togglingUser.is_active,
    });
  };

  // Filter users by search and role
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        u.full_name?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'all' ? true : u.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const counts = useMemo(() => {
    return {
      all: users.length,
      staff: users.filter((u) => u.role === 'staff').length,
      rider: users.filter((u) => u.role === 'rider').length,
      owner: users.filter((u) => u.role === 'owner').length,
      customer: users.filter((u) => u.role === 'customer').length,
    };
  }, [users]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-wide text-onyx sm:text-3xl">
            User Management
          </h1>
          <p className="text-xs text-onyx-600 sm:text-sm">
            Manage employee access credentials, review active roles, and control sign-in status.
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
            onClick={() => {
              reset();
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-1.5 bg-fern text-white hover:bg-fern-700 font-semibold"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Staff / Rider</span>
          </Button>
        </div>
      </div>

      {/* Role Filter Tabs */}
      <div className="flex overflow-x-auto border-b border-onyx/10 gap-1 pb-px">
        {[
          { key: 'all', label: 'All Users', count: counts.all },
          { key: 'staff', label: 'Store Staff', count: counts.staff },
          { key: 'rider', label: 'Delivery Riders', count: counts.rider },
          { key: 'owner', label: 'Owners', count: counts.owner },
          { key: 'customer', label: 'Customers', count: counts.customer },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setRoleFilter(tab.key)}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
              roleFilter === tab.key
                ? 'border-honey text-onyx'
                : 'border-transparent text-onyx-500 hover:text-onyx'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                roleFilter === tab.key
                  ? 'bg-onyx text-bone'
                  : 'bg-onyx/10 text-onyx-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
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
            placeholder="Search by full name or username..."
            className="w-full rounded-[6px] border border-onyx/20 bg-white py-1.5 pl-9 pr-3 text-xs text-onyx placeholder:text-onyx-400 focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
          />
        </div>
      </Card>

      {/* Users Table */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full rounded" />
          <Skeleton className="h-14 w-full rounded" />
          <Skeleton className="h-14 w-full rounded" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try adjusting your search or select a different role filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-onyx/10 bg-bone-100/60 uppercase tracking-wider text-[11px] font-bold text-onyx-600">
                <tr>
                  <th className="px-4 py-3">Employee / User</th>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3 text-center">System Role</th>
                  <th className="px-4 py-3 text-center">Sign-in Status</th>
                  <th className="px-4 py-3 text-center">Date Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-onyx/5">
                {filteredUsers.map((u) => {
                  const isCurrentOwner = u.id === currentUser?.id;
                  const isOwnerRole = u.role === 'owner';

                  return (
                    <tr key={u.id} className="hover:bg-bone-100/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-onyx">
                          {u.full_name}
                          {isCurrentOwner && (
                            <span className="ml-2 rounded bg-honey/30 px-1.5 py-0.5 text-[10px] font-bold text-onyx">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-onyx-500">User #{u.id}</div>
                      </td>

                      <td className="px-4 py-3 font-mono text-onyx-700">
                        @{u.username}
                      </td>

                      <td className="px-4 py-3 text-center">
                        {u.role === 'owner' ? (
                          <span className="inline-flex items-center gap-1 rounded bg-honey text-onyx px-2 py-0.5 text-[11px] font-bold shadow-xs">
                            <Shield className="h-3 w-3" />
                            Owner
                          </span>
                        ) : u.role === 'staff' ? (
                          <span className="inline-flex items-center gap-1 rounded bg-slate text-white px-2 py-0.5 text-[11px] font-medium">
                            <UserCheck className="h-3 w-3" />
                            Staff
                          </span>
                        ) : u.role === 'rider' ? (
                          <span className="inline-flex items-center gap-1 rounded border border-slate text-slate px-2 py-0.5 text-[11px] font-medium">
                            Rider
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded bg-onyx/10 px-2 py-0.5 text-[11px] font-medium text-onyx-600">
                            Customer
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-center">
                        {u.is_active ? (
                          <span className="inline-flex items-center gap-1 rounded bg-fern/10 text-fern px-2 py-0.5 text-[11px] font-bold">
                            <CheckCircle2 className="h-3 w-3" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-rust/10 text-rust px-2 py-0.5 text-[11px] font-bold">
                            <UserX className="h-3 w-3" />
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-center text-onyx-500">
                        {formatDate(u.created_at)}
                      </td>

                      <td className="px-4 py-3 text-right">
                        {isCurrentOwner ? (
                          <span
                            className="text-[11px] text-onyx-400 italic"
                            title="You cannot deactivate your own owner account"
                          >
                            Protected
                          </span>
                        ) : isOwnerRole ? (
                          <span className="text-[11px] text-onyx-400 italic">
                            Protected
                          </span>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setTogglingUser(u)}
                            className={`px-2.5 py-1 text-xs ${
                              u.is_active
                                ? 'text-rust border-rust hover:bg-rust/10'
                                : 'text-fern border-fern hover:bg-fern/10'
                            }`}
                          >
                            {u.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Staff / Rider Modal */}
      <Modal
        open={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          reset();
        }}
        title="Add Staff or Rider Account"
        description="Create employee sign-in credentials. Only the store owner can generate internal accounts."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Account Role <span className="text-rust">*</span>
            </label>
            <select
              {...register('role')}
              className="w-full rounded-[6px] border border-onyx/20 bg-white px-3 py-2 text-xs text-onyx focus:border-onyx focus:outline-none focus:ring-2 focus:ring-honey"
            >
              <option value="staff">Store Staff (Inventory, Swaps, Orders)</option>
              <option value="rider">Delivery Rider (Drop-offs & Deliveries)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Full Name <span className="text-rust">*</span>
            </label>
            <Input
              {...register('full_name')}
              error={errors.full_name?.message}
              placeholder="e.g. Carlos Mendoza"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Username <span className="text-rust">*</span>
            </label>
            <Input
              {...register('username')}
              error={errors.username?.message}
              placeholder="e.g. carlos_staff"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-onyx-700 mb-1">
              Initial Password <span className="text-rust">*</span>
            </label>
            <Input
              type="password"
              {...register('password')}
              error={errors.password?.message}
              placeholder="Min. 6 characters"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-onyx/10">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting || createMutation.isPending}
              className="bg-fern text-white hover:bg-fern-700 font-bold"
            >
              {createMutation.isPending ? 'Creating Account...' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Dialog for Deactivation / Activation */}
      <ConfirmDialog
        open={Boolean(togglingUser)}
        title={
          togglingUser?.is_active
            ? `Deactivate ${togglingUser?.full_name}?`
            : `Activate ${togglingUser?.full_name}?`
        }
        description={
          togglingUser?.is_active
            ? `Deactivating this account will prevent @${togglingUser?.username} from logging into GasTrack. Their past records and transaction history will remain intact.`
            : `Activating this account will allow @${togglingUser?.username} to log back in and resume operations.`
        }
        confirmText={
          togglingUser?.is_active ? 'Yes, Deactivate Account' : 'Yes, Activate Account'
        }
        cancelText="Cancel"
        confirmVariant={togglingUser?.is_active ? 'danger' : 'primary'}
        loading={statusMutation.isPending}
        onConfirm={handleConfirmToggle}
        onClose={() => setTogglingUser(null)}
      />
    </div>
  );
}

export default UsersPage;
