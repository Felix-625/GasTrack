/**
 * W02 — Customer registration
 *
 * Matches POST /api/auth/register. A 409 conflict is shown with one clear
 * message covering either duplicate username or contact number.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  KeyRound,
  MapPin,
  Phone,
  UserPlus,
  UserRound,
  UserRoundCheck,
} from 'lucide-react';
import { Button, Input, Textarea } from '@/components/ui';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useAuth } from './AuthContext';
import { registerSchema } from './authSchemas';
import {
  getApiErrorMessage,
  getFieldErrors,
  isNetworkError,
} from '@/utils/errors';

const FIELD_NAMES = ['full_name', 'contact_number', 'address', 'username', 'password'];

export function RegisterPage() {
  const { register: createSession } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: '',
      contact_number: '',
      address: '',
      username: '',
      password: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = async (values) => {
    clearErrors('root');

    try {
      const session = await createSession(values);
      const firstName = session.user.full_name?.split(' ')[0] || 'there';

      toast.success(`Account created. Welcome to GasTrack, ${firstName}!`);
      navigate('/shop', { replace: true });
    } catch (error) {
      const status = error?.response?.status;

      // Duplicate username or contact number.
      if (status === 409) {
        setError('root', {
          message: 'That username or contact number is already registered',
        });
        return;
      }

      // Show per-field backend validation messages when they exist.
      const fieldErrors = getFieldErrors(error);
      let placedFieldError = false;

      fieldErrors.forEach(({ field, message }) => {
        if (FIELD_NAMES.includes(field)) {
          setError(field, { message });
          placedFieldError = true;
        }
      });

      if (placedFieldError) return;

      const fallback = isNetworkError(error)
        ? 'Cannot reach the GasTrack server. Check that the backend is running on port 5000.'
        : 'Unable to create your account. Please try again.';

      setError('root', { message: getApiErrorMessage(error, fallback) });
    }
  };

  return (
    <AuthLayout
      eyebrow="Create an account"
      title="Register"
      maxWidth="max-w-lg"
      description="Shop LPG cylinders, pay cash on delivery, and follow every order from pending to delivered."
      footer={
        <p className="text-center text-sm text-onyx-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-slate underline underline-offset-4 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2"
          >
            Sign in here
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Full name"
          id="register-full-name"
          autoComplete="name"
          placeholder="e.g. Juan Dela Cruz"
          leftIcon={UserRound}
          required
          error={errors.full_name?.message}
          {...register('full_name')}
        />

        <Input
          label="Contact number"
          id="register-contact"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="e.g. 0917 123 4567"
          leftIcon={Phone}
          required
          helperText="Used by the rider to call you on delivery day."
          error={errors.contact_number?.message}
          {...register('contact_number')}
        />

        <Textarea
          label="Delivery address"
          id="register-address"
          autoComplete="street-address"
          placeholder="House number, street, barangay, city"
          rows={3}
          required
          helperText="You can edit this again at checkout."
          error={errors.address?.message}
          {...register('address')}
        />

        <div className="rounded-[6px] border border-slate/15 bg-slate/5 p-3 text-xs leading-5 text-slate">
          <span className="mb-1 flex items-center gap-1.5 font-semibold">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Customer accounts only
          </span>
          Staff and rider accounts are created by the store owner from User Management.
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Username"
            id="register-username"
            autoComplete="username"
            placeholder="e.g. juan_dela"
            leftIcon={UserRoundCheck}
            required
            helperText="Letters, numbers, underscores."
            error={errors.username?.message}
            {...register('username')}
          />

          <Input
            label="Password"
            id="register-password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            leftIcon={KeyRound}
            required
            error={errors.password?.message}
            {...register('password')}
          />
        </div>

        {errors.root?.message && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[6px] border border-rust/25 bg-rust/5 p-3 text-sm font-bold text-rust"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{errors.root.message}</p>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isSubmitting}
          icon={UserPlus}
        >
          {isSubmitting ? 'Creating account…' : 'Create my account'}
        </Button>

        <p className="text-center text-[11px] leading-5 text-onyx-400">
          By registering, you agree that the store may use your name, contact
          number, and address to fulfil your orders.
        </p>
      </form>
    </AuthLayout>
  );
}

export default RegisterPage;

