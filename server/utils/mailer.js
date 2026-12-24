import nodemailer from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env.js';
import { escapeHtml } from './sanitize.js';

let cachedTransporter = null;

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return cachedTransporter;
}

const SERVICE_LABELS = {
  tour: 'Tour Package',
  'air-ticket': 'Air Ticket',
  hotel: 'Hotel Booking',
  hajj: 'Umrah',
  umrah: 'Umrah',
  visa: 'Visa Processing',
  'student-visa': 'Student Visa',
  other: 'Other Service',
};

const DETAIL_LABELS = {
  scope: 'Type',
  from: 'From',
  fromCode: 'From Code',
  to: 'To',
  toCode: 'To Code',
  tripType: 'Trip Type',
  departureDate: 'Departure Date',
  returnDate: 'Return Date',
  destination: 'City / Destination',
  checkIn: 'Check-in Date',
  checkOut: 'Check-out Date',
  rooms: 'Rooms',
  hotelCategory: 'Hotel Category',
  adults: 'Adults',
  children: 'Children',
  infants: 'Infants',
  cabinClass: 'Cabin Class',
  preferredAirline: 'Preferred Airline',
  travelMonth: 'Travel Month',
  pilgrims: 'Number of Pilgrims',
  hotelPreference: 'Hotel Preference',
  roomSharing: 'Room Sharing',
  preferredCountry: 'Preferred Country',
  lastEducation: 'Last Education',
  passingYear: 'Passing Year',
  englishTestScore: 'English Test Score',
  intake: 'Intake',
  travelerType: 'Travel Style',
};

const VALUE_LABELS = {
  domestic: 'Domestic',
  international: 'International',
  'one-way': 'One-way',
  'round-trip': 'Round-trip',
  economy: 'Economy',
  'premium-economy': 'Premium Economy',
  business: 'Business',
  first: 'First Class',
  any: 'Any',
  '3-star': '3 Star',
  '4-star': '4 Star',
  '5-star': '5 Star',
  individual: 'Individual',
  couple: 'Couple',
  group: 'Group',
};

export async function sendNewLeadNotification(lead, settingsEmail = '') {
  try {
    const transporter = getTransporter();
    const toEmail = env.adminNotifyEmail || settingsEmail || env.firstAdminEmail;
    if (!transporter || !toEmail) {
      return { sent: false, reason: 'smtp-not-configured' };
    }

    const fromAddress = env.smtpFrom || env.smtpUser;
    const serviceLabel = SERVICE_LABELS[lead.serviceType] || 'Enquiry';
    const contactTag = lead.phone || lead.email || 'no contact';
    const subject = `New ${serviceLabel} Enquiry: ${lead.fullName} (${contactTag})`;

    const rows = [
      ['Type', serviceLabel],
      ['Full Name', lead.fullName],
      ['Phone / WhatsApp', lead.phone || 'Not provided'],
      ['Email', lead.email || 'Not provided'],
      ['City', lead.city || '—'],
      ['Country', lead.country || lead.countryCode || '—'],
      ['Service / Package', lead.serviceTitle || lead.packageTitle || '—'],
    ];

    if (lead.destination) rows.push(['Destination', lead.destination]);
    if (lead.travelDate) rows.push(['Travel Date', lead.travelDate]);
    if (lead.duration) rows.push(['Duration', lead.duration]);
    if ((lead.serviceType === 'air-ticket' || lead.serviceType === 'hotel') && lead.travelers) {
      rows.push(['Travelers', String(lead.travelers)]);
    }
    rows.push(['Source', lead.source || 'website']);

    if (lead.details && typeof lead.details === 'object') {
      for (const [key, val] of Object.entries(lead.details)) {
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          const strVal = String(val);
          rows.push([DETAIL_LABELS[key] || key, VALUE_LABELS[strVal] || strVal]);
        }
      }
    }

    const textLines = [
      `New enquiry received on Kathgolapi Tours and Travels`,
      '',
      ...rows.map(([k, v]) => `${k}: ${v}`),
      ...(lead.message ? ['', 'Message:', lead.message] : []),
    ];

    const htmlRows = rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#12306b;white-space:nowrap;">${escapeHtml(k)}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(v)}</td></tr>`
      )
      .join('');

    const messageHtml = lead.message
      ? `
          <div style="margin-top:16px;padding:12px 14px;background:#f5f8fc;border-radius:8px;">
            <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#12306b;">Message</p>
            <p style="margin:0;font-size:14px;white-space:pre-line;">${escapeHtml(lead.message)}</p>
          </div>`
      : '';

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;">
        <div style="background:#12306b;color:#ffffff;padding:18px 24px;border-radius:10px 10px 0 0;">
          <h2 style="margin:0;font-size:18px;">New ${escapeHtml(serviceLabel)} Enquiry</h2>
          <p style="margin:4px 0 0;font-size:12px;color:#e0f2fe;">Kathgolapi Tours and Travels</p>
        </div>
        <div style="border:1px solid #e2e8f0;border-top:none;border-radius:0 0 10px 10px;padding:16px 20px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">${htmlRows}</table>${messageHtml}
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      replyTo: lead.email || undefined,
      subject,
      text: textLines.join('\n'),
      html,
    });

    return { sent: true };
  } catch (err) {
    console.warn('Enquiry email notification skipped:', err?.message || 'SMTP error');
    return { sent: false, reason: 'smtp-error' };
  }
}

export async function sendAdminInviteEmail({ toEmail, inviteUrl, invitedByEmail, expiresAt }) {
  try {
    const transporter = getTransporter();
    if (!transporter || !toEmail) {
      return { sent: false, reason: 'smtp-not-configured' };
    }

    const fromAddress = env.smtpFrom || env.smtpUser;
    const expiryText = expiresAt ? new Date(expiresAt).toUTCString() : '48 hours';
    const subject = 'Admin Invite — Kathgolapi Tours and Travels';

    const text = [
      'You have been invited to join the Kathgolapi Tours and Travels admin panel.',
      '',
      `Invited by: ${invitedByEmail || 'Owner'}`,
      `This single-use link expires at: ${expiryText}`,
      '',
      'Accept your invite here:',
      inviteUrl,
      '',
      'If you did not expect this email, you can safely ignore it.',
    ].join('\n');

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;">
        <div style="background:#12306b;color:#ffffff;padding:18px 24px;border-radius:10px 10px 0 0;">
          <h2 style="margin:0;font-size:18px;">Admin Panel Invitation</h2>
          <p style="margin:4px 0 0;font-size:12px;color:#e0f2fe;">Kathgolapi Tours and Travels</p>
        </div>
        <div style="border:1px solid #e2e8f0;border-top:none;border-radius:0 0 10px 10px;padding:20px 24px;">
          <p style="margin:0 0 12px;font-size:14px;line-height:1.5;">
            You have been invited by <strong>${escapeHtml(invitedByEmail || 'the owner')}</strong> to join the admin panel.
          </p>
          <p style="margin:0 0 18px;font-size:13px;color:#475569;">
            This link works once and expires on <strong>${escapeHtml(expiryText)}</strong>.
          </p>
          <p style="margin:0 0 18px;">
            <a href="${escapeHtml(inviteUrl)}" style="display:inline-block;background:#d81b60;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 20px;border-radius:8px;">
              Accept Admin Invite
            </a>
          </p>
          <p style="margin:0;font-size:12px;color:#64748b;">
            If you did not expect this invitation, you can ignore this email.
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject,
      text,
      html,
    });

    return { sent: true };
  } catch {
    console.warn('Admin invite email could not be sent.');
    return { sent: false, reason: 'smtp-error' };
  }
}
