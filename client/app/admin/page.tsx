'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  FileCheck2,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Loader2,
  MapPin,
  Package,
  Plane,
  Route,
  Tags,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import type { AuditLogEntry, Lead } from '@/lib/types';

interface DashboardData {
  counts: {
    packages: number;
    destinations: number;
    themes: number;
    operators: number;
    blogs: number;
    banners: number;
    services?: number;
    visaServices?: number;
    popularRoutes?: number;
    airlines?: number;
    faqs: number;
    monthlyGuides: number;
    stats: number;
    leads: number;
    newLeads: number;
    users: number;
  };
  recentLeads: Lead[];
  recentLogs: AuditLogEntry[];
}

export default function AdminDashboardPage() {
  const { getIdToken } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await getIdToken(false);
        const res = await apiRequest<DashboardData>('/api/admin/dashboard', {}, token);
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Could not load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [getIdToken]);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#12306B]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 text-[#DC2626] rounded-[12px] p-4 text-sm">
        {error || 'Dashboard data is unavailable.'}
      </div>
    );
  }

  const cards = [
    { label: 'Packages', value: data.counts.packages, href: '/admin/packages', icon: Package },
    { label: 'Services', value: data.counts.services ?? 0, href: '/admin/services', icon: Briefcase },
    { label: 'Visa Processing', value: data.counts.visaServices ?? 0, href: '/admin/visa-services', icon: FileCheck2 },
    { label: 'Popular Routes', value: data.counts.popularRoutes ?? 0, href: '/admin/popular-routes', icon: Route },
    { label: 'Airlines', value: data.counts.airlines ?? 0, href: '/admin/airlines', icon: Plane },
    { label: 'Destinations', value: data.counts.destinations, href: '/admin/destinations', icon: MapPin },
    { label: 'New Enquiries', value: data.counts.newLeads, href: '/admin/leads', icon: Inbox, accent: true },
    { label: 'Total Enquiries', value: data.counts.leads, href: '/admin/leads', icon: Inbox },
    { label: 'Themes', value: data.counts.themes, href: '/admin/themes', icon: Tags },
    { label: 'Operators', value: data.counts.operators, href: '/admin/operators', icon: Building2 },
    { label: 'Blogs', value: data.counts.blogs, href: '/admin/blogs', icon: BookOpen },
    { label: 'Banners', value: data.counts.banners, href: '/admin/banners', icon: ImageIcon },
    { label: 'Monthly Guides', value: data.counts.monthlyGuides, href: '/admin/monthly-guides', icon: CalendarDays },
    { label: 'FAQs', value: data.counts.faqs, href: '/admin/faqs', icon: HelpCircle },
    { label: 'Stats', value: data.counts.stats, href: '/admin/stats', icon: BarChart3 },
    { label: 'Users', value: data.counts.users, href: '/admin/users', icon: Users },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#12306B]">Dashboard</h1>
          <p className="text-base sm:text-sm text-[#64748B] mt-0.5">
            Live overview of your website content, enquiries, and admin activity.
          </p>
        </div>
        <Link
          href="/admin/packages"
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center text-center px-4 py-2.5 bg-[#D81B60] hover:bg-[#B0124D] text-white text-sm font-semibold rounded-[10px] shrink-0"
        >
          Manage Packages
        </Link>
      </div>

      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-[14px] p-4 sm:p-5 shadow-[0_4px_20px_rgba(18,48,107,0.06)] hover:shadow-[0_6px_24px_rgba(18,48,107,0.12)] transition-shadow flex items-start justify-between gap-3 min-w-0"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#64748B] truncate">{card.label}</p>
                <p
                  className={`mt-1.5 font-display text-2xl font-bold tabular-nums ${
                    card.accent && card.value > 0 ? 'text-[#D81B60]' : 'text-[#12306B]'
                  }`}
                >
                  {card.value.toLocaleString('en-IN')}
                </p>
              </div>
              <div className={`p-2.5 rounded-[10px] shrink-0 ${card.accent ? 'bg-pink-50 text-[#D81B60]' : 'bg-[#E8F1FB] text-[#2B6CB0]'}`}>
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#12306B]">Recent Enquiries</h2>
            <Link href="/admin/leads" className="text-xs font-semibold text-[#2B6CB0] hover:text-[#D81B60]">
              View all
            </Link>
          </div>
          {data.recentLeads.length === 0 ? (
            <p className="text-sm text-[#64748B] py-6 text-center">No enquiries received yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentLeads.map((lead) => (
                <div key={lead._id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#12306B] truncate">{lead.fullName}</p>
                    <p className="text-xs text-[#64748B] truncate">
                      {lead.packageTitle || lead.destination || lead.email}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold capitalize px-2.5 py-1 rounded-[8px] bg-[#E8F1FB] text-[#12306B] shrink-0">
                    {lead.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-[16px] p-6 shadow-[0_4px_20px_rgba(18,48,107,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#12306B]">Recent Admin Activity</h2>
            <Link href="/admin/audit-logs" className="text-xs font-semibold text-[#2B6CB0] hover:text-[#D81B60]">
              View all
            </Link>
          </div>
          {data.recentLogs.length === 0 ? (
            <p className="text-sm text-[#64748B] py-6 text-center">No admin activity recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentLogs.map((log) => (
                <div key={log._id} className="py-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-[#12306B] truncate">
                      <span className="uppercase text-[11px] font-bold text-[#D81B60] mr-1.5">
                        {log.action}
                      </span>
                      {log.resource}
                    </p>
                    <span className="text-[11px] text-[#64748B] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] truncate mt-0.5">{log.summary}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
