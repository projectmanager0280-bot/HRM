import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Building2, Calendar, Edit3, GitCommit } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

const TABS = [
  'Overview',
  'Personal Info',
  'Employment',
  'Attendance',
  'Leave',
  'Payroll',
  'Documents',
  'Performance',
  'Assets',
  'Activity History',
] as const;

export const EmployeeProfilePage: React.FC = () => {
  const { id } = useParams();
  const { user, hasPermission } = useAuth();
  const { showToast } = useToast();

  const [emp, setEmp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Overview');

  const [editOpen, setEditOpen] = useState(false);
  const [lifecycleOpen, setLifecycleOpen] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});
  const [lifecycleForm, setLifecycleForm] = useState({
    eventType: 'PROMOTED',
    title: '',
    description: '',
    effectiveDate: new Date().toISOString().split('T')[0],
  });

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/employees/${id}`);
      const d = res.data.data;
      setEmp(d);
      setEditForm({
        phone: d.phone || '',
        personalEmail: d.personalEmail || '',
        address: d.address || '',
        city: d.city || '',
        emergencyContactName: d.emergencyContactName || '',
        emergencyContactPhone: d.emergencyContactPhone || '',
      });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadProfile();
  }, [id]);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/employees/${id}`, editForm);
      showToast('Profile updated');
      setEditOpen(false);
      loadProfile();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleLifecycle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/employees/${id}/lifecycle`, lifecycleForm);
      showToast('Lifecycle event recorded');
      setLifecycleOpen(false);
      loadProfile();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) return <div className="p-8 text-sm text-[#64748B]">Loading employee profile...</div>;
  if (!emp) return <div className="p-8 text-sm text-[#DC2626]">Employee profile unavailable.</div>;

  const isSelf = user?.employee?.id === emp.id;
  const canEdit = isSelf || hasPermission('employees:update');

  return (
    <div>
      <Link to="/employees" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#155DFC] mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Employees
      </Link>

      {/* Profile Hero */}
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#0B223D] text-white text-xl font-bold flex items-center justify-center">
              {emp.firstName[0]}
              {emp.lastName[0]}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold text-[#0B223D]">
                  {emp.firstName} {emp.lastName}
                </h1>
                <StatusBadge status={emp.status} />
                <StatusBadge status={emp.lifecycleStage} variant="info" />
              </div>
              <p className="text-sm text-[#64748B] mt-0.5">
                {emp.designation?.name || 'Employee'} &bull; {emp.department?.name || 'General'} &bull;{' '}
                <span className="font-mono text-xs">{emp.employeeId}</span>
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#64748B]">
                <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {emp.workEmail}</span>
                {emp.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {emp.phone}</span>}
                {emp.branch && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {emp.branch.name}</span>}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <Button variant="outline" icon={<Edit3 className="w-4 h-4" />} onClick={() => setEditOpen(true)}>
                Edit Details
              </Button>
            )}
            {hasPermission('employees:update') && (
              <Button icon={<GitCommit className="w-4 h-4" />} onClick={() => setLifecycleOpen(true)}>
                Lifecycle Action
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E2E8F0] mb-6 pb-px">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              activeTab === tab
                ? 'border-[#155DFC] text-[#155DFC]'
                : 'border-transparent text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-sm font-semibold text-[#0B223D] mb-4">Employment Snapshot</h3>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div><dt className="text-[#64748B]">Department</dt><dd className="font-semibold mt-0.5">{emp.department?.name || '-'}</dd></div>
              <div><dt className="text-[#64748B]">Designation</dt><dd className="font-semibold mt-0.5">{emp.designation?.name || '-'}</dd></div>
              <div><dt className="text-[#64748B]">Reporting Manager</dt><dd className="font-semibold mt-0.5">{emp.reportingManager ? `${emp.reportingManager.firstName} ${emp.reportingManager.lastName}` : 'None'}</dd></div>
              <div><dt className="text-[#64748B]">Joining Date</dt><dd className="font-semibold mt-0.5">{new Date(emp.joiningDate).toLocaleDateString()}</dd></div>
              <div><dt className="text-[#64748B]">Work Mode</dt><dd className="font-semibold mt-0.5">{emp.workLocationType}</dd></div>
              <div><dt className="text-[#64748B]">Employment Type</dt><dd className="font-semibold mt-0.5">{emp.employmentType.replace('_', ' ')}</dd></div>
            </dl>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold text-[#0B223D] mb-4">Direct Reports ({emp.directReports?.length || 0})</h3>
            {emp.directReports?.length ? (
              <div className="space-y-2">
                {emp.directReports.map((dr: any) => (
                  <Link key={dr.id} to={`/employees/${dr.id}`} className="flex justify-between p-2 rounded-lg bg-slate-50 hover:bg-[#EFF6FF] text-xs">
                    <span className="font-medium text-[#1E293B]">{dr.firstName} {dr.lastName}</span>
                    <span className="text-[#64748B]">{dr.designation?.name || dr.employeeId}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">No direct reports assigned.</p>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'Personal Info' && (
        <Card>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div><dt className="text-[#64748B]">Personal Email</dt><dd className="font-semibold mt-1">{emp.personalEmail || '-'}</dd></div>
            <div><dt className="text-[#64748B]">Phone</dt><dd className="font-semibold mt-1">{emp.phone || '-'}</dd></div>
            <div><dt className="text-[#64748B]">Date of Birth</dt><dd className="font-semibold mt-1">{emp.dateOfBirth ? new Date(emp.dateOfBirth).toLocaleDateString() : '-'}</dd></div>
            <div><dt className="text-[#64748B]">Gender</dt><dd className="font-semibold mt-1">{emp.gender || '-'}</dd></div>
            <div><dt className="text-[#64748B]">Address</dt><dd className="font-semibold mt-1">{emp.address || '-'} {emp.city || ''}</dd></div>
            <div><dt className="text-[#64748B]">Emergency Contact</dt><dd className="font-semibold mt-1">{emp.emergencyContactName || '-'} ({emp.emergencyContactPhone || '-'})</dd></div>
          </dl>
        </Card>
      )}

      {activeTab === 'Employment' && (
        <Card>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div><dt className="text-[#64748B]">Branch</dt><dd className="font-semibold mt-1">{emp.branch?.name || '-'}</dd></div>
            <div><dt className="text-[#64748B]">Work Shift</dt><dd className="font-semibold mt-1">{emp.workShift?.name || 'General Shift'}</dd></div>
            <div><dt className="text-[#64748B]">Probation Period</dt><dd className="font-semibold mt-1">{emp.probationMonths} months</dd></div>
            <div><dt className="text-[#64748B]">Confirmation Date</dt><dd className="font-semibold mt-1">{emp.confirmationDate ? new Date(emp.confirmationDate).toLocaleDateString() : 'Pending / N/A'}</dd></div>
            <div><dt className="text-[#64748B]">System Role</dt><dd className="font-semibold mt-1">{emp.user?.role?.displayName || '-'}</dd></div>
          </dl>
        </Card>
      )}

      {activeTab === 'Attendance' && (
        <Card>
          <h3 className="text-sm font-semibold text-[#0B223D] mb-3">Recent Attendance Records</h3>
          <div className="space-y-2">
            {(emp.recentAttendance || []).map((a: any) => (
              <div key={a.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 text-xs">
                <span className="font-medium">{new Date(a.date).toLocaleDateString()}</span>
                <span className="text-[#64748B]">
                  {a.checkIn ? new Date(a.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'} -{' '}
                  {a.checkOut ? new Date(a.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--'}
                </span>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'Leave' && (
        <Card>
          <h3 className="text-sm font-semibold text-[#0B223D] mb-3">Current Year Leave Balances</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(emp.leaveBalances || []).map((b: any) => (
              <div key={b.id} className="p-3 rounded-xl border border-[#E2E8F0]">
                <p className="text-xs font-semibold text-[#1E293B]">{b.leaveType.name}</p>
                <p className="text-lg font-bold text-[#155DFC] mt-1">
                  {Math.max(0, b.allocated + b.carriedForward - b.used - b.pending)} left
                </p>
                <p className="text-[11px] text-[#64748B]">Allocated: {b.allocated} • Used: {b.used}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'Payroll' && (
        <Card>
          <div className="space-y-4">
            {emp.bankName ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div><span className="text-[#64748B] block">Bank</span><strong>{emp.bankName}</strong></div>
                <div><span className="text-[#64748B] block">Account No.</span><strong>{emp.accountNumber || '-'}</strong></div>
                <div><span className="text-[#64748B] block">IFSC</span><strong>{emp.ifscCode || '-'}</strong></div>
                <div><span className="text-[#64748B] block">PAN</span><strong>{emp.panNumber || '-'}</strong></div>
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">Financial &amp; bank details are restricted to authorized personnel.</p>
            )}
            <div className="space-y-2">
              {(emp.recentPayslips || []).map((p: any) => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] text-xs">
                  <span className="font-semibold">{p.payslipNumber} ({p.month}/{p.year})</span>
                  <span className="font-bold text-[#155DFC]">Net: ₹{p.netSalary.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'Documents' && (
        <Card>
          {(emp.documents || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No documents uploaded yet.</p>
          ) : (
            <div className="space-y-2">
              {emp.documents.map((d: any) => (
                <div key={d.id} className="flex items-center justify-between p-2.5 rounded-lg border border-[#E2E8F0] text-xs">
                  <span className="font-medium">{d.title} ({d.category})</span>
                  <StatusBadge status={d.isVerified ? 'VERIFIED' : 'PENDING'} />
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'Performance' && (
        <Card>
          <h3 className="text-sm font-semibold text-[#0B223D] mb-3">Goals &amp; Reviews</h3>
          <div className="space-y-2">
            {(emp.goals || []).map((g: any) => (
              <div key={g.id} className="p-3 rounded-lg border border-[#E2E8F0] flex justify-between text-xs">
                <span className="font-medium">{g.title}</span>
                <span className="font-semibold text-[#155DFC]">{g.progressPercent}%</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'Assets' && (
        <Card>
          {(emp.assetsAssigned || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No assets assigned to this employee.</p>
          ) : (
            <div className="space-y-2">
              {emp.assetsAssigned.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between p-2.5 rounded-lg border border-[#E2E8F0] text-xs">
                  <span>{a.name} ({a.assetCode})</span>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'Activity History' && (
        <Card>
          <div className="space-y-3">
            {(emp.lifecycleEvents || []).map((ev: any) => (
              <div key={ev.id} className="flex items-start justify-between p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                <div>
                  <p className="font-semibold text-[#0B223D]">{ev.title}</p>
                  {ev.description && <p className="text-[#64748B] mt-0.5">{ev.description}</p>}
                </div>
                <span className="text-[#64748B] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {new Date(ev.effectiveDate).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Update Personal Details">
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <input
            placeholder="Phone"
            value={editForm.phone || ''}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
          <input
            placeholder="Personal Email"
            value={editForm.personalEmail || ''}
            onChange={(e) => setEditForm({ ...editForm, personalEmail: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
          <input
            placeholder="Address"
            value={editForm.address || ''}
            onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
          <input
            placeholder="Emergency Contact Name"
            value={editForm.emergencyContactName || ''}
            onChange={(e) => setEditForm({ ...editForm, emergencyContactName: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
          <input
            placeholder="Emergency Contact Phone"
            value={editForm.emergencyContactPhone || ''}
            onChange={(e) => setEditForm({ ...editForm, emergencyContactPhone: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* Lifecycle Action Modal */}
      <Modal open={lifecycleOpen} onClose={() => setLifecycleOpen(false)} title="Record Lifecycle Event">
        <form onSubmit={handleLifecycle} className="space-y-3">
          <select
            value={lifecycleForm.eventType}
            onChange={(e) => setLifecycleForm({ ...lifecycleForm, eventType: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          >
            <option value="CONFIRMED">Confirm Probation</option>
            <option value="PROMOTED">Promotion</option>
            <option value="TRANSFERRED">Department / Location Transfer</option>
            <option value="RESIGNED">Resignation Submitted</option>
            <option value="TERMINATED">Termination</option>
            <option value="OFFBOARDED">Move to Alumni</option>
          </select>
          <input
            required
            placeholder="Event Title (e.g. Promoted to Senior Engineer)"
            value={lifecycleForm.title}
            onChange={(e) => setLifecycleForm({ ...lifecycleForm, title: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
          <textarea
            placeholder="Notes / Remarks"
            value={lifecycleForm.description}
            onChange={(e) => setLifecycleForm({ ...lifecycleForm, description: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
          <input
            type="date"
            value={lifecycleForm.effectiveDate}
            onChange={(e) => setLifecycleForm({ ...lifecycleForm, effectiveDate: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setLifecycleOpen(false)}>Cancel</Button>
            <Button type="submit">Record Event</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
