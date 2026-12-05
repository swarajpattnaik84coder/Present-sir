import { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  Upload,
  Bot,
  CheckCircle2,
  LogOut,
  Menu,
  X,
  GraduationCap,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import api from '../api/axios.js';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/today', label: 'Today', icon: CalendarCheck },
  { to: '/import', label: 'Import', icon: Upload },
  { to: '/agents', label: 'Agents', icon: Bot },
  { to: '/approvals', label: 'Approvals', icon: CheckCircle2, showPendingBadge: true },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const fetchPendingCount = useCallback(async () => {
    try {
      const res = await api.get('/agents/pending');
      setPendingCount((res.data.actions || []).length);
    } catch {
      // Silently ignore badge fetch errors
    }
  }, []);

  useEffect(() => {
    fetchPendingCount();
    const handleUpdate = () => fetchPendingCount();
    window.addEventListener('pending:updated', handleUpdate);
    return () => window.removeEventListener('pending:updated', handleUpdate);
  }, [fetchPendingCount]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sectionLabel = [
    user?.department,
    user?.semester ? `Sem ${user.semester}` : null,
    user?.section ? `Sec ${user.section}` : null,
  ]
    .filter(Boolean)
    .join(' • ');

  const initials = (user?.name || 'S')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F3E9D2] dark:bg-[#0E1718] text-[#132224] dark:text-[#F3E9D2] flex flex-col md:flex-row transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#FAF4E6] dark:bg-[#152224] border-r border-[#D8CCB2] dark:border-[#24383B]">
        {/* Brand Mark + Theme Toggle */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-[#D8CCB2] dark:border-[#24383B]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FF5733] dark:bg-[#FF6542] flex items-center justify-center border border-[#132224] dark:border-white/15 shadow-[2px_2px_0px_#132224] dark:shadow-none">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <span className="font-display font-bold text-base tracking-tight text-[#132224] dark:text-[#F3E9D2] block">
                Present <span className="text-[#FF5733] dark:text-[#FF6542]">Sir</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#4E6264] dark:text-[#94ABA8]">
                Attendance AI
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-[#132224] dark:text-[#F3E9D2] hover:border-[#132224] dark:hover:border-[#5FA8A1] transition-all"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#EAB308]" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#FF5733]/12 dark:bg-[#FF6542]/15 text-[#FF5733] dark:text-[#FF6542] border border-[#132224] dark:border-[#FF6542]/40 shadow-[2px_2px_0px_#132224] dark:shadow-none'
                      : 'text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] hover:bg-[#F3E9D2]/70 dark:hover:bg-white/[0.04] border border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.showPendingBadge && pendingCount > 0 && (
                  <span className="tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#D9822B] dark:bg-[#EAB308] text-white dark:text-[#0E1718]">
                    {pendingCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Compact Student Profile Card */}
        <div className="p-3.5 border-t border-[#D8CCB2] dark:border-[#24383B]">
          <div className="p-3 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 border border-[#4A827D]/30 dark:border-[#5FA8A1]/30 text-[#4A827D] dark:text-[#5FA8A1] flex items-center justify-center text-xs font-bold shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#132224] dark:text-[#F3E9D2] truncate">
                  {user?.name || 'Student'}
                </p>
                <p className="text-[11px] text-[#4E6264] dark:text-[#94ABA8] truncate">
                  {sectionLabel || user?.email || 'No section set'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1] transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-[#FAF4E6] dark:bg-[#152224] border-b border-[#D8CCB2] dark:border-[#24383B]">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FF5733] dark:bg-[#FF6542] flex items-center justify-center border border-[#132224] dark:border-white/15">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-base tracking-tight text-[#132224] dark:text-[#F3E9D2]">
              Present <span className="text-[#FF5733] dark:text-[#FF6542]">Sir</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <NavLink
                to="/approvals"
                className="tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#D9822B] dark:bg-[#EAB308] text-white dark:text-[#0E1718]"
              >
                {pendingCount}
              </NavLink>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-[#132224] dark:text-[#F3E9D2]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#EAB308]" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] border border-[#D8CCB2] dark:border-[#24383B] bg-[#F3E9D2] dark:bg-[#0E1718] transition"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="px-3 pb-4 pt-2 border-t border-[#D8CCB2] dark:border-[#24383B] space-y-1 bg-[#FAF4E6] dark:bg-[#152224]">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-[#FF5733]/12 dark:bg-[#FF6542]/15 text-[#FF5733] dark:text-[#FF6542] border border-[#132224] dark:border-[#FF6542]/40'
                        : 'text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] border border-transparent'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.showPendingBadge && pendingCount > 0 && (
                    <span className="tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#D9822B] dark:bg-[#EAB308] text-white dark:text-[#0E1718]">
                      {pendingCount}
                    </span>
                  )}
                </NavLink>
              );
            })}

            <div className="pt-3 mt-2 border-t border-[#D8CCB2] dark:border-[#24383B] flex items-center justify-between px-2">
              <div className="min-w-0 pr-2">
                <p className="text-sm font-bold text-[#132224] dark:text-[#F3E9D2] truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] truncate">
                  {sectionLabel || user?.email}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] border border-[#D8CCB2] dark:border-[#24383B] bg-[#F3E9D2] dark:bg-[#0E1718] shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
