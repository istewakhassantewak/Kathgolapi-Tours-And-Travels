import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { SafeImage, SeoHead } from '../components/Common';
import { useApp } from '../context/AppContext';

type AuthMode = 'login' | 'signup' | 'forgot';

function friendlyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : '';
  if (
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/user-not-found')
  ) {
    return 'Email or password is incorrect. Please try again.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Password must be at least 6 characters.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in was cancelled.';
  }
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not enabled in Firebase Console yet. Try Continue with Google.';
  }
  return raw || 'Sign-in failed. Please try again.';
}

export function LoginPage() {
  const navigate = useNavigate();
  const {
    catalog,
    authReady,
    user,
    isAdmin,
    signInWithEmail,
    signInWithGoogle,
    registerWithEmail,
    resetPassword,
    pushToast,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (authReady && user) {
      navigate(isAdmin ? '/admin' : '/account', { replace: true });
    }
  }, [authReady, user, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email.trim(), password);
        pushToast('success', 'Welcome back!');
      } else if (mode === 'signup') {
        if (name.trim().length < 2) {
          setError('Please enter your full name.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        await registerWithEmail(name, email, password);
        pushToast('success', 'Account created! Please check your email to verify.');
      } else {
        await resetPassword(email);
        setInfo('Password reset link sent. Please check your inbox.');
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await signInWithGoogle();
      pushToast('success', 'Signed in with Google.');
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4">
      <SeoHead
        title="Sign In – Kathgolapi Tours and Travels"
        description="Sign in or create an account with Kathgolapi Tours and Travels."
      />
      <div className="w-full max-w-md bg-white rounded-[16px] shadow-[0_12px_36px_rgba(18,48,107,0.12)] p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <SafeImage
            src={catalog.settings.logoUrl}
            alt={catalog.settings.brandName}
            className="h-20 w-auto object-contain mb-3"
          />
          <h1 className="font-display text-2xl font-bold text-shine-dark">
            {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {mode === 'login'
              ? 'Access your account and travel enquiries.'
              : mode === 'signup'
                ? 'Create a free traveler account.'
                : 'Enter your email to receive a reset link.'}
          </p>
        </div>

        {mode !== 'forgot' && (
          <div className="grid grid-cols-2 gap-1 bg-[#F5F8FC] p-1 rounded-[10px] mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setInfo('');
              }}
              className={`py-2 text-xs font-semibold rounded-[8px] transition-colors ${
                mode === 'login' ? 'bg-white text-[#12306B] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
                setInfo('');
              }}
              className={`py-2 text-xs font-semibold rounded-[8px] transition-colors ${
                mode === 'signup' ? 'bg-white text-[#12306B] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === 'signup' && (
            <div>
              <label htmlFor="login-name" className="block text-xs font-semibold text-[#12306B] mb-1.5">
                Full Name
              </label>
              <input
                id="login-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#12306B] mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-xs font-semibold text-[#12306B]">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setInfo('');
                    }}
                    className="text-xs font-medium text-[#2B6CB0] hover:text-[#D81B60]"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={inputClass}
              />
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-[#DC2626] flex items-start gap-1.5" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </p>
          )}
          {info && (
            <p className="text-xs font-medium text-[#16A34A] flex items-start gap-1.5" role="status">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{info}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
          </button>
        </form>

        {mode === 'forgot' ? (
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setInfo('');
            }}
            className="mt-5 w-full text-center text-xs font-semibold text-[#2B6CB0] hover:text-[#D81B60]"
          >
            &larr; Back to Sign In
          </button>
        ) : (
          <>
            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-[#64748B]">or</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
            <button
              type="button"
              onClick={() => void handleGoogle()}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#12306B] hover:bg-[#0C2250] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
            >
              Continue with Google
            </button>
          </>
        )}

        <p className="mt-6 text-center text-xs text-[#64748B]">
          Admin?{' '}
          <Link to="/admin/login" className="font-semibold text-[#2B6CB0] hover:text-[#D81B60]">
            Admin Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
