'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { isFirebaseConfigured } from '@/lib/firebase';

export default function LoginPage() {
  const router = useRouter();
  const { authReady, user, login } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [configured] = useState(() => isFirebaseConfigured());

  useEffect(() => {
    if (authReady && user) {
      router.replace('/');
    }
  }, [authReady, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#12306B]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A1B42] via-[#12306B] to-[#1E5499] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[20px] shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/logo-header.png"
            alt="Kathgolapi Tours and Travels"
            width={116}
            height={96}
            className="h-24 w-auto mx-auto object-contain"
          />
          <h1 className="font-display text-2xl font-bold text-[#12306B]">
            Admin Sign In
          </h1>
          <p className="text-sm text-[#64748B]">
            Kathgolapi Tours and Travels — invite-only staff portal.
          </p>
        </div>

        {!configured && (
          <div className="bg-[#FBF3E0] border border-[#C8921F]/40 rounded-[12px] p-3 text-xs text-[#9A6E12]">
            Firebase settings are missing in this environment. Add the NEXT_PUBLIC_FIREBASE_* values before signing in.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@kathgolapitoursandtravels.com"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#DC2626] bg-red-50 border border-red-200 rounded-[10px] p-3" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !configured}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          <Link href="/forgot-password" className="font-semibold text-[#2B6CB0] hover:text-[#D81B60]">
            Forgot password?
          </Link>
          <span className="text-[#64748B]">Email & password only</span>
        </div>
      </div>
    </div>
  );
}
