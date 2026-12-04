import { Wrench } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { services } from '@/data/services';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AdminServices() {
  useDocumentTitle('Services — HYCOTEX Admin');

  return (
    <AdminLayout title="Engineering Services" subtitle="HYCOTEX installation, maintenance, and waterproofing services">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <div key={service.slug} className="rounded-sm border border-white/10 bg-graphite-900/90 p-5">
            <div className="flex items-center gap-2 text-teal-300">
              <Wrench className="h-4 w-4" aria-hidden="true" />
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em]">Active Service</span>
            </div>
            <h2 className="mt-2 font-display text-base font-bold !text-white">{service.name}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-charcoal-300">{service.summary}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
