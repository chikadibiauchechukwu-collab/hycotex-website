import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  ClipboardList,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import type { AdminRole } from '@/context/AdminAuthContext';

const ALL_ROLES: AdminRole[] = ['owner', 'admin', 'sales', 'inventory'];
const COMMERCIAL_ROLES: AdminRole[] = ['owner', 'admin', 'sales'];
const OPERATIONS_ROLES: AdminRole[] = ['owner', 'admin', 'inventory'];
const MANAGER_ROLES: AdminRole[] = ['owner', 'admin'];

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true, roles: ALL_ROLES },
  { to: '/admin/products', label: 'Products', icon: Package, roles: OPERATIONS_ROLES },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes, roles: OPERATIONS_ROLES },
  { to: '/admin/enquiries', label: 'Enquiries', icon: ClipboardList, roles: COMMERCIAL_ROLES },
  { to: '/admin/quotations', label: 'Quotations', icon: FileSpreadsheet, roles: COMMERCIAL_ROLES },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, roles: COMMERCIAL_ROLES },
  { to: '/admin/customers', label: 'Customers', icon: Users, roles: COMMERCIAL_ROLES },
  { to: '/admin/suppliers', label: 'Suppliers', icon: Building2, roles: OPERATIONS_ROLES },
  { to: '/admin/services', label: 'Services', icon: Wrench, roles: MANAGER_ROLES },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3, roles: MANAGER_ROLES },
  { to: '/admin/settings', label: 'Settings', icon: Settings, roles: MANAGER_ROLES },
] as const;

export function AdminLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { user, loading, signOut } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-graphite-950 text-sm text-charcoal-300">
        Verifying HYCOTEX session…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const currentNav = NAV_ITEMS.find((item) =>
    'end' in item && item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  );
  const accessDenied = Boolean(currentNav && !currentNav.roles.includes(user.role));

  const today = new Date().toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleLogout = () => {
    signOut();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-graphite-950 text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-teal-500 font-display text-sm font-black text-white">
            H
          </div>
          <div>
            <p className="font-display text-sm font-extrabold tracking-tight text-white">HYCOTEX</p>
            <p className="font-mono text-[0.52rem] uppercase tracking-[0.2em] text-teal-300">Control Centre</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-charcoal-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? item.end : false}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-sm px-3 py-2.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border border-teal-400/30 bg-teal-500/15 text-white'
                    : 'text-charcoal-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-sm px-3 py-2.5 text-xs font-semibold text-charcoal-300 transition-colors hover:bg-white/5 hover:text-ember-300"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-graphite-950 text-white lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
          <aside className="relative z-10 w-64 border-r border-white/10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-graphite-950/95 px-4 py-3 backdrop-blur-xl sm:gap-4 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-white/15 text-charcoal-300 hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold !text-white sm:text-xl">{title}</h1>
              {subtitle && <p className="truncate text-xs text-charcoal-400">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search admin…"
                aria-label="Search admin"
                className="w-48 rounded-sm border border-white/15 bg-graphite-900 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-charcoal-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-400 sm:inline">
              {today}
            </span>

            <button
              type="button"
              aria-label="Notifications"
              className="rounded-sm border border-white/15 bg-graphite-900 p-2 text-charcoal-300 hover:text-white"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 rounded-sm border border-white/15 bg-graphite-900 px-2.5 py-1.5">
              <div className="flex h-6 w-6 items-center justify-center rounded-sm bg-teal-500/20 font-mono text-[0.6rem] font-bold uppercase text-teal-300">
                {user.email.slice(0, 2)}
              </div>
              <div className="hidden text-left sm:block">
                <p className="max-w-[120px] truncate text-xs font-semibold text-white">{user.email}</p>
                <p className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-teal-300">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {accessDenied ? (
            <div className="mx-auto max-w-xl rounded-sm border border-ember-400/40 bg-ember-500/10 p-6 text-center">
              <h2 className="font-display text-lg font-bold !text-white">Access restricted</h2>
              <p className="mt-2 text-sm text-charcoal-300">
                Your role ({user.role}) does not have permission to view this area. Contact the HYCOTEX owner if
                you need access.
              </p>
              <Link
                to="/admin"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-sm border border-teal-400/40 px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-teal-300 hover:border-teal-400 hover:text-white"
              >
                Back to overview
              </Link>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
