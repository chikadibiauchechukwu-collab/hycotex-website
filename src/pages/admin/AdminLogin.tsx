import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AdminLogin() {
  useDocumentTitle('Admin Login — HYCOTEX Control Centre');
  const { isConfigured, loading: authLoading, user, signIn } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-graphite-950 text-sm text-charcoal-300">
        Checking session…
      </div>
    );
  }

  if (user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your authorised HYCOTEX staff email and password.');
      return;
    }
    setLoading(true);
    const res = await signIn(email.trim(), password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-graphite-950 px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-sm border border-white/10 bg-graphite-900/95 p-7 shadow-deep sm:p-9">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-teal-500/20 text-teal-300">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-300">
              HYCOTEX Nigeria Limited
            </p>
            <h1 className="font-display text-xl font-bold !text-white">Admin Control Centre</h1>
          </div>
        </div>

        {!isConfigured ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-sm border border-ember-400/40 bg-ember-500/10 p-4 text-sm text-ember-200">
              <p className="flex items-start gap-2 font-semibold">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember-400" aria-hidden="true" />
                Supabase Authentication is not configured yet.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-charcoal-300">
                For security, the admin dashboard is locked and does not use a hardcoded or fake password bypass.
              </p>
            </div>

            <div className="rounded-sm border border-white/10 bg-graphite-950 p-4 text-xs leading-relaxed text-charcoal-300">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-300">
                Required Environment Variables
              </p>
              <ul className="mt-2 space-y-1 font-mono text-[0.7rem] text-white">
                <li>VITE_SUPABASE_URL</li>
                <li>VITE_SUPABASE_ANON_KEY</li>
              </ul>
              <p className="mt-3 text-charcoal-400">
                Run <code className="text-teal-300">supabase/migrations/001_hycotex_admin_schema.sql</code> in your
                Supabase project, create staff users in Supabase Auth, and add the two keys to{' '}
                <code className="text-teal-300">.env</code>.
              </p>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-teal-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Return to public website
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {error && (
              <div className="rounded-sm border border-ember-400/40 bg-ember-500/10 p-3 text-xs text-ember-200" role="alert">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-300">
                Staff Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@hycotex.com"
                className="mt-1.5 w-full rounded-sm border border-white/15 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-300">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-sm border border-white/15 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <Button type="submit" size="lg" disabled={loading} className="w-full">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {loading ? 'Signing in…' : 'Sign in to Control Centre'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
