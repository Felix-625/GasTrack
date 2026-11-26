/**
 * W01 — Login
 *
 * Username + password, show/hide password (handled by <Input type="password">),
 * inline validation, a form-level error, and demo account shortcuts for testing.
 */

import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  Info,
  LockKeyhole,
  LogIn,
  UserRound,
} from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useAuth } from './AuthContext';
import { loginSchema } from './authSchemas';
import { takeLogoutNotice } from './authStorage';
import { getRoleHome } from './roleHome';
import { getApiErrorMessage, isNetworkError } from '@/utils/errors';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Read the one-shot flag once so a re-render cannot consume it twice.
  const [storedNotice] = useState(() => takeLogoutNotice());

  const expired =
    searchParams.get('expired') === '1' || storedNotice === 'expired';
  const idle = searchParams.get('reason') === 'idle' || storedNotice === 'idle';

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = async (values) => {
    clearErrors('root');

    try {
      const session = await login(values);
      const firstName = session.user.full_name?.split(' ')[0] || 'there';

      toast.success(`Welcome back, ${firstName}!`);
      navigate(getRoleHome(session.user.role), { replace: true });
    } catch (error) {
      const fallback = isNetworkError(error)
        ? 'Cannot reach the GasTrack server. Check that the backend is running on port 5000.'
        : 'Unable to sign in. Please try again.';

      setError('root', { message: getApiErrorMessage(error, fallback) });
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in"
      description="Use your GasTrack account. Customers, staff, riders, and the owner all start here."
      footer={
        <p className="text-center text-sm text-onyx-500">
          New to GasTrack?{' '}
          <Link
            to="/register"
            className="font-semibold text-slate underline underline-offset-4 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2"
          >
            Register here
          </Link>
        </p>
      }
    >
      <div className="space-y-5">
        {(expired || idle) && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-[6px] border border-slate/20 bg-slate/5 p-3 text-sm text-slate"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              {idle
                ? 'You were signed out after 15 minutes of inactivity. Sign in to continue.'
                : 'Your session expired. Please sign in again.'}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Username"
            id="login-username"
            autoComplete="username"
            placeholder="e.g. staff_jane"
            leftIcon={UserRound}
            required
            error={errors.username?.message}
            {...register('username')}
          />

          <Input
            label="Password"
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            leftIcon={LockKeyhole}
            required
            error={errors.password?.message}
            {...register('password')}
          />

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
            icon={LogIn}
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;

