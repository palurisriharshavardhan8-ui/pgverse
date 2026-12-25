import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  BarChart3,
  BedDouble,
  Building2,
  ChevronDown,
  IndianRupee,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Wrench,
  X,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';

const OPERATOR_NAV = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/inventory', label: 'Bed Map & Rooms', icon: BedDouble, end: false },
  { to: '/app/leads', label: 'Leads & Visits', icon: UserPlus, end: false },
  { to: '/app/operations', label: 'Operations & SLA', icon: Wrench, end: false },
  { to: '/app/finance', label: 'Finance & Ledger', icon: IndianRupee, end: false },
  { to: '/app/reports', label: 'Reports & Sync', icon: BarChart3, end: false },
];

export function PortalShell() {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isPublicHome = location.pathname === '/';
  const isOperatorApp = location.pathname.startsWith('/app');

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f7f4] text-[#15171c]">
      <header
        className={cn(
          'sticky top-0 z-40 border-b backdrop-blur-md transition-colors',
          isPublicHome
            ? 'border-[#15171c]/8 bg-[#dfe7f1]/80'
            : 'border-slate-200/80 bg-white/90',
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            {isOperatorApp && (
              <button
                type="button"
                aria-label="Toggle workspace menu"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}

            <Link to="/" className="flex items-center gap-2">
              <span className="font-serif text-2xl font-semibold italic tracking-tight text-[#3e31f3]">
                pgverse
              </span>
            </Link>
          </div>

          {isPublicHome ? (
            <nav aria-label="Main" className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#15171c]">
              <a href="#stays" className="hover:text-[#3e31f3] transition-colors">
                Stays
              </a>
              <a href="#areas" className="hover:text-[#3e31f3] transition-colors">
                Areas
              </a>
              <a
                href="#owners"
                className="inline-flex items-center gap-1 hover:text-[#3e31f3] transition-colors"
              >
                Owners
                <ChevronDown className="h-3.5 w-3.5 text-[#63676f]" />
              </a>
              <a href="#how" className="hover:text-[#3e31f3] transition-colors">
                Guides
              </a>
              <a href="#faq" className="hover:text-[#3e31f3] transition-colors">
                Questions
              </a>
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-1 rounded-lg bg-slate-100/80 p-1 text-xs font-medium">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-1.5 transition-all',
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )
                }
              >
                {t('nav.public')}
              </NavLink>
              <NavLink
                to="/app"
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-1.5 transition-all',
                    isActive || isOperatorApp
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )
                }
              >
                {t('nav.ownerApp')}
              </NavLink>
              <NavLink
                to="/resident"
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-1.5 transition-all',
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )
                }
              >
                {t('nav.residentPortal')}
              </NavLink>
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-all',
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )
                }
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#3e31f3]" />
                {t('nav.superAdmin')}
              </NavLink>
            </nav>
          )}

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  <UserCheck className="h-3.5 w-3.5" />
                  {user.email ?? user.phone ?? 'Signed in'}
                </span>
                <Button variant="outline" size="sm" onClick={() => void signOut()}>
                  {t('nav.signOut')}
                </Button>
              </div>
            ) : (
              <>
                <Link
                  to="/auth/sign-in"
                  className="hidden sm:inline-block text-sm font-medium text-[#15171c] hover:text-[#3e31f3]"
                >
                  Log in
                </Link>
                {isPublicHome && (
                  <a
                    href="#stays"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#3e31f3] px-4 py-2 text-sm font-medium text-[#f8f7f4] transition-colors hover:bg-[#3125d4]"
                  >
                    Search stays
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {isOperatorApp ? (
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 bg-[#f8fafc]">
          <aside
            className={cn(
              'fixed inset-y-16 left-0 z-30 w-64 border-r border-slate-200/80 bg-white px-3 py-5 transition-transform lg:static lg:translate-x-0',
              mobileMenuOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full',
            )}
          >
            <div className="mb-5 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Active Property
              </p>
              <button
                type="button"
                className="mt-1 flex w-full items-center justify-between text-left text-sm font-semibold text-slate-900"
              >
                <span className="truncate">Sri Sai Co-Living • Madhapur</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
              </button>
              <p className="mt-1 text-[11px] text-slate-500">Hyderabad • 6 Beds (Demo)</p>
            </div>

            <nav className="space-y-1">
              {OPERATOR_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-indigo-50 text-[#3e31f3]'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-8 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-950">
                <Building2 className="h-3.5 w-3.5 text-[#3e31f3]" />
                India-First Ledger
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-indigo-700/90">
                All rent & deposits tracked in integer paise (INR) with UTC → IST display.
              </p>
            </div>
          </aside>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">
            <Outlet />
          </main>
        </div>
      ) : isPublicHome ? (
        <main className="flex-1">
          <Outlet />
        </main>
      ) : (
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-7 sm:px-6">
          <Outlet />
        </main>
      )}
    </div>
  );
}
