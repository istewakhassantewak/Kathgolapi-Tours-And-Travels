import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitLead } from '../lib/store';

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
  source = 'plan-trip',
  compact = false,
}: EnquiryFormProps) {
  const { pushToast } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState(defaultDestination);
  const [travelDate, setTravelDate] = useState('');
  const [duration, setDuration] = useState('4-6 nights');
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState('$500 – $1,200');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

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
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      await submitLead({
        fullName,
        email,
        phone,
        destination: destination || defaultDestination,
        packageTitle: defaultPackageTitle,
        packageSlug: defaultPackageSlug,
        travelDate,
        duration,
        travelers,
        budget,
        message,
        source,
      });
      setSubmitted(true);
      pushToast('success', 'Your trip enquiry has been received. Our team will reply shortly.');
    } catch {
      setError('Could not submit your enquiry right now. Please try again in a moment.');
      pushToast('error', 'Failed to send enquiry. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#F5F8FC] border border-[#2B6CB0]/20 rounded-[16px] p-6 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto mb-3" />
        <h3 className="font-display text-lg font-bold text-[#12306B]">Enquiry Submitted</h3>
        <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
          Thank you, {fullName}. A travel specialist will prepare your personalized quote and contact you via email or phone shortly.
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
    'w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0] transition-colors';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {defaultPackageTitle && (
        <div className="bg-[#E8F1FB] text-[#12306B] text-xs font-medium rounded-[10px] px-3.5 py-2.5">
          Selected Package: <span className="font-semibold">{defaultPackageTitle}</span>
        </div>
      )}

      <div className={compact ? 'space-y-3.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Full Name *</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Email Address *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Phone / WhatsApp *</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone or WhatsApp number"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Destination</label>
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Where would you like to travel?"
            className={inputClass}
          />
        </div>
        {!compact && (
          <>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Preferred Travel Date</label>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Trip Duration</label>
              <select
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
          <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Travelers</label>
          <input
            type="number"
            min={1}
            max={100}
            value={travelers}
            onChange={(e) => setTravelers(Number(e.target.value) || 1)}
            className={`${inputClass} tabular-nums`}
          />
        </div>
        {!compact && (
          <div>
            <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Estimated Budget (per person)</label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className={inputClass}
            >
              <option value="Under $250">Under $250</option>
              <option value="$250 – $500">$250 – $500</option>
              <option value="$500 – $1,200">$500 – $1,200</option>
              <option value="$1,200+">$1,200+</option>
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#12306B] mb-1.5">Notes or Preferences</label>
        <textarea
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Hotel style, flight needs, family/honeymoon preferences..."
          className={inputClass}
        />
      </div>

      {error && (
        <p className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D81B60] hover:bg-[#B0124D] disabled:opacity-60 text-white text-sm font-semibold rounded-[10px] transition-colors"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {submitting ? 'Submitting...' : 'Request Free Quote'}
      </button>
    </form>
  );
}
