/**
 * Idle session guard.
 *
 * The backend JWT lives for 15 minutes. This component:
 * - resets an inactivity timer on mouse, keyboard, touch, and scroll activity,
 * - shows a warning dialog when 60 seconds remain,
 * - signs the user out and returns to /login when time runs out.
 *
 * Note: the API has no refresh-token endpoint, so the JWT's own expiry is also
 * treated as a hard deadline. "Stay signed in" re-checks /auth/me and is only
 * useful while the token is still valid.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Clock3, LogOut, ShieldCheck } from 'lucide-react';
import { Modal, Button } from '@/components/ui';
import { useAuth } from './AuthContext';
import authApi from '@/api/auth';
import { getTokenExpiry, setLogoutNotice } from './authStorage';

const IDLE_LIMIT_MS = 15 * 60 * 1000; // 15 minutes
const WARNING_WINDOW_MS = 60 * 1000; // last minute

const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];

export function IdleSessionManager() {
  const { isAuthenticated, token, logout } = useAuth();
  const navigate = useNavigate();

  const [warningOpen, setWarningOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [checkingSession, setCheckingSession] = useState(false);

  const lastActivityRef = useRef(0); // set whenever the session starts or the user is active
  const warningRef = useRef(false);
  const finishedRef = useRef(false);
  const expiryRef = useRef(getTokenExpiry(token));

  const finishSession = useCallback(
    (reason, message) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      warningRef.current = false;
      setWarningOpen(false);
      setLogoutNotice(reason);
      logout();
      toast.error(message);
      navigate(reason === 'idle' ? '/login?reason=idle' : '/login?expired=1', {
        replace: true,
      });
    },
    [logout, navigate]
  );

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;

    // Fresh login or page refresh: start the clock again.
    lastActivityRef.current = Date.now();
    expiryRef.current = getTokenExpiry(token);
    warningRef.current = false;
    finishedRef.current = false;
    setWarningOpen(false);
    setSecondsLeft(60);

    const handleActivity = () => {
      // While the warning is open, only the dialog buttons decide what happens.
      if (warningRef.current) return;
      lastActivityRef.current = Date.now();
    };

    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity, { passive: true });
    });

    const interval = window.setInterval(() => {
      if (finishedRef.current) return;

      const now = Date.now();
      const idleDeadline = lastActivityRef.current + IDLE_LIMIT_MS;
      const tokenDeadline = expiryRef.current || Number.POSITIVE_INFINITY;
      const deadline = Math.min(idleDeadline, tokenDeadline);
      const remainingMs = deadline - now;

      if (remainingMs <= 0) {
        if (tokenDeadline < idleDeadline) {
          finishSession('expired', 'Your session expired. Please sign in again.');
        } else {
          finishSession(
            'idle',
            'You have been signed out after 15 minutes of inactivity.'
          );
        }
        return;
      }

      if (remainingMs <= WARNING_WINDOW_MS) {
        warningRef.current = true;
        setWarningOpen(true);
        setSecondsLeft(Math.max(1, Math.ceil(remainingMs / 1000)));
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      ACTIVITY_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });
    };
  }, [isAuthenticated, token, finishSession]);

  const handleStaySignedIn = async () => {
    setCheckingSession(true);

    try {
      await authApi.me();

      lastActivityRef.current = Date.now();
      warningRef.current = false;
      setWarningOpen(false);
      toast.success('You are still signed in.');
    } catch {
      // A 401 is handled by the axios interceptor + AuthProvider.
    } finally {
      setCheckingSession(false);
    }
  };

  const handleSignOutNow = () => {
    finishSession('idle', 'You have been signed out.');
  };

  if (!isAuthenticated || !warningOpen) {
    return null;
  }

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <Modal
      isOpen={warningOpen}
      onClose={() => {
        /* Backdrop/ESC do not extend the session. Use the buttons. */
      }}
      showClose={false}
      maxWidth="max-w-md"
    >
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-honey/25 text-onyx">
          <Clock3 className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2 className="font-display text-2xl uppercase tracking-wide text-onyx">
          You&apos;ll be signed out in 1 minute
        </h2>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-onyx-500">
          For your security, GasTrack ends inactive sessions after 15 minutes.
          Any unsaved changes should be saved now.
        </p>

        <div
          className="mx-auto mt-5 inline-flex items-baseline gap-2 rounded-[8px] border border-onyx/10 bg-bone-50 px-5 py-3"
          role="timer"
          aria-live="polite"
          aria-label={`${secondsLeft} seconds remaining`}
        >
          <span className="font-display text-4xl tracking-wider text-rust">
            {minutes}:{seconds}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
            remaining
          </span>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-onyx/10 pt-4 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            icon={LogOut}
            onClick={handleSignOutNow}
            className="w-full sm:w-auto"
          >
            Sign out now
          </Button>

          <Button
            variant="primary"
            icon={ShieldCheck}
            loading={checkingSession}
            onClick={handleStaySignedIn}
            className="w-full sm:w-auto"
          >
            Stay signed in
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default IdleSessionManager;

