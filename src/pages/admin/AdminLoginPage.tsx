import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react';
import { SafeImage, SeoHead } from '../../components/Common';
import { useApp } from '../../context/AppContext';

export function AdminLoginPage() {
  const { user, isAdmin, signInWithGoogle, signInWithEmail, signOutUser, catalog, pushToast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      pushToast('success', 'Signed in successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
      pushToast('success', 'Signed in successfully.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sign-in failed. Verify email/password sign-in is enabled in Firebase Console.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center p-4">
      <SeoHead
        title="Admin Login – Kathgolapi Tours and Travels"
        description="Sign in to manage packages, destinations, blogs, settings, and leads."
      />
      <div className="bg-white rounded-[16px] shadow-[0_12px_36px_rgba(18,48,107,0.12)] max-w-md w-full p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <SafeImage
            src={catalog.settings.logoUrl}
            alt={catalog.settings.brandName}
            className="h-24 w-auto object-contain mb-3"
          />
          <h1 className="font-display text-xl font-bold text-[#12306B]">Admin Portal</h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Kathgolapi Tours and Travels · Restricted Access
          </p>
        </div>

        {user && !isAdmin && (
          <div className="mb-5 p-4 rounded-[12px] bg-[#FBF3E0] border border-[#C8921F]/30 text-xs text-[#0F172A] space-y-2">
            <p className="font-semibold flex items-center gap-1.5 text-[#12306B]">
              <Lock className="w-3.5 h-3.5 text-[#C8921F]" />
              Account not authorized
            </p>
            <p className="text-[#64748B]">
              Signed in as <span className="font-medium text-[#0F172A]">{user.email}</span>, which does not have admin access yet. Sign in with your verified admin account.
            </p>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="text-xs font-semibold text-[#D81B60] hover:underline"
            >
              Sign out and switch account
            </button>
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="w-full py-3 px-4 bg-[#12306B] hover:bg-[#0C2250] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors inline-flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Continue with Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-[#64748B]">
          <div className="flex-1 h-px bg-slate-200" />
          <span>or use email</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <form onSubmit={handleEmail} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@kathgolapitoursandtravels.com"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-[10px] focus:outline-none focus:border-[#2B6CB0]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#DC2626] flex items-start gap-1.5" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 border border-[#12306B] text-[#12306B] hover:bg-[#E8F1FB] disabled:opacity-60 text-sm font-semibold rounded-[10px] transition-colors"
          >
            Sign In with Email
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#12306B]">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
