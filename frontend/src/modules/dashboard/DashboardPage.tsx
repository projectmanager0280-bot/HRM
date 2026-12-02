import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  CalendarOff,
  Clock,
  AlertTriangle,
  Wallet,
  Briefcase,
  Cake,
  Award,
  CheckCircle2,
  LogIn,
  LogOut,
  ArrowRight,
  FileWarning,
  Megaphone,
  ListTodo,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Card, KpiCard } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

export const DashboardPage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<Record<string, any> | null>(null);
  const [departments, setDepartments] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [loading, setLoading] = useState(true);
  const [attLoading, setAttLoading] = useState(false);

  const loadDashboard = async (deptId = selectedDept) => {
    setLoading(true);
    try {
      const [dashRes, deptRes] = await Promise.all([
        api.get(`/dashboard${deptId ? `?departmentId=${deptId}` : ''}`),
        api.get('/departments'),
      ]);
      setData(dashRes.data.data);
      setDepartments(deptRes.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [selectedDept]);

  const handleAttendanceAction = async (action: 'check-in' | 'check-out') => {
    setAttLoading(true);
    try {
      const res = await api.post(`/attendance/${action}`, { workMode: 'ONSITE' });
      showToast(res.data.message);
      loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setAttLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-white border border-[#E2E8F0] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const mode = data?.mode || 'EMPLOYEE';

  if (mode === 'ADMIN' || mode === 'HR') {
    const k = data?.kpis || {};
    return (
      <div>
        <PageHeader
          title={mode === 'ADMIN' ? 'Executive HR Dashboard' : 'HR Operations Dashboard'}
          description={`Welcome back, ${user?.employee?.firstName || user?.email}. Live workforce & operational overview.`}
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#155DFC]"
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {hasPermission('employees:create') && (
                <Link to="/employees">
                  <Button icon={<UserPlus className="w-4 h-4" />}>Manage Employees</Button>
                </Link>
              )}
              {hasPermission('payroll:prepare') && (
                <Link to="/payroll">
                  <Button variant="outline" icon={<Wallet className="w-4 h-4" />}>
                    Payroll
                  </Button>
                </Link>
              )}
            </div>
          }
        />

        {/* Primary KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <KpiCard
            title="Total Workforce"
            value={k.totalEmployees ?? 0}
            subtitle={`${k.activeEmployees ?? 0} active • ${k.newHiresThisMonth ?? 0} new this month`}
            icon={<Users className="w-5 h-5" />}
            accent="blue"
          />
          <KpiCard
            title="Present Today"
            value={k.presentToday ?? 0}
            subtitle={`${k.lateArrivals ?? 0} late • ${k.employeesOnLeave ?? 0} on leave • ${k.absentToday ?? 0} absent`}
            icon={<UserCheck className="w-5 h-5" />}
            accent="green"
          />
          <KpiCard
            title="Pending Approvals"
            value={(k.pendingLeaveApprovals ?? 0) + (k.pendingCorrections ?? 0)}
            subtitle={`${k.pendingLeaveApprovals ?? 0} leave • ${k.pendingCorrections ?? 0} attendance`}
            icon={<AlertTriangle className="w-5 h-5" />}
            accent="amber"
          />
          <KpiCard
            title="Payroll Status"
            value={String(k.payrollStatus || 'DRAFT').replace('_', ' ')}
            subtitle={`Cycle ${k.payrollPeriod || '-'} • ${k.missingDocuments ?? 0} missing docs`}
            icon={<Wallet className="w-5 h-5" />}
            accent="navy"
          />
        </div>

        {/* Interactive Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-[#0B223D]">7-Day Attendance Overview</h3>
                <p className="text-xs text-[#64748B]">Daily check-in distribution across present, late, and leave</p>
              </div>
              <Link to="/attendance" className="text-xs text-[#155DFC] font-medium hover:underline">
                View Attendance &rarr;
              </Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.attendanceOverview || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="present" name="Present / WFH" fill="#155DFC" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="late" name="Late" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="onLeave" name="On Leave" fill="#64748B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-[#0B223D] mb-1">Employee Headcount Growth</h3>
            <p className="text-xs text-[#64748B] mb-4">6-month active headcount trend</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.employeeGrowth || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} allowDecimals={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="headcount" stroke="#155DFC" fill="#EFF6FF" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Middle Operational Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#0B223D]">Department Headcount</h3>
              <Link to="/organization" className="text-xs text-[#155DFC] hover:underline">
                Org Chart
              </Link>
            </div>
            <div className="space-y-3">
              {(data?.departmentDistribution || []).map((dept: { id: string; name: string; count: number }) => (
                <div key={dept.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-[#1E293B]">{dept.name}</span>
                    <span className="text-[#64748B]">{dept.count} staff</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#155DFC] rounded-full"
                      style={{
                        width: `${Math.min(100, Math.round((dept.count / Math.max(1, k.totalEmployees)) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#0B223D]">Pending Leave Approvals</h3>
              <Link to="/leave" className="text-xs text-[#155DFC] hover:underline">
                Review All
              </Link>
            </div>
            <div className="space-y-2.5">
              {(data?.pendingLeaves || []).length === 0 ? (
                <p className="text-xs text-[#64748B] py-6 text-center">No pending leave requests</p>
              ) : (
                data?.pendingLeaves?.map((lr: any) => (
                  <div key={lr.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#1E293B]">
                        {lr.employee.firstName} {lr.employee.lastName}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {lr.leaveType.name} &bull; {lr.totalDays} day(s)
                      </p>
                    </div>
                    <StatusBadge status={lr.status} />
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#0B223D]">Recruitment &amp; Onboarding</h3>
              <Link to="/recruitment" className="text-xs text-[#155DFC] hover:underline">
                Pipeline
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(data?.recruitmentPipeline || []).map((item: { stage: string; count: number }) => (
                  <span
                    key={item.stage}
                    className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#0B223D] text-xs font-medium"
                  >
                    {item.stage.replace(/_/g, ' ')}: <strong>{item.count}</strong>
                  </span>
                ))}
              </div>
              <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
                <p className="text-xs font-semibold text-[#64748B]">Active Onboarding</p>
                {(data?.onboardingProgress || []).length === 0 ? (
                  <p className="text-xs text-[#64748B]">All onboarding checklists completed</p>
                ) : (
                  data?.onboardingProgress?.map((ob: any) => (
                    <div key={ob.id} className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1E293B]">
                        {ob.employee.firstName} {ob.employee.lastName}
                      </span>
                      <span className="text-[#155DFC] font-semibold">
                        {ob.completedTasks}/{ob.totalTasks} tasks
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Bottom Celebrations & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <h3 className="text-sm font-semibold text-[#0B223D] mb-3 flex items-center gap-2">
              <Cake className="w-4 h-4 text-[#155DFC]" /> Birthdays &amp; Anniversaries
            </h3>
            <div className="space-y-2.5 text-xs">
              {(data?.upcomingBirthdays || []).map((b: any) => (
                <div key={b.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                  <span className="font-medium text-[#1E293B]">
                    🎂 {b.firstName} {b.lastName}
                  </span>
                  <span className="text-[#64748B]">
                    {new Date(b.dateOfBirth).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))}
              {(data?.workAnniversaries || []).map((a: any) => (
                <div key={a.id} className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/50">
                  <span className="font-medium text-[#1E293B] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#16A34A]" /> {a.firstName} {a.lastName}
                  </span>
                  <span className="text-[#16A34A] font-semibold">{a.yearsCompleted} yrs</span>
                </div>
              ))}
              {(data?.upcomingBirthdays || []).length === 0 && (data?.workAnniversaries || []).length === 0 && (
                <p className="text-[#64748B]">No upcoming celebrations in the next 30 days</p>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-[#0B223D] mb-3 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#155DFC]" /> Recent Announcements
            </h3>
            <div className="space-y-2.5">
              {(data?.announcements || []).slice(0, 4).map((ann: any) => (
                <div key={ann.id} className="p-2.5 rounded-lg border border-[#E2E8F0]">
                  <p className="text-xs font-semibold text-[#1E293B]">{ann.title}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">{ann.content}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-[#0B223D] mb-3">Recent System Activity</h3>
            <div className="space-y-2 text-xs">
              {(data?.recentActivities || []).slice(0, 6).map((act: any) => (
                <div key={act.id} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                  <div>
                    <span className="font-medium text-[#1E293B]">{act.action.replace(/_/g, ' ')}</span>
                    <p className="text-[11px] text-[#64748B]">{act.userEmail || 'System'}</p>
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (mode === 'MANAGER') {
    const k = data?.kpis || {};
    return (
      <div>
        <PageHeader
          title="Manager & Team Dashboard"
          description={`Team overview for ${user?.employee?.fullName || user?.email}`}
          actions={
            <div className="flex gap-2">
              <Link to="/leave">
                <Button variant="outline">Review Leave Requests</Button>
              </Link>
              <Link to="/tasks">
                <Button>Assign Task</Button>
              </Link>
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <KpiCard title="Team Members" value={k.teamSize ?? 0} icon={<Users className="w-5 h-5" />} accent="blue" />
          <KpiCard title="Present Today" value={k.presentToday ?? 0} icon={<UserCheck className="w-5 h-5" />} accent="green" />
          <KpiCard title="Pending Approvals" value={k.pendingApprovals ?? 0} icon={<CalendarOff className="w-5 h-5" />} accent="amber" />
          <KpiCard title="Open Team Tasks" value={k.openTasks ?? 0} icon={<ListTodo className="w-5 h-5" />} accent="navy" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-sm font-semibold text-[#0B223D] mb-4">My Team Roster</h3>
            <div className="divide-y divide-[#E2E8F0]">
              {(data?.teamMembers || []).map((m: any) => (
                <Link
                  key={m.id}
                  to={`/employees/${m.id}`}
                  className="py-2.5 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1E293B]">
                      {m.firstName} {m.lastName}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {m.employeeId} &bull; {m.designation?.name || 'Team Member'}
                    </p>
                  </div>
                  <StatusBadge status={m.status} />
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-[#0B223D] mb-4">Pending Team Leave Approvals</h3>
            <div className="space-y-3">
              {(data?.pendingLeaves || []).length === 0 ? (
                <p className="text-xs text-[#64748B] py-6 text-center">No pending approvals</p>
              ) : (
                data?.pendingLeaves?.map((lr: any) => (
                  <div key={lr.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#1E293B]">
                        {lr.employee.firstName} {lr.employee.lastName}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {lr.leaveType.name} ({lr.totalDays} days)
                      </p>
                    </div>
                    <Link to="/leave" className="text-xs font-medium text-[#155DFC] hover:underline">
                      Action &rarr;
                    </Link>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // EMPLOYEE SELF-SERVICE DASHBOARD
  const todayAtt = data?.todayAttendance;
  return (
    <div>
      <PageHeader
        title={`Welcome back, ${data?.employee?.firstName || user?.email}`}
        description={`${data?.employee?.designation?.name || 'Team Member'} • ${data?.employee?.department?.name || 'PulseHR'}`}
        actions={
          <div className="flex items-center gap-2.5">
            {!todayAtt?.checkIn ? (
              <Button
                loading={attLoading}
                icon={<LogIn className="w-4 h-4" />}
                onClick={() => handleAttendanceAction('check-in')}
              >
                Check In
              </Button>
            ) : !todayAtt?.checkOut ? (
              <Button
                variant="secondary"
                loading={attLoading}
                icon={<LogOut className="w-4 h-4" />}
                onClick={() => handleAttendanceAction('check-out')}
              >
                Check Out
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 text-[#16A34A] text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Shift Completed Today
              </span>
            )}
            <Link to="/leave">
              <Button variant="outline">Apply Leave</Button>
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          title="Today's Check-In"
          value={todayAtt?.checkIn ? new Date(todayAtt.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
          subtitle={todayAtt?.checkOut ? `Out: ${new Date(todayAtt.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Not checked out'}
          icon={<Clock className="w-5 h-5" />}
          accent="blue"
        />
        <KpiCard
          title="Working Hours"
          value={
            todayAtt?.totalWorkingMinutes
              ? `${Math.floor(todayAtt.totalWorkingMinutes / 60)}h ${todayAtt.totalWorkingMinutes % 60}m`
              : '0h 0m'
          }
          subtitle={todayAtt?.status ? `Status: ${todayAtt.status}` : 'Ready to check in'}
          icon={<UserCheck className="w-5 h-5" />}
          accent="green"
        />
        <KpiCard
          title="Profile Completion"
          value={`${data?.profileCompletion ?? 0}%`}
          subtitle="Keep your personal & bank info updated"
          icon={<FileWarning className="w-5 h-5" />}
          accent="amber"
        />
        <KpiCard
          title="Assigned Tasks"
          value={(data?.tasksAssigned || []).length}
          subtitle="Active tasks assigned to you"
          icon={<ListTodo className="w-5 h-5" />}
          accent="navy"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#0B223D]">Leave Balances</h3>
            <Link to="/leave" className="text-xs text-[#155DFC] hover:underline">
              Apply &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.leaveBalances || []).slice(0, 5).map((lb: any) => (
              <div key={lb.id} className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: lb.color }} />
                  <span className="text-xs font-medium text-[#1E293B]">{lb.leaveType}</span>
                </div>
                <span className="text-xs font-bold text-[#0B223D]">
                  {lb.available} / {lb.allocated} days
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#0B223D]">My Tasks</h3>
            <Link to="/tasks" className="text-xs text-[#155DFC] hover:underline">
              Board &rarr;
            </Link>
          </div>
          <div className="space-y-2.5">
            {(data?.tasksAssigned || []).length === 0 ? (
              <p className="text-xs text-[#64748B] py-6 text-center">No open tasks assigned</p>
            ) : (
              data?.tasksAssigned?.map((t: any) => (
                <div key={t.id} className="p-2.5 rounded-lg border border-[#E2E8F0] flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#1E293B]">{t.title}</p>
                    {t.dueDate && (
                      <p className="text-[11px] text-[#64748B]">Due {new Date(t.dueDate).toLocaleDateString()}</p>
                    )}
                  </div>
                  <StatusBadge status={t.priority} />
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#0B223D]">Recent Payslips &amp; Holidays</h3>
            <Link to="/payroll" className="text-xs text-[#155DFC] hover:underline">
              Payslips &rarr;
            </Link>
          </div>
          <div className="space-y-2.5">
            {(data?.recentPayslips || []).map((ps: any) => (
              <div key={ps.id} className="p-2.5 rounded-lg bg-[#EFF6FF] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B223D]">
                  {String(ps.month).padStart(2, '0')}/{ps.year} Payslip
                </span>
                <span className="font-bold text-[#155DFC]">₹{ps.netSalary.toLocaleString()}</span>
              </div>
            ))}
            <div className="border-t border-[#E2E8F0] pt-3 space-y-1.5">
              <p className="text-xs font-semibold text-[#64748B]">Upcoming Holidays</p>
              {(data?.upcomingHolidays || []).slice(0, 3).map((h: any) => (
                <div key={h.id} className="flex justify-between text-xs">
                  <span className="text-[#1E293B]">{h.name}</span>
                  <span className="text-[#64748B]">{new Date(h.date).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
