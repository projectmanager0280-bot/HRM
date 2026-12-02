import React, { useEffect, useState } from 'react';
import { Clock, Coffee, LogIn, LogOut, Edit, Check, X } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PaginationMeta } from '../../types';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { DataTable, Column } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const AttendancePage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission('attendance:manage');

  const [tab, setTab] = useState<'logs' | 'corrections'>('logs');
  const [todayAtt, setTodayAtt] = useState<any>(null);
  const [workMode, setWorkMode] = useState<'ONSITE' | 'REMOTE'>('ONSITE');
  const [records, setRecords] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [corrections, setCorrections] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [corrOpen, setCorrOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [corrForm, setCorrForm] = useState({
    date: new Date().toISOString().split('T')[0],
    requestedStatus: 'PRESENT',
    reason: '',
  });
  const [manualForm, setManualForm] = useState({
    employeeId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'PRESENT',
    workMode: 'ONSITE',
    remarks: '',
  });

  const loadData = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      });
      const [todayRes, histRes, corrRes] = await Promise.all([
        api.get('/attendance/today'),
        api.get(`/attendance/history?${params.toString()}`),
        api.get('/attendance/corrections'),
      ]);
      setTodayAtt(todayRes.data.data);
      setRecords(histRes.data.data || []);
      if (histRes.data.meta) setMeta(histRes.data.meta);
      setCorrections(corrRes.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(1);
    if (canManage) {
      api.get('/employees?limit=100').then((r) => setEmployees(r.data.data || []));
    }
  }, [statusFilter, startDate, endDate]);

  const performShiftAction = async (endpoint: string) => {
    try {
      const res = await api.post(`/attendance/${endpoint}`, endpoint === 'check-in' ? { workMode } : {});
      showToast(res.data.message);
      loadData(1);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const submitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/attendance/corrections', corrForm);
      showToast('Correction request submitted');
      setCorrOpen(false);
      loadData(1);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const submitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/attendance/manual', manualForm);
      showToast('Manual attendance recorded');
      setManualOpen(false);
      loadData(1);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const reviewCorrection = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/attendance/corrections/${id}/review`, { status });
      showToast(`Correction ${status.toLowerCase()}`);
      loadData(1);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const columns: Column<any>[] = [
    {
      key: 'employee',
      header: 'Employee',
      render: (r) => (
        <div>
          <p className="font-medium text-[#1E293B]">
            {r.employee?.firstName} {r.employee?.lastName}
          </p>
          <p className="text-xs text-[#64748B]">{r.employee?.department?.name || r.employee?.employeeId}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (r) => <span className="text-xs font-medium">{new Date(r.date).toLocaleDateString()}</span>,
    },
    {
      key: 'checkIn',
      header: 'Check In',
      render: (r) => (
        <span className="text-xs">
          {r.checkIn ? new Date(r.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}
        </span>
      ),
    },
    {
      key: 'checkOut',
      header: 'Check Out',
      render: (r) => (
        <span className="text-xs">
          {r.checkOut ? new Date(r.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}
        </span>
      ),
    },
    {
      key: 'hours',
      header: 'Working / Break',
      render: (r) => (
        <span className="text-xs text-[#64748B]">
          {Math.floor((r.totalWorkingMinutes || 0) / 60)}h {(r.totalWorkingMinutes || 0) % 60}m ({r.breakMinutes || 0}m brk)
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  const onBreak = Boolean(todayAtt?.breakStart && !todayAtt?.breakEnd);

  return (
    <div>
      <PageHeader
        title="Attendance & Time Tracking"
        description="Check-in/check-out, break tracking, working hours, and correction approvals."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" icon={<Edit className="w-4 h-4" />} onClick={() => setCorrOpen(true)}>
              Request Correction
            </Button>
            {canManage && (
              <Button icon={<Clock className="w-4 h-4" />} onClick={() => setManualOpen(true)}>
                Add Manual Entry
              </Button>
            )}
          </div>
        }
      />

      {/* Live Daily Clock Card */}
      <Card className="mb-6 bg-gradient-to-r from-[#0B223D] to-[#133863] text-white border-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-blue-200">Today&apos;s Shift Status</p>
            <h2 className="text-xl font-bold mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
            <div className="flex flex-wrap gap-4 mt-2 text-xs text-blue-100">
              <span>Check-in: <strong>{todayAtt?.checkIn ? new Date(todayAtt.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</strong></span>
              <span>Check-out: <strong>{todayAtt?.checkOut ? new Date(todayAtt.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</strong></span>
              <span>Break: <strong>{todayAtt?.breakMinutes || 0} min</strong></span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!todayAtt?.checkIn && (
              <>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as 'ONSITE' | 'REMOTE')}
                  className="px-3 py-2 text-xs rounded-lg bg-white/10 text-white border border-white/20"
                >
                  <option value="ONSITE" className="text-slate-900">Office (Onsite)</option>
                  <option value="REMOTE" className="text-slate-900">Work From Home</option>
                </select>
                <Button icon={<LogIn className="w-4 h-4" />} onClick={() => performShiftAction('check-in')}>
                  Check In Now
                </Button>
              </>
            )}

            {todayAtt?.checkIn && !todayAtt?.checkOut && (
              <>
                {!onBreak ? (
                  <Button variant="outline" icon={<Coffee className="w-4 h-4" />} onClick={() => performShiftAction('break-start')}>
                    Start Break
                  </Button>
                ) : (
                  <Button variant="outline" icon={<Coffee className="w-4 h-4" />} onClick={() => performShiftAction('break-end')}>
                    End Break
                  </Button>
                )}
                <Button variant="danger" icon={<LogOut className="w-4 h-4" />} onClick={() => performShiftAction('check-out')}>
                  Check Out
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('logs')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === 'logs' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
            }`}
          >
            Attendance Logs
          </button>
          <button
            onClick={() => setTab('corrections')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === 'corrections' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
            }`}
          >
            Correction Requests ({corrections.filter((c) => c.status === 'PENDING').length})
          </button>
        </div>

        {tab === 'logs' && (
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg" />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-2.5 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg">
              <option value="">All Statuses</option>
              <option value="PRESENT">Present</option>
              <option value="LATE">Late</option>
              <option value="WFH">WFH</option>
              <option value="ON_LEAVE">On Leave</option>
              <option value="HALF_DAY">Half Day</option>
              <option value="ABSENT">Absent</option>
            </select>
          </div>
        )}
      </div>

      {tab === 'logs' ? (
        <DataTable columns={columns} data={records} loading={loading} meta={meta} onPageChange={loadData} />
      ) : (
        <Card padding={false}>
          <div className="divide-y divide-[#E2E8F0]">
            {corrections.length === 0 ? (
              <p className="p-8 text-center text-xs text-[#64748B]">No correction requests found</p>
            ) : (
              corrections.map((c) => (
                <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#1E293B]">
                        {c.employee.firstName} {c.employee.lastName}
                      </span>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      Date: <strong>{new Date(c.date).toLocaleDateString()}</strong> &bull; Requested: {c.requestedStatus} &bull; {c.reason}
                    </p>
                  </div>
                  {canManage && c.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <Button size="sm" icon={<Check className="w-3.5 h-3.5" />} onClick={() => reviewCorrection(c.id, 'APPROVED')}>
                        Approve
                      </Button>
                      <Button size="sm" variant="danger" icon={<X className="w-3.5 h-3.5" />} onClick={() => reviewCorrection(c.id, 'REJECTED')}>
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      <Modal open={corrOpen} onClose={() => setCorrOpen(false)} title="Request Attendance Correction">
        <form onSubmit={submitCorrection} className="space-y-3">
          <input type="date" required value={corrForm.date} onChange={(e) => setCorrForm({ ...corrForm, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={corrForm.requestedStatus} onChange={(e) => setCorrForm({ ...corrForm, requestedStatus: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="PRESENT">Present</option>
            <option value="WFH">Work From Home</option>
            <option value="HALF_DAY">Half Day</option>
          </select>
          <textarea required placeholder="Reason for correction..." value={corrForm.reason} onChange={(e) => setCorrForm({ ...corrForm, reason: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setCorrOpen(false)}>Cancel</Button><Button type="submit">Submit Request</Button></div>
        </form>
      </Modal>

      <Modal open={manualOpen} onClose={() => setManualOpen(false)} title="Manual Attendance Entry (Audit Logged)">
        <form onSubmit={submitManual} className="space-y-3">
          <select required value={manualForm.employeeId} onChange={(e) => setManualForm({ ...manualForm, employeeId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="">Select Employee</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.employeeId} - {emp.firstName} {emp.lastName}</option>
            ))}
          </select>
          <input type="date" required value={manualForm.date} onChange={(e) => setManualForm({ ...manualForm, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={manualForm.status} onChange={(e) => setManualForm({ ...manualForm, status: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
            <option value="HALF_DAY">Half Day</option>
            <option value="LATE">Late</option>
            <option value="WFH">WFH</option>
            <option value="ON_LEAVE">On Leave</option>
          </select>
          <input placeholder="Remarks" value={manualForm.remarks} onChange={(e) => setManualForm({ ...manualForm, remarks: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setManualOpen(false)}>Cancel</Button><Button type="submit">Save Entry</Button></div>
        </form>
      </Modal>
    </div>
  );
};
