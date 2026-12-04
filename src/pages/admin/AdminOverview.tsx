import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  FileSpreadsheet,
  Package,
  Plus,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { fetchOverviewMetrics } from '@/services/adminApi';
import { enquiryReference } from '@/lib/enquiryMessage';
import { formatNaira } from '@/lib/format';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AdminOverview() {
  useDocumentTitle('Overview — HYCOTEX Admin');
  const [metrics, setMetrics] = useState<Awaited<ReturnType<typeof fetchOverviewMetrics>>>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchOverviewMetrics()
      .then((res) => {
        if (active) setMetrics(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const kpis = [
    { label: 'Total products', value: loading ? '…' : String(metrics?.totalProducts ?? 0), note: `${metrics?.totalCategories ?? 0} categories`, icon: Package },
    { label: 'In stock', value: loading ? '…' : String(metrics?.inStockCount ?? 0), note: `${metrics?.lowStockCount ?? 0} low-stock alerts`, icon: Boxes },
    { label: 'Sourcing required', value: loading ? '…' : String(metrics?.sourcingCount ?? 0), note: 'Sourced to order', icon: ClipboardList },
    { label: 'Pending enquiries', value: loading ? '…' : String(metrics?.pendingEnquiries ?? 0), note: 'New & under review', icon: ClipboardList },
    { label: 'Outstanding quotations', value: loading ? '…' : String(metrics?.outstandingQuotations ?? 0), note: 'Draft & sent', icon: FileSpreadsheet },
    { label: 'Confirmed orders', value: loading ? '…' : String(metrics?.confirmedOrders ?? 0), note: 'Active & delivered', icon: ShoppingCart },
    {
      label: 'Confirmed revenue',
      value: loading ? '…' : metrics && metrics.confirmedRevenueNgn > 0 ? formatNaira(metrics.confirmedRevenueNgn) : '—',
      note: 'Delivered orders only',
      icon: TrendingUp,
    },
    { label: 'Gross profit', value: '—', note: 'Requires verified cost & sales', icon: BarChart3 },
  ];

  const quickActions = [
    { to: '/admin/products', label: 'Add product', icon: Plus },
    { to: '/admin/inventory', label: 'Update inventory', icon: Boxes },
    { to: '/admin/enquiries', label: 'View enquiries', icon: ClipboardList },
    { to: '/admin/quotations', label: 'Create quotation', icon: FileSpreadsheet },
    { to: '/admin/customers', label: 'Add customer', icon: Users },
  ];

  return (
    <AdminLayout title="Business Overview" subtitle="HYCOTEX Nigeria Limited — Live Operations & Commercial Control">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-sm border border-white/10 bg-graphite-900/90 p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-charcoal-400">{kpi.label}</p>
                <Icon className="h-4 w-4 text-teal-300" aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-white">{kpi.value}</p>
              <p className="mt-1 text-xs text-charcoal-400">{kpi.note}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-sm border border-white/10 bg-graphite-900/90 p-5">
        <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-300">Quick Actions</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="inline-flex items-center gap-2 rounded-sm border border-white/15 bg-graphite-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-teal-400 hover:text-teal-300"
              >
                <Icon className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                {action.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-sm border border-white/10 bg-graphite-900/90 p-6">
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-300">Recent Enquiries</p>
          <h2 className="mt-1 font-display text-lg font-bold !text-white">Latest Customer Requests</h2>
          {metrics && metrics.recentEnquiries.length > 0 ? (
            <ul className="mt-4 divide-y divide-white/10 text-xs">
              {metrics.recentEnquiries.slice(0, 5).map((enq) => (
                <li key={enq.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-teal-300">
                      {enquiryReference(enq.id)}
                    </p>
                    <p className="mt-0.5 font-semibold text-white">{enq.full_name}</p>
                    <p className="text-[0.65rem] text-charcoal-400">
                      {new Date(enq.created_at).toLocaleString('en-NG', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                      {' · '}
                      {enq.notification_status === 'sent'
                        ? 'Notification email sent'
                        : enq.notification_status === 'failed'
                          ? 'Notification email failed'
                          : enq.notification_status === 'not_configured'
                            ? 'Email notification not configured'
                            : 'Notification pending'}
                    </p>
                  </div>
                  <span className="rounded-sm border border-teal-400/30 bg-teal-500/15 px-2 py-0.5 font-mono text-[0.55rem] uppercase text-teal-300">
                    {enq.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-sm border border-dashed border-white/15 bg-graphite-950/60 p-8 text-center">
              <ClipboardList className="mx-auto h-7 w-7 text-charcoal-400" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-white">No enquiries recorded yet</p>
              <p className="mt-1 text-xs text-charcoal-400">New website enquiries will appear here automatically.</p>
            </div>
          )}
        </section>

        <section className="rounded-sm border border-white/10 bg-graphite-900/90 p-6">
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-300">Recent Orders</p>
          <h2 className="mt-1 font-display text-lg font-bold !text-white">Order Fulfilment</h2>
          {metrics && metrics.recentOrders.length > 0 ? (
            <ul className="mt-4 divide-y divide-white/10 text-xs">
              {metrics.recentOrders.slice(0, 5).map((ord) => (
                <li key={ord.id} className="flex items-center justify-between py-2.5">
                  <span className="font-semibold text-white">{formatNaira(Number(ord.total_amount_ngn || 0))}</span>
                  <span className="rounded-sm border border-white/15 bg-graphite-950 px-2 py-0.5 font-mono text-[0.55rem] uppercase text-charcoal-300">
                    {ord.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-sm border border-dashed border-white/15 bg-graphite-950/60 p-8 text-center">
              <ShoppingCart className="mx-auto h-7 w-7 text-charcoal-400" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-white">No confirmed orders yet</p>
              <p className="mt-1 text-xs text-charcoal-400">Confirmed orders from quotations will appear here.</p>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
