import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, LogOut, ShieldCheck, User } from 'lucide-react';
import { SeoHead } from '../components/Common';
import { useApp } from '../context/AppContext';

export function AccountPage() {
  const navigate = useNavigate();
  const { authReady, user, isAdmin, resendVerification, signOutUser, pushToast } = useApp();
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (authReady && !user) {
      navigate('/login', { replace: true });
    }
  }, [authReady, user, navigate]);

  if (!authReady || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F8FC]">
        <Loader2 className="w-7 h-7 animate-spin text-[#12306B]" />
      </div>
    );
  }

  const handleResend = async () => {
    setSending(true);
    try {
      await resendVerification();
      pushToast('success', 'Verification email sent. Please check your inbox.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not send email.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#F5F8FC] min-h-[calc(100vh-140px)] py-12 px-4">
      <SeoHead
        title="My Account – Kathgolapi Tours and Travels"
        description="Manage your Kathgolapi Tours and Travels account."
      />
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#E8F1FB] text-[#12306B] flex items-center justify-center shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-shine-dark">
                {user.displayName || 'Traveler Account'}
              </h1>
              <p className="text-sm text-[#64748B]">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#12306B] hover:bg-[#0C2250] text-white text-xs font-semibold rounded-[10px]"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
            <button
              type="button"
              onClick={() => void signOutUser().then(() => navigate('/', { replace: true }))}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#12306B] rounded-[10px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {!user.emailVerified && (
          <div className="bg-[#FBF3E0] border border-[#C8921F]/40 rounded-[14px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm">
              <AlertCircle className="w-5 h-5 text-[#C8921F] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#0F172A]">Verify your email address</p>
                <p className="text-xs text-[#64748B]">Click the link sent to your email inbox to confirm your account.</p>
              </div>
            </div>
            <button
              type="button"
              disabled={sending}
              onClick={() => void handleResend()}
              className="px-4 py-2 bg-[#C8921F] hover:bg-[#B07E14] text-white text-xs font-semibold rounded-[8px] shrink-0"
            >
              {sending ? 'Sending...' : 'Resend Email'}
            </button>
          </div>
        )}

        <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6 flex flex-wrap gap-3">
          <Link
            to="/packages"
            className="px-5 py-2.5 bg-[#12306B] hover:bg-[#0C2250] text-white text-sm font-semibold rounded-[10px]"
          >
            Browse Packages
          </Link>
          <Link
            to="/plan-trip"
            className="px-5 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px]"
          >
            Plan My Trip
          </Link>
        </div>
      </div>
    </div>
  );
}
