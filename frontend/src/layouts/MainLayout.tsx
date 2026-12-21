import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  Clock,
  CalendarOff,
  Wallet,
  Briefcase,
  UserCheck,
  FileText,
  TrendingUp,
  CheckSquare,
  Megaphone,
  CalendarDays,
  Laptop,
  GraduationCap,
  BarChart3,
  Settings,
  Bell,
  Search,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
  KeyRound,
  UserCircle,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api, getErrorMessage } from '../services/api';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  permissions?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
  {
    label: 'Employees',
    to: '/employees',
    icon: <Users className="w-[18px] h-[18px]" />,
    permissions: ['employees:read_all', 'employees:read_team'],
  },
  { label: 'Organization', to: '/organization', icon: <Building2 className="w-[18px] h-[18px]" /> },
  { label: 'Attendance', to: '/attendance', icon: <Clock className="w-[18px] h-[18px]" /> },
  { label: 'Leave', to: '/leave', icon: <CalendarOff className="w-[18px] h-[18px]" /> },
  { label: 'Payroll', to: '/payroll', icon: <Wallet className="w-[18px] h-[18px]" /> },
  {
    label: 'Recruitment',
    to: '/recruitment',
    icon: <Briefcase className="w-[18px] h-[18px]" />,
    permissions: ['recruitment:read', 'recruitment:manage'],
  },
  {
    label: 'Onboarding',
    to: '/onboarding',
    icon: <UserCheck className="w-[18px] h-[18px]" />,
    permissions: ['onboarding:read', 'onboarding:manage'],
  },
  { label: 'Documents', to: '/documents', icon: <FileText className="w-[18px] h-[18px]" /> },
  { label: 'Performance', to: '/performance', icon: <TrendingUp className="w-[18px] h-[18px]" /> },
  { label: 'Tasks', to: '/tasks', icon: <CheckSquare className="w-[18px] h-[18px]" /> },
  { label: 'Announcements', to: '/announcements', icon: <Megaphone className="w-[18px] h-[18px]" /> },
  { label: 'Calendar', to: '/calendar', icon: <CalendarDays className="w-[18px] h-[18px]" /> },
  { label: 'Assets', to: '/assets', icon: <Laptop className="w-[18px] h-[18px]" /> },
  { label: 'Training', to: '/training', icon: <GraduationCap className="w-[18px] h-[18px]" /> },
  {
    label: 'Reports',
    to: '/reports',
    icon: <BarChart3 className="w-[18px] h-[18px]" />,
    permissions: ['reports:team', 'reports:hr', 'reports:all'],
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: <Settings className="w-[18px] h-[18px]" />,
    permissions: ['settings:read', 'settings:manage', 'users:read', 'roles:manage', 'audit:read'],
  },
];

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export const MainLayout: React.FC = () => {
  const { user, logout, hasPermission, refreshUser } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [changePwOpen, setChangePwOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    employees: Array<{ id: string; firstName: string; lastName: string; employeeId: string }>;
    tasks: Array<{ id: string; title: string; status: string }>;
    announcements: Array<{ id: string; title: string }>;
    jobs: Array<{ id: string; title: string; code: string }>;
  } | null>(null);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.data.unreadCount || 0);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 45000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (user?.mustChangePassword) {
      setChangePwOpen(true);
    }
  }, [user?.mustChangePassword]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setSearchResults(null);
  }, [location.pathname]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchResults(res.data.data);
      } catch {
        setSearchResults(null);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSubmitting(true);
    try {
      await api.post('/auth/change-password', pwForm);
      showToast('Password updated successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setChangePwOpen(false);
      await refreshUser();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setPwSubmitting(false);
    }
  };

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.permissions || hasPermission(...item.permissions)
  );

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const initials = user?.employee
    ? `${user.employee.firstName[0]}${user.employee.lastName[0]}`.toUpperCase()
    : user?.email?.[0]?.toUpperCase() || 'U';

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#0B223D] text-slate-200 flex flex-col transition-all duration-200 shrink-0 ${
          collapsed ? 'w-[72px]' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <Link to="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-[#155DFC] flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-sm">
              Z
            </div>
            {!collapsed && (
              <div className="leading-tight">
                <span className="font-bold text-white text-base tracking-tight block">Zulu HRM</span>
                <span className="text-[10px] text-blue-200/80 uppercase tracking-widest">Enterprise Suite</span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-300 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#155DFC] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-2.5 border-t border-white/10 hidden lg:block">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Collapse Menu</span></>}
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#64748B] hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumbs */}
            <nav className="hidden sm:flex items-center gap-1.5 text-sm text-[#64748B]">
              <Link to="/dashboard" className="hover:text-[#155DFC] font-medium">
                Zulu HRM
              </Link>
              {pathSegments.map((seg, idx) => {
                const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(seg);
                const label = isUuid ? 'Profile' : seg.replace(/-/g, ' ');
                return (
                  <React.Fragment key={idx}>
                    <span>/</span>
                    <span className="capitalize font-medium text-[#1E293B] truncate max-w-[160px]">
                      {label}
                    </span>
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          {/* Global Search + Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative w-44 sm:w-72">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search employees, tasks, jobs..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#155DFC] focus:bg-white"
              />
              {searchResults && (
                <div className="absolute right-0 left-0 mt-1.5 bg-white border border-[#E2E8F0] rounded-xl shadow-xl p-2 z-50 max-h-80 overflow-y-auto">
                  {searchResults.employees.length === 0 &&
                  searchResults.tasks.length === 0 &&
                  searchResults.announcements.length === 0 &&
                  searchResults.jobs.length === 0 ? (
                    <p className="text-xs text-[#64748B] p-3 text-center">No matching records</p>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.employees.map((e) => (
                        <button
                          key={e.id}
                          onClick={() => {
                            setSearchQuery('');
                            navigate(`/employees/${e.id}`);
                          }}
                          className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#EFF6FF] text-xs flex justify-between cursor-pointer"
                        >
                          <span className="font-medium text-[#1E293B]">
                            {e.firstName} {e.lastName}
                          </span>
                          <span className="text-[#64748B]">{e.employeeId}</span>
                        </button>
                      ))}
                      {searchResults.tasks.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => {
                            setSearchQuery('');
                            navigate('/tasks');
                          }}
                          className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#EFF6FF] text-xs flex justify-between cursor-pointer"
                        >
                          <span className="font-medium text-[#1E293B]">Task: {t.title}</span>
                          <span className="text-[#64748B]">{t.status}</span>
                        </button>
                      ))}
                      {searchResults.jobs.map((j) => (
                        <button
                          key={j.id}
                          onClick={() => {
                            setSearchQuery('');
                            navigate('/recruitment');
                          }}
                          className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#EFF6FF] text-xs flex justify-between cursor-pointer"
                        >
                          <span className="font-medium text-[#1E293B]">Job: {j.title}</span>
                          <span className="text-[#64748B]">{j.code}</span>
                        </button>
                      ))}
                      {searchResults.announcements.map((a) => (
                        <button
                          key={a.id}
                          onClick={() => {
                            setSearchQuery('');
                            navigate('/announcements');
                          }}
                          className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#EFF6FF] text-xs cursor-pointer font-medium text-[#1E293B]"
                        >
                          Announcement: {a.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Help */}
            <button
              onClick={() => setHelpOpen(true)}
              title="Help & Role Guide"
              className="p-2 rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#1E293B] cursor-pointer"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#1E293B] cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E2E8F0] rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#1E293B]">Notifications</span>
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs text-[#155DFC] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0]">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-[#64748B]">No notifications yet</p>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          onClick={async () => {
                            await api.patch(`/notifications/${n.id}/read`);
                            loadNotifications();
                            if (n.link) navigate(n.link);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 cursor-pointer ${
                            !n.isRead ? 'bg-[#EFF6FF]/60' : ''
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#1E293B]">{n.title}</p>
                          <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                  <Link
                    to="/notifications"
                    className="block text-center py-2.5 text-xs font-medium text-[#155DFC] border-t border-[#E2E8F0] hover:bg-slate-50"
                  >
                    View all notifications
                  </Link>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#155DFC] text-white text-xs font-semibold flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-semibold text-[#1E293B]">
                    {user?.employee?.fullName || user?.email}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{user?.roleDisplayName}</p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E2E8F0] rounded-xl shadow-xl z-50 py-1.5">
                  <div className="px-4 py-2.5 border-b border-[#E2E8F0]">
                    <p className="text-xs font-semibold text-[#1E293B] truncate">
                      {user?.employee?.fullName || user?.email}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">{user?.email}</p>
                    <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#155DFC]">
                      <ShieldCheck className="w-3 h-3" /> {user?.roleDisplayName}
                    </span>
                  </div>
                  {user?.employee && (
                    <button
                      onClick={() => navigate(`/employees/${user.employee!.id}`)}
                      className="w-full px-4 py-2 text-left text-xs text-[#1E293B] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <UserCircle className="w-4 h-4 text-[#64748B]" /> My Profile
                    </button>
                  )}
                  <button
                    onClick={() => setChangePwOpen(true)}
                    className="w-full px-4 py-2 text-left text-xs text-[#1E293B] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 text-[#64748B]" /> Change Password
                  </button>
                  <div className="border-t border-[#E2E8F0] my-1" />
                  <button
                    onClick={async () => {
                      await logout(false);
                      navigate('/login');
                    }}
                    className="w-full px-4 py-2 text-left text-xs text-[#DC2626] hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                  <button
                    onClick={async () => {
                      await logout(true);
                      navigate('/login');
                    }}
                    className="w-full px-4 py-2 text-left text-xs text-[#64748B] hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out All Devices
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Help Modal */}
      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="Zulu HRM Quick Guide">
        <div className="space-y-3 text-sm text-[#64748B]">
          <p>
            Welcome to <strong className="text-[#1E293B]">Zulu HRM</strong>. Your navigation menu and actions are
            automatically tailored to your role (<strong className="text-[#155DFC]">{user?.roleDisplayName}</strong>).
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li>Use the top search bar to quickly jump to employees, tasks, announcements, or open jobs.</li>
            <li>Check-in and check-out directly from your Dashboard or the Attendance module.</li>
            <li>Download official PDF payslips securely from the Payroll module.</li>
            <li>API documentation (Swagger/OpenAPI) is available on the backend at <code>/api-docs</code>.</li>
          </ul>
        </div>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        open={changePwOpen}
        onClose={() => {
          if (!user?.mustChangePassword) setChangePwOpen(false);
        }}
        title={user?.mustChangePassword ? 'Required: Set Your New Password' : 'Change Password'}
        subtitle="Use at least 8 characters with uppercase, lowercase, number, and special character."
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#1E293B] mb-1">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#155DFC]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1E293B] mb-1">New Password</label>
            <input
              type="password"
              required
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#155DFC]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1E293B] mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#155DFC]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            {!user?.mustChangePassword && (
              <Button type="button" variant="outline" onClick={() => setChangePwOpen(false)}>
                Cancel
              </Button>
            )}
            <Button type="submit" loading={pwSubmitting}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
