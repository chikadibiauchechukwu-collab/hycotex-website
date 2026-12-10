import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAdminAuth, type AdminRole } from '@/context/AdminAuthContext';
import { supabase } from '@/lib/supabase';
import type { DbProfile } from '@/services/adminApi';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AdminSettings() {
  useDocumentTitle('Settings & Staff — HYCOTEX Admin');
  const { isConfigured, user } = useAdminAuth();
  const [profiles, setProfiles] = useState<DbProfile[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('profiles')
      .select('id, full_name, email, role, is_active, created_at')
      .order('created_at', { ascending: true })
      .then(({ data, error: loadError }) => {
        if (loadError) setError(loadError.message);
        setProfiles((data as DbProfile[]) ?? []);
      });
  }, []);

  const activeOwners = profiles.filter((p) => p.role === 'owner' && p.is_active);
  const ownerProfile = activeOwners[0];

  const updateProfile = async (id: string, patch: { role?: AdminRole; is_active?: boolean }) => {
    if (!supabase || user?.role !== 'owner') return;
    const { error: updateError } = await supabase.from('profiles').update(patch).eq('id', id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setError('');
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  return (
    <AdminLayout title="System Settings & Staff" subtitle="Role-based access control and Supabase status">
      <div className="space-y-6">
        {error && (
          <div className="rounded-sm border border-ember-400/40 bg-ember-500/10 p-3 text-xs text-ember-200">
            {error}
          </div>
        )}
        <div className="rounded-sm border border-white/10 bg-graphite-900/90 p-6">
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-300">Business Owner</p>
          {ownerProfile ? (
            <>
              <p className="mt-2 text-sm font-semibold text-white">
                {ownerProfile.full_name} — {ownerProfile.email}
              </p>
              <p className="mt-1 text-xs text-charcoal-400">
                Active owner account. Only this role can assign staff roles or activation status.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm font-semibold text-ember-300">
              No active owner profile found. Verify the profiles table before making changes.
            </p>
          )}
          {activeOwners.length > 1 && (
            <p className="mt-2 text-xs font-semibold text-ember-300">
              Warning: {activeOwners.length} active owner accounts exist. Only one should hold the Owner role.
            </p>
          )}
        </div>

        <div className="rounded-sm border border-white/10 bg-graphite-900/90 p-6">
          <div className="flex items-center gap-2 text-teal-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em]">Session &amp; Role</span>
          </div>
          <p className="mt-2 text-sm text-white">Signed in as: {user?.email}</p>
          <p className="mt-1 text-xs text-charcoal-400">
            Role: <span className="text-teal-300 uppercase">{user?.role}</span> · Supabase:{' '}
            {isConfigured ? 'Connected' : 'Not configured'}
          </p>
        </div>

        <div className="rounded-sm border border-white/10 bg-graphite-900/90 p-6">
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-300">Staff Management</p>
          <p className="mt-1 text-xs text-charcoal-400">
            Only the <code className="text-teal-300">owner</code> role can change staff roles or activate/deactivate accounts (enforced by RLS).
          </p>
          {/* Mobile card view */}
          <div className="mt-4 space-y-3 sm:hidden">
            {profiles.map((p) => (
              <div key={p.id} className="rounded-sm border border-white/10 bg-graphite-950 p-3.5 text-xs">
                <p className="font-semibold text-white">{p.full_name}</p>
                <p className="mt-0.5 break-all text-charcoal-400">{p.email}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <select
                    disabled={user?.role !== 'owner'}
                    value={p.role}
                    onChange={(e) => void updateProfile(p.id, { role: e.target.value as AdminRole })}
                    aria-label={`Role for ${p.full_name}`}
                    className="min-h-[44px] flex-1 rounded-sm border border-white/15 bg-graphite-900 px-3 py-2 text-xs text-white disabled:opacity-60"
                  >
                    <option value="owner">owner</option>
                    <option value="admin">admin</option>
                    <option value="sales">sales</option>
                    <option value="inventory">inventory</option>
                  </select>
                  <button
                    type="button"
                    disabled={user?.role !== 'owner'}
                    onClick={() => void updateProfile(p.id, { is_active: !p.is_active })}
                    className={`min-h-[44px] rounded-sm border px-3 py-2 font-mono text-[0.6rem] uppercase disabled:opacity-60 ${
                      p.is_active
                        ? 'border-teal-400/30 bg-teal-500/15 text-teal-300'
                        : 'border-white/15 bg-graphite-900 text-charcoal-400'
                    }`}
                  >
                    {p.is_active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table view */}
          <div className="mt-4 hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 font-mono text-[0.58rem] uppercase text-charcoal-400">
                <tr>
                  <th className="py-2 pr-4">Staff</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {profiles.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 text-white">{p.full_name} ({p.email})</td>
                    <td className="py-2.5 pr-4">
                      <select
                        disabled={user?.role !== 'owner'}
                        value={p.role}
                        onChange={(e) => void updateProfile(p.id, { role: e.target.value as AdminRole })}
                        className="rounded-sm border border-white/15 bg-graphite-950 px-2 py-1 text-xs text-white disabled:opacity-60"
                      >
                        <option value="owner">owner</option>
                        <option value="admin">admin</option>
                        <option value="sales">sales</option>
                        <option value="inventory">inventory</option>
                      </select>
                    </td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        disabled={user?.role !== 'owner'}
                        onClick={() => void updateProfile(p.id, { is_active: !p.is_active })}
                        className={`rounded-sm border px-2 py-0.5 font-mono text-[0.55rem] uppercase disabled:opacity-60 ${
                          p.is_active
                            ? 'border-teal-400/30 bg-teal-500/15 text-teal-300'
                            : 'border-white/15 bg-graphite-950 text-charcoal-400'
                        }`}
                      >
                        {p.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
