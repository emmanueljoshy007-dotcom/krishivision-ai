import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Bot,
  CalendarDays,
  Camera,
  FlaskConical,
  Globe,
  History,
  LayoutDashboard,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Sprout,
  Stethoscope,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import BackendWakeBanner from './BackendWakeBanner';

export default function Layout() {
  const { user, logout } = useAuth();
  const { isMl, toggleLang } = useLang();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: isMl ? 'ഡാഷ്‌ബോർഡ്' : 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/scan', label: isMl ? 'വിള സ്കാനർ' : 'Crop Scanner', icon: Camera },
    { to: '/crop-advisor', label: isMl ? 'മണ്ണ് & വിള ഉപദേശകൻ' : 'Soil & Crop Advisor', icon: FlaskConical },
    { to: '/lifecycle', label: isMl ? 'വിള ജീവിതചക്രം' : 'Lifecycle Planner', icon: ListChecks },
    { to: '/symptom-checker', label: isMl ? 'ലക്ഷണ പരിശോധന' : 'Symptom Checker', icon: Stethoscope },
    { to: '/encyclopedia', label: isMl ? 'രോഗ വിവരശേഖരം' : 'Disease Guide', icon: BookOpen },
    { to: '/calendar', label: isMl ? 'കൃഷി കലണ്ടർ' : 'Farm Calendar', icon: CalendarDays },
    { to: '/assistant', label: isMl ? 'AI സഹായി' : 'AI Assistant', icon: Bot },
    { to: '/history', label: isMl ? 'സ്കാൻ ചരിത്രം' : 'Scan History', icon: History },
  ];

  if (user?.role === 'ADMIN') {
    navItems.push({ to: '/admin', label: isMl ? 'അഡ്മിൻ' : 'Admin Console', icon: ShieldCheck });
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderLinks = (onClick) =>
    navItems.map(({ to, label, icon: Icon, end }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        onClick={onClick}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
            isActive
              ? 'bg-[#1B5E20] text-white shadow-sm'
              : 'text-slate-700 hover:bg-emerald-50 hover:text-[#1B5E20]'
          }`
        }
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </NavLink>
    ));

  return (
    <div className="min-h-screen bg-[#F6FAF6] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-emerald-100 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-emerald-100 px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B5E20] text-white shadow-sm">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <p className="text-base font-bold text-[#144519]">{isMl ? 'കൃഷിവിഷൻ AI' : 'KrishiVision AI'}</p>
            <p className="text-[11px] text-slate-500">{isMl ? 'കേരള വിള ഡോക്ടർ' : 'Kerala Crop Doctor'}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">{renderLinks()}</nav>

        <div className="border-t border-emerald-100 p-3 space-y-2">
          <button
            type="button"
            onClick={toggleLang}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#1B5E20] transition hover:bg-emerald-100"
          >
            <Globe className="h-3.5 w-3.5" />
            {isMl ? 'Switch to English' : 'മലയാളത്തിലേക്ക് മാറ്റുക'}
          </button>

          {user ? (
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 text-left min-w-0"
              >
                <UserCircle className="h-5 w-5 text-[#1B5E20] shrink-0" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-800">{user.name}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">{user.role}</p>
                </div>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E20] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#144519]"
            >
              <LogIn className="h-4 w-4" />
              {isMl ? 'ലോഗിൻ / രജിസ്റ്റർ' : 'Sign In / Register'}
            </NavLink>
          )}
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-emerald-100 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-700 hover:bg-emerald-50"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <Sprout className="h-5 w-5 text-[#1B5E20]" />
            <span className="font-bold text-[#144519]">{isMl ? 'കൃഷിവിഷൻ AI' : 'KrishiVision AI'}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleLang}
          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#1B5E20]"
        >
          <Globe className="h-3.5 w-3.5" />
          {isMl ? 'EN' : 'ML'}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <div className="relative flex h-full w-72 flex-col bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-emerald-100">
              <span className="font-bold text-[#144519]">{isMl ? 'കൃഷിവിഷൻ AI' : 'KrishiVision AI'}</span>
              <button type="button" onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1">{renderLinks(() => setMobileOpen(false))}</nav>
            <div className="border-t border-emerald-100 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-700"
                >
                  <LogOut className="h-4 w-4" /> Logout ({user.name})
                </button>
              ) : (
                <NavLink
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E20] px-3 py-2.5 text-xs font-bold text-white"
                >
                  <LogIn className="h-4 w-4" /> Sign In / Register
                </NavLink>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
          <BackendWakeBanner />
          <Outlet />
          <footer className="mt-12 border-t border-emerald-100 pt-5 text-center text-xs text-slate-500">
            {isMl
              ? 'കൃഷിവിഷൻ AI വിവരങ്ങൾക്കായി മാത്രമാണ്. ചികിത്സയ്ക്ക് മുമ്പ് നിങ്ങളുടെ അടുത്തുള്ള കൃഷിഭവനുമായി ബന്ധപ്പെടുക.'
              : 'KrishiVision AI provides informational guidance based on KAU / ICAR references. Always confirm treatments with your local Krishi Bhavan officer.'}
          </footer>
        </div>
      </main>
    </div>
  );
}
