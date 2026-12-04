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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/today', label: 'Today', icon: CalendarCheck },
  { to: '/import', label: 'Import', icon: Upload },
  { to: '/agents', label: 'Agents', icon: Bot },
  { to: '/approvals', label: 'Approvals', icon: CheckCircle2, showPendingBadge: true },
];

export default function Layout() {
  const { user, logout } = useAuth();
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
    <div className="min-h-screen text-white flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#121418]/95 backdrop-blur-xl border-r border-[#1F242D]">
        {/* Brand Mark */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-[#1F242D]">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1E6BFF] to-[#1557D6] flex items-center justify-center shadow-lg shadow-[#1E6BFF]/25 ring-1 ring-white/15">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-base tracking-tight text-white block">
              Present <span className="text-[#1E6BFF]">Sir</span>
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-[#9CA3AF]">
              Attendance AI
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#1E6BFF]/15 text-[#1E6BFF] border border-[#1E6BFF]/30 shadow-sm shadow-[#1E6BFF]/10'
                      : 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.showPendingBadge && pendingCount > 0 && (
                  <span className="tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EAB308] text-[#0B0C10]">
                    {pendingCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Compact Student Profile Card */}
        <div className="p-3.5 border-t border-[#1F242D]">
          <div className="p-3 rounded-xl bg-[#0B0C10] border border-[#1F242D] space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#1E6BFF]/15 border border-[#1E6BFF]/30 text-[#1E6BFF] flex items-center justify-center text-xs font-bold shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user?.name || 'Student'}
                </p>
                <p className="text-[11px] text-[#9CA3AF] truncate">
                  {sectionLabel || user?.email || 'No section set'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-[#9CA3AF] hover:text-white bg-[#121418] hover:bg-white/[0.06] border border-[#1F242D] hover:border-[#2E3646] transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-[#121418]/95 backdrop-blur-xl border-b border-[#1F242D]">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1E6BFF] to-[#1557D6] flex items-center justify-center shadow-md shadow-[#1E6BFF]/20">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight">
              Present <span className="text-[#1E6BFF]">Sir</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {pendingCount > 0 && (
              <NavLink
                to="/approvals"
                className="tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EAB308] text-[#0B0C10]"
              >
                {pendingCount}
              </NavLink>
            )}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-white/5 border border-[#1F242D] transition"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="px-3 pb-4 pt-2 border-t border-[#1F242D] space-y-1 bg-[#121418]">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-[#1E6BFF]/15 text-[#1E6BFF] border border-[#1E6BFF]/30'
                        : 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.04] border border-transparent'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.showPendingBadge && pendingCount > 0 && (
                    <span className="tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EAB308] text-[#0B0C10]">
                      {pendingCount}
                    </span>
                  )}
                </NavLink>
              );
            })}

            <div className="pt-3 mt-2 border-t border-[#1F242D] flex items-center justify-between px-2">
              <div className="min-w-0 pr-2">
                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                <p className="text-xs text-[#9CA3AF] truncate">{sectionLabel || user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#9CA3AF] hover:text-white border border-[#1F242D] bg-[#0B0C10] shrink-0"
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
