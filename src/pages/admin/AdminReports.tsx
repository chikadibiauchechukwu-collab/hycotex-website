import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { formatNaira } from '@/lib/format';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AdminReports() {
  useDocumentTitle('CRM & Sales Analytics — HYCOTEX Admin');
  const [stats, setStats] = useState({
    enquiryConversion: '—',
    quoteAcceptance: '—',
    repeatCustomers: '0',
    outstandingQuotes: '0',
    pipelineValue: '—',
    totalCustomers: '0',
  });

  useEffect(() => {
    if (!supabase) return;
    Promise.all([
      supabase.from('enquiries').select('id, status'),
      supabase.from('quotations').select('id, status, total_amount_ngn'),
      supabase.from('orders').select('id, customer_id'),
      supabase.from('customers').select('id', { count: 'exact', head: true }),
      supabase.from('sales_deals').select('estimated_value_ngn, stage'),
    ]).then(([enq, quo, ord, cust, deals]) => {
      const enqList = enq.data ?? [];
      const converted = enqList.filter((e) => e.status === 'Converted').length;
      const convRate = enqList.length > 0 ? `${Math.round((converted / enqList.length) * 100)}%` : '—';

      const quoList = quo.data ?? [];
      const accepted = quoList.filter((q) => q.status === 'Accepted').length;
      const accRate = quoList.length > 0 ? `${Math.round((accepted / quoList.length) * 100)}%` : '—';
      const outstanding = quoList.filter((q) => q.status === 'Draft' || q.status === 'Sent').length;

      const orderCounts = new Map<string, number>();
      for (const o of ord.data ?? []) {
        if (o.customer_id) orderCounts.set(o.customer_id, (orderCounts.get(o.customer_id) ?? 0) + 1);
      }
      const repeat = Array.from(orderCounts.values()).filter((n) => n > 1).length;

      const activeDeals = (deals.data ?? []).filter((d) => d.stage !== 'Lost' && d.stage !== 'Completed');
      const pipelineSum = activeDeals.reduce((s, d) => s + Number(d.estimated_value_ngn || 0), 0);

      setStats({
        enquiryConversion: convRate,
        quoteAcceptance: accRate,
        repeatCustomers: String(repeat),
        outstandingQuotes: String(outstanding),
        pipelineValue: pipelineSum > 0 ? formatNaira(pipelineSum) : '—',
        totalCustomers: String(cust.count ?? 0),
      });
    });
  }, []);

  const cards = [
    { label: 'Enquiry conversion rate', value: stats.enquiryConversion },
    { label: 'Quotation acceptance rate', value: stats.quoteAcceptance },
    { label: 'Repeat customers', value: stats.repeatCustomers },
    { label: 'Outstanding quotations', value: stats.outstandingQuotes },
    { label: 'Sales pipeline value', value: stats.pipelineValue },
    { label: 'Total CRM customers', value: stats.totalCustomers },
  ];

  return (
    <AdminLayout
      title="CRM & Business Intelligence"
      subtitle="Metrics calculated strictly from confirmed Supabase records"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-sm border border-white/10 bg-graphite-900/90 p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-300">{c.label}</p>
              <BarChart3 className="h-4 w-4 text-charcoal-400" aria-hidden="true" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold text-white">{c.value}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
