import { Building2 } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AdminSuppliers() {
  useDocumentTitle('Suppliers — HYCOTEX Admin');

  return (
    <AdminLayout title="Supplier Management" subtitle="Manage verified OEMs, distributors, and sourcing partners">
      <div className="rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-12 text-center">
        <Building2 className="mx-auto h-9 w-9 text-charcoal-400" aria-hidden="true" />
        <h2 className="mt-4 font-display text-xl font-bold !text-white">No supplier records stored yet</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-charcoal-300">
          Supplier management is not available in this release. Supplier records currently need to be maintained
          directly in the database; contact persons, locations, and verification statuses can be stored there.
        </p>
      </div>
    </AdminLayout>
  );
}
