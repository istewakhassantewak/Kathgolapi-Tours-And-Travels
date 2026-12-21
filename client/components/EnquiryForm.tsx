'use client';

import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { getTurnstileConfig, TurnstileWidget } from './TurnstileWidget';

interface EnquiryFormProps {
  defaultDestination?: string;
  defaultPackageTitle?: string;
  defaultPackageSlug?: string;
  source?: string;
  compact?: boolean;
}

export function EnquiryForm({
  defaultDestination = '',
  defaultPackageTitle = '',
  defaultPackageSlug = '',
  source = 'website',
  compact = false,
}: EnquiryFormProps) {
  const { user, profile, getIdToken, pushToast } = useAuth();
  const [fullName, setFullName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [destination, setDestination] = useState(defaultDestination);
  const [travelDate, setTravelDate] = useState('');
  const [duration, setDuration] = useState('4-6 nights');
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { enabled: turnstileEnabled } = getTurnstileConfig();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Please enter your phone number.');
      return;
    }
    if (turnstileEnabled && !captchaToken) {
      setError('Please complete the security check and try again.');
      return;
    }

    setSubmitting(true);
    try {
      const token = user ? await getIdToken(false) : null;
      await apiRequest(
        '/api/public/leads',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            destination: destination.trim(),
            packageTitle: defaultPackageTitle,
            packageSlug: defaultPackageSlug,
            travelDate,
            duration,
            travelers: Number(travelers) || 1,
            budget: budget.trim(),
            message: message.trim(),
            source,
            honeypot,
            captchaToken,
          }),
        },
        token
      );
      setSubmitted(true);
      setCaptchaToken('');
      setTurnstileResetKey((k) => k + 1);
      pushToast('success', 'Your enquiry has been received.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not send enquiry. Please try again.';
      setError(msg);
      setCaptchaToken('');
      setTurnstileResetKey((k) => k + 1);
      pushToast('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#F5F8FC] border border-[#2B6CB0]/20 rounded-[16px] p-6 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto mb-3" />
        <h3 className="font-display text-lg font-bold text-[#12306B]">Request Sent</h3>
        <p className="mt-2 text-sm text-[#64748B]">
          Thank you, {fullName}. Our team received your message and will contact you soon with a trip quote.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setMessage('');
          }}
          className="mt-4 text-sm font-semibold text-[#2B6CB0] hover:text-[#D81B60]"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Hidden honeypot field to block automated spam bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company-website">Leave empty</label>
        <input
          id="company-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {defaultPackageTitle && (
        <div className="bg-[#E8F1FB] text-[#12306B] text-xs font-medium rounded-[10px] px-3.5 py-2.5">
          Selected Package: <span className="font-semibold">{defaultPackageTitle}</span>
        </div>
      )}

      <div className={compact ? 'space-y-3.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-name-${source}`}>
            Full Name *
          </label>
          <input
            id={`enq-name-${source}`}
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-email-${source}`}>
            Email Address *
          </label>
          <input
            id={`enq-email-${source}`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-phone-${source}`}>
            Phone / WhatsApp *
          </label>
          <input
            id={`enq-phone-${source}`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Your phone number"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-dest-${source}`}>
            Destination
          </label>
          <input
            id={`enq-dest-${source}`}
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Where would you like to visit?"
            className={inputClass}
          />
        </div>
        {!compact && (
          <>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-date-${source}`}>
                Preferred Travel Date
              </label>
              <input
                id={`enq-date-${source}`}
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-dur-${source}`}>
                Duration
              </label>
              <select
                id={`enq-dur-${source}`}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className={inputClass}
              >
                <option value="1-3 nights">1–3 nights</option>
                <option value="4-6 nights">4–6 nights</option>
                <option value="7-9 nights">7–9 nights</option>
                <option value="10+ nights">10+ nights</option>
              </select>
            </div>
          </>
        )}
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-trav-${source}`}>
            Travelers
          </label>
          <input
            id={`enq-trav-${source}`}
            type="number"
            min={1}
            max={200}
            value={travelers}
            onChange={(e) => setTravelers(Number(e.target.value) || 1)}
            className={`${inputClass} tabular-nums`}
          />
        </div>
        {!compact && (
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-budget-${source}`}>
              Budget per person in ৳ (optional)
            </label>
            <input
              id={`enq-budget-${source}`}
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g., ৳25,000"
              className={inputClass}
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#12306B] mb-1.5" htmlFor={`enq-msg-${source}`}>
          Message
        </label>
        <textarea
          id={`enq-msg-${source}`}
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your travel preferences"
          className={inputClass}
        />
      </div>

      <TurnstileWidget onToken={setCaptchaToken} resetKey={turnstileResetKey} />

      {error && (
        <p className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {submitting ? 'Sending...' : 'Send Enquiry'}
      </button>
    </form>
  );
}
