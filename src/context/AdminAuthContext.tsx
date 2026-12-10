import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type AdminRole = 'owner' | 'admin' | 'sales' | 'inventory';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
}

interface AdminAuthContextValue {
  isConfigured: boolean;
  loading: boolean;
  user: AdminUser | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

async function resolveActiveProfile(
  authUser: User | null,
): Promise<{ user: AdminUser | null; error: string | null }> {
  if (!authUser || !supabase) return { user: null, error: null };

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, is_active')
    .eq('id', authUser.id)
    .maybeSingle();

  if (error) {
    return { user: null, error: `Profile lookup failed: ${error.message}` };
  }

  if (!profile) {
    return { user: null, error: 'No staff profile found for this account. Contact the system owner.' };
  }

  if (!profile.is_active) {
    return { user: null, error: 'Your account is not active in HYCOTEX staff profiles. Contact the system owner.' };
  }

  if (
    profile.role !== 'owner' &&
    profile.role !== 'admin' &&
    profile.role !== 'sales' &&
    profile.role !== 'inventory'
  ) {
    return {
      user: null,
      error: 'Your staff profile has an unrecognised role. Contact the system owner.',
    };
  }

  const role: AdminRole = profile.role;

  return {
    user: {
      id: profile.id,
      email: profile.email || authUser.email || 'staff@hycotex.com',
      fullName: profile.full_name || authUser.email || 'HYCOTEX Staff',
      role,
      isActive: true,
    },
    error: null,
  };
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        const resolved = await resolveActiveProfile(data.session?.user ?? null);
        if (!mounted) return;
        setUser(resolved.user);
        setLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setUser(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      // Defer the profile lookup out of the auth callback. supabase-js holds an
      // internal auth lock while dispatching this event; awaiting a Supabase
      // query inside it can deadlock session refresh.
      setTimeout(() => {
        resolveActiveProfile(session?.user ?? null)
          .then((resolved) => {
            if (!mounted) return;
            setUser(resolved.user);
            setLoading(false);
          })
          .catch(() => {
            if (!mounted) return;
            setUser(null);
            setLoading(false);
          });
      }, 0);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      return {
        error: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: error.message || 'Authentication failed.' };
    }

    const resolved = await resolveActiveProfile(data.user);
    if (!resolved.user) {
      await supabase.auth.signOut();
      return {
        error: resolved.error || 'Your account is not active in HYCOTEX staff profiles. Contact the system owner.',
      };
    }

    setUser(resolved.user);
    return { error: null };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        loading,
        user,
        signIn,
        signOut,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
