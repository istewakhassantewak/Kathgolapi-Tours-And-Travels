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
  hajj: 'Hajj',
  umrah: 'Umrah',
  'student-visa': 'Student Visa',
  other: 'Other Service',
};

const DETAIL_LABELS = {
  from: 'From',
  to: 'To',
  tripType: 'Trip Type',
  departureDate: 'Departure Date',
  returnDate: 'Return Date',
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
    const subject = `New ${serviceLabel} Enquiry: ${lead.fullName} (${lead.phone})`;

    const rows = [
      ['Type', serviceLabel],
      ['Full Name', lead.fullName],
      ['Phone / WhatsApp', lead.phone],
      ['Email', lead.email || 'Not provided'],
      ['Service / Package', lead.serviceTitle || lead.packageTitle || '—'],
      ['Destination', lead.destination || '—'],
      ['Travel Date', lead.travelDate || '—'],
      ['Duration', lead.duration || '—'],
      ['Travelers', String(lead.travelers || 1)],
      ['Budget', lead.budget || '—'],
      ['Source', lead.source || 'website'],
    ];

    if (lead.details && typeof lead.details === 'object') {
      for (const [key, val] of Object.entries(lead.details)) {
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          rows.push([DETAIL_LABELS[key] || key, String(val)]);
        }
      }
    }

    const textLines = [
      `New enquiry received on Kathgolapi Tours and Travels`,
      '',
      ...rows.map(([k, v]) => `${k}: ${v}`),
      '',
      'Message:',
      lead.message || '(No additional message)',
    ];

    const htmlRows = rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#12306b;white-space:nowrap;">${escapeHtml(k)}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(v)}</td></tr>`
      )
      .join('');

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;">
        <div style="background:#12306b;color:#ffffff;padding:18px 24px;border-radius:10px 10px 0 0;">
          <h2 style="margin:0;font-size:18px;">New ${escapeHtml(serviceLabel)} Enquiry</h2>
          <p style="margin:4px 0 0;font-size:12px;color:#e0f2fe;">Kathgolapi Tours and Travels</p>
        </div>
        <div style="border:1px solid #e2e8f0;border-top:none;border-radius:0 0 10px 10px;padding:16px 20px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">${htmlRows}</table>
          <div style="margin-top:16px;padding:12px 14px;background:#f5f8fc;border-radius:8px;">
            <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#12306b;">Message</p>
            <p style="margin:0;font-size:14px;white-space:pre-line;">${escapeHtml(lead.message || 'No additional message provided.')}</p>
          </div>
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
