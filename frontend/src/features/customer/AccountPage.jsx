/**
 * Customer Account
 *
 * Two independent forms backed by PUT /api/auth/profile:
 *   1. Profile details  -> full_name, contact_number, address
 *   2. Password change  -> current_password + new_password
 *
 * The backend only updates what it receives, so the password form is sent on
 * its own and never overwrites the profile (and vice versa). On success the
 * cached session is refreshed so the header name updates immediately.
 */

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  AtSign,
  CheckCircle2,
  KeyRound,
  LogOut,
  MapPin,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui';
import authApi from '@/api/auth';
import { useAuth } from '@/features/auth/AuthContext';
import {
  getApiErrorMessage,
  getFieldErrors,
} from '@/utils/errors';

const profileSchema = z.object({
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
    .regex(/^[0-9+\-\s()]+$/, 'Use numbers, spaces, +, -, or ( ) only'),
  address: z
    .string()
    .trim()
    .min(3, 'Delivery address is required'),
});

const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password'),
    new_password: z
      .string()
      .min(6, 'New password must be at least 6 characters'),
    confirm_password: z.string().min(1, 'Re-type your new password'),
  })
  .refine((values) => values.new_password === values.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

function FormAlert({ message }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-[6px] border border-rust/25 bg-rust/5 p-3 text-sm leading-5 text-rust"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export function AccountPage() {
  const { user, customer, updateSession, logout } = useAuth();
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.full_name || '',
      contact_number: customer?.contact_number || '',
      address: customer?.address || '',
    },
    mode: 'onTouched',
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
    mode: 'onTouched',
  });

  const saveProfile = profileForm.handleSubmit(async (values) => {
    setProfileError('');

    try {
      const data = await authApi.updateProfile(values);

      updateSession({
        user: data.user,
        customer: data.customer ?? customer,
      });

      profileForm.reset({
        full_name: data.user?.full_name || values.full_name,
        contact_number: data.customer?.contact_number || values.contact_number,
        address: data.customer?.address || values.address,
      });

      toast.success('Profile updated.');
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      fieldErrors.forEach(({ field, message }) => {
        if (field in values) profileForm.setError(field, { message });
      });

      const message = getApiErrorMessage(
        error,
        'Could not save your profile. Please try again.'
      );
      setProfileError(message);
      toast.error(message);
    }
  });

  const savePassword = passwordForm.handleSubmit(async (values) => {
    setPasswordError('');

    try {
      await authApi.updateProfile({
        current_password: values.current_password,
        new_password: values.new_password,
      });

      passwordForm.reset();
      toast.success('Password changed. Use it the next time you sign in.');
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      fieldErrors.forEach(({ field, message }) => {
        if (field in values) passwordForm.setError(field, { message });
      });

      const message = getApiErrorMessage(
        error,
        'Could not change your password. Please try again.'
      );
      setPasswordError(message);
      toast.error(message);
    }
  });

  const savingProfile = profileForm.formState.isSubmitting;
  const savingPassword = passwordForm.formState.isSubmitting;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate">
          My Account
        </p>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none tracking-[0.02em] text-onyx sm:text-5xl">
          Your details
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-onyx-500">
          Keep your contact number and delivery address current so the rider can
          find you, and change your password whenever you need to.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-5">
          {/* Profile */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-onyx/5 p-4 sm:p-5">
              <div>
                <h2 className="font-display text-xl uppercase tracking-wide text-onyx">
                  Profile
                </h2>
                <p className="mt-0.5 text-xs text-onyx-400">
                  Used for delivery and receipts.
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bone-200 text-onyx-500">
                <UserRound className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <form
              onSubmit={saveProfile}
              className="space-y-4 p-4 sm:p-5"
              noValidate
            >
              <FormAlert message={profileError} />

              <Input
                label="Full name"
                id="account-full-name"
                required
                autoComplete="name"
                placeholder="e.g. John Dela Cruz"
                error={profileForm.formState.errors.full_name?.message}
                {...profileForm.register('full_name')}
              />

              <Input
                label="Contact number"
                id="account-contact"
                type="tel"
                required
                autoComplete="tel"
                placeholder="e.g. 0917 123 4567"
                helperText="The rider calls this number on arrival."
                error={profileForm.formState.errors.contact_number?.message}
                {...profileForm.register('contact_number')}
              />

              <Textarea
                label="Delivery address"
                id="account-address"
                rows={3}
                required
                autoComplete="street-address"
                placeholder="House number, street, barangay, city"
                helperText="Prefilled at checkout. You can still edit it per order."
                error={profileForm.formState.errors.address?.message}
                {...profileForm.register('address')}
              />

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  icon={CheckCircle2}
                  loading={savingProfile}
                  disabled={!profileForm.formState.isDirty || savingProfile}
                >
                  Save changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Password */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-onyx/5 p-4 sm:p-5">
              <div>
                <h2 className="font-display text-xl uppercase tracking-wide text-onyx">
                  Change password
                </h2>
                <p className="mt-0.5 text-xs text-onyx-400">
                  You stay signed in after changing it.
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-honey/25 text-onyx-600">
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <form
              onSubmit={savePassword}
              className="space-y-4 p-4 sm:p-5"
              noValidate
            >
              <FormAlert message={passwordError} />

              <Input
                label="Current password"
                id="account-current-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Your password now"
                error={passwordForm.formState.errors.current_password?.message}
                {...passwordForm.register('current_password')}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="New password"
                  id="account-new-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  error={passwordForm.formState.errors.new_password?.message}
                  {...passwordForm.register('new_password')}
                />

                <Input
                  label="Re-type new password"
                  id="account-confirm-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Same password again"
                  error={passwordForm.formState.errors.confirm_password?.message}
                  {...passwordForm.register('confirm_password')}
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <Button
                  type="submit"
                  variant="secondary"
                  icon={ShieldCheck}
                  loading={savingPassword}
                  disabled={savingPassword}
                >
                  Update password
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card className="overflow-hidden">
            <div className="bg-onyx p-5 text-bone">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bone/50">
                Signed in as
              </p>
              <p className="mt-1 truncate font-display text-2xl uppercase tracking-wide">
                {user?.full_name || 'Customer'}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-bone/60">
                <AtSign className="h-3 w-3" aria-hidden="true" />
                {user?.username || '—'}
              </p>
            </div>

            <div className="space-y-3 p-4 text-xs">
              <Badge variant="honey" size="sm">
                Customer account
              </Badge>

              <p className="flex items-start gap-2 leading-5 text-onyx-500">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate"
                  aria-hidden="true"
                />
                {customer?.address || 'No saved address yet'}
              </p>

              <p className="leading-5 text-onyx-400">
                Your address is only used for GasTrack deliveries.
              </p>
            </div>
          </Card>

          <Card className="p-4">
            <p className="text-xs leading-5 text-onyx-500">
              Finished for now? Signing out clears this device and returns you to
              the login screen.
            </p>
            <Button
              variant="danger"
              fullWidth
              icon={LogOut}
              className="mt-3"
              onClick={logout}
            >
              Sign out
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default AccountPage;
