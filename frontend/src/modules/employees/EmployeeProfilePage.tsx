import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Edit3, GitCommit, Trash2 } from 'lucide-react';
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
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const { showToast } = useToast();

  const [emp, setEmp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Overview');

  const [departments, setDepartments] = useState<Array<{ id: string; name: string }>>([]);
  const [designations, setDesignations] = useState<Array<{ id: string; name: string }>>([]);
  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [managers, setManagers] = useState<Array<{ id: string; firstName: string; lastName: string; employeeId: string }>>([]);

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lifecycleOpen, setLifecycleOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});
  const [lifecycleForm, setLifecycleForm] = useState({
    eventType: 'PROMOTED',
    title: '',
    description: '',
    effectiveDate: new Date().toISOString().split('T')[0],
  });

  const canUpdateEmployee = hasPermission('employees:update');
  const canDeactivateEmployee = hasPermission('employees:deactivate');
  const canViewFinancial = hasPermission('employees:financial_read');

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/employees/${id}`);
      const d = res.data.data;
      setEmp(d);
      setEditForm({
        firstName: d.firstName || '',
        lastName: d.lastName || '',
        workEmail: d.workEmail || '',
        phone: d.phone || '',
        personalEmail: d.personalEmail || '',
        dateOfBirth: d.dateOfBirth ? String(d.dateOfBirth).split('T')[0] : '',
        gender: d.gender || 'PREFER_NOT_TO_SAY',
        address: d.address || '',
        city: d.city || '',
        state: d.state || '',
        postalCode: d.postalCode || '',
        emergencyContactName: d.emergencyContactName || '',
        emergencyContactPhone: d.emergencyContactPhone || '',
        emergencyContactRelation: d.emergencyContactRelation || '',
        departmentId: d.departmentId || '',
        designationId: d.designationId || '',
        branchId: d.branchId || '',
        reportingManagerId: d.reportingManagerId || '',
        employmentType: d.employmentType || 'FULL_TIME',
        workLocationType: d.workLocationType || 'ONSITE',
        joiningDate: d.joiningDate ? String(d.joiningDate).split('T')[0] : '',
        status: d.status || 'ACTIVE',
        bankName: d.bankName || '',
        accountHolderName: d.accountHolderName || '',
        accountNumber: d.accountNumber || '',
        ifscCode: d.ifscCode || '',
        panNumber: d.panNumber || '',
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

  useEffect(() => {
    if (!canUpdateEmployee) return;
    Promise.all([
      api.get('/departments'),
      api.get('/designations'),
      api.get('/organization/branches'),
      api.get('/employees?limit=100'),
    ])
      .then(([d, ds, b, emps]) => {
        setDepartments(d.data.data || []);
        setDesignations(ds.data.data || []);
        setBranches(b.data.data || []);
        setManagers((emps.data.data || []).filter((m: any) => m.id !== id));
      })
      .catch(() => {});
  }, [canUpdateEmployee, id]);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = canUpdateEmployee
        ? {
            firstName: editForm.firstName.trim(),
            lastName: editForm.lastName.trim(),
            workEmail: editForm.workEmail.trim(),
            phone: editForm.phone || null,
            personalEmail: editForm.personalEmail || '',
            dateOfBirth: editForm.dateOfBirth || null,
            gender: editForm.gender || null,
            address: editForm.address || null,
            city: editForm.city || null,
            state: editForm.state || null,
            postalCode: editForm.postalCode || null,
            emergencyContactName: editForm.emergencyContactName || null,
            emergencyContactPhone: editForm.emergencyContactPhone || null,
            emergencyContactRelation: editForm.emergencyContactRelation || null,
            departmentId: editForm.departmentId || null,
            designationId: editForm.designationId || null,
            branchId: editForm.branchId || null,
            reportingManagerId: editForm.reportingManagerId || null,
            employmentType: editForm.employmentType,
            workLocationType: editForm.workLocationType,
            joiningDate: editForm.joiningDate || undefined,
            status: editForm.status,
            ...(canViewFinancial
              ? {
                  bankName: editForm.bankName || null,
                  accountHolderName: editForm.accountHolderName || null,
                  accountNumber: editForm.accountNumber || null,
                  ifscCode: editForm.ifscCode || null,
                  panNumber: editForm.panNumber || null,
                }
              : {}),
          }
        : {
            phone: editForm.phone || null,
            personalEmail: editForm.personalEmail || '',
            address: editForm.address || null,
            city: editForm.city || null,
            state: editForm.state || null,
            postalCode: editForm.postalCode || null,
            emergencyContactName: editForm.emergencyContactName || null,
            emergencyContactPhone: editForm.emergencyContactPhone || null,
            emergencyContactRelation: editForm.emergencyContactRelation || null,
          };

      await api.put(`/employees/${id}`, payload);
      showToast('Employee profile updated successfully');
      setEditOpen(false);
      loadProfile();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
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

  const handleDeleteEmployee = async () => {
    setDeleting(true);
    try {
      await api.delete(`/employees/${id}`);
      showToast('Employee removed & login access revoked');
      setDeleteOpen(false);
      navigate('/employees');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <div className="p-8 text-sm text-[#64748B]">Loading employee profile...</div>;
  if (!emp) return <div className="p-8 text-sm text-[#DC2626]">Employee profile unavailable.</div>;

  const isSelf = user?.employee?.id === emp.id;
  const canEdit = isSelf || canUpdateEmployee;
  const canRemove = canDeactivateEmployee && !isSelf;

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
            {canUpdateEmployee && (
              <Button icon={<GitCommit className="w-4 h-4" />} onClick={() => setLifecycleOpen(true)}>
                Lifecycle Action
              </Button>
            )}
            {canRemove && (
              <Button variant="danger" icon={<Trash2 className="w-4 h-4" />} onClick={() => setDeleteOpen(true)}>
                Remove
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

      {/* Edit Modal (Role-aware: full edit for HR/Admin, personal-only for self) */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={canUpdateEmployee ? 'Edit Employee Profile' : 'Update Personal Details'}
        size={canUpdateEmployee ? 'lg' : 'md'}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          {canUpdateEmployee && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#155DFC] mb-2">Identity &amp; Contact</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="First Name *"
                  value={editForm.firstName || ''}
                  onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <input
                  required
                  placeholder="Last Name *"
                  value={editForm.lastName || ''}
                  onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <input
                  required
                  type="email"
                  placeholder="Work Email *"
                  value={editForm.workEmail || ''}
                  onChange={(e) => setEditForm({ ...editForm, workEmail: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <input
                  type="date"
                  title="Date of Birth"
                  value={editForm.dateOfBirth || ''}
                  onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <select
                  value={editForm.gender || 'PREFER_NOT_TO_SAY'}
                  onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                >
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                <input
                  placeholder="Phone"
                  value={editForm.phone || ''}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>
          )}

          <div>
            {canUpdateEmployee && (
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#155DFC] mb-2">Personal &amp; Emergency Info</h4>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {!canUpdateEmployee && (
                <input
                  placeholder="Phone"
                  value={editForm.phone || ''}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              )}
              <input
                type="email"
                placeholder="Personal Email"
                value={editForm.personalEmail || ''}
                onChange={(e) => setEditForm({ ...editForm, personalEmail: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Address"
                value={editForm.address || ''}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="City"
                value={editForm.city || ''}
                onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="State"
                value={editForm.state || ''}
                onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Emergency Contact Name"
                value={editForm.emergencyContactName || ''}
                onChange={(e) => setEditForm({ ...editForm, emergencyContactName: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Emergency Contact Phone"
                value={editForm.emergencyContactPhone || ''}
                onChange={(e) => setEditForm({ ...editForm, emergencyContactPhone: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          {canUpdateEmployee && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#155DFC] mb-2">Employment Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={editForm.departmentId || ''}
                  onChange={(e) => setEditForm({ ...editForm, departmentId: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select
                  value={editForm.designationId || ''}
                  onChange={(e) => setEditForm({ ...editForm, designationId: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                >
                  <option value="">Select Designation</option>
                  {designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select
                  value={editForm.branchId || ''}
                  onChange={(e) => setEditForm({ ...editForm, branchId: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                >
                  <option value="">Select Branch</option>
                  {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                <select
                  value={editForm.reportingManagerId || ''}
                  onChange={(e) => setEditForm({ ...editForm, reportingManagerId: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                >
                  <option value="">No Reporting Manager</option>
                  {managers.map((m) => (
                    <option key={m.id} value={m.id}>{m.firstName} {m.lastName} ({m.employeeId})</option>
                  ))}
                </select>
                <select
                  value={editForm.employmentType || 'FULL_TIME'}
                  onChange={(e) => setEditForm({ ...editForm, employmentType: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                >
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERN">Intern</option>
                </select>
                <select
                  value={editForm.workLocationType || 'ONSITE'}
                  onChange={(e) => setEditForm({ ...editForm, workLocationType: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                >
                  <option value="ONSITE">Onsite</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="REMOTE">Remote</option>
                </select>
                <input
                  type="date"
                  title="Joining Date"
                  value={editForm.joiningDate || ''}
                  onChange={(e) => setEditForm({ ...editForm, joiningDate: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <select
                  value={editForm.status || 'ACTIVE'}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="PROBATION">Probation</option>
                  <option value="ON_LEAVE">On Leave</option>
                  <option value="NOTICE_PERIOD">Notice Period</option>
                  {canDeactivateEmployee && <option value="INACTIVE">Inactive</option>}
                  {canDeactivateEmployee && <option value="TERMINATED">Terminated</option>}
                </select>
              </div>
            </div>
          )}

          {canUpdateEmployee && canViewFinancial && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#155DFC] mb-2">Financial &amp; Bank Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="Bank Name"
                  value={editForm.bankName || ''}
                  onChange={(e) => setEditForm({ ...editForm, bankName: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <input
                  placeholder="Account Holder Name"
                  value={editForm.accountHolderName || ''}
                  onChange={(e) => setEditForm({ ...editForm, accountHolderName: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <input
                  placeholder="Account Number"
                  value={editForm.accountNumber || ''}
                  onChange={(e) => setEditForm({ ...editForm, accountNumber: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <input
                  placeholder="IFSC Code"
                  value={editForm.ifscCode || ''}
                  onChange={(e) => setEditForm({ ...editForm, ifscCode: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <input
                  placeholder="PAN Number"
                  value={editForm.panNumber || ''}
                  onChange={(e) => setEditForm({ ...editForm, panNumber: e.target.value })}
                  className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* Remove Employee Confirmation Modal */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Remove Employee"
        subtitle="This deactivates the employee record, disables their login account, and revokes active sessions."
      >
        <div className="space-y-4">
          <p className="text-sm text-[#1E293B]">
            Are you sure you want to remove{' '}
            <strong>{emp.firstName} {emp.lastName} ({emp.employeeId})</strong>? Historical attendance,
            leave, and payroll records will be preserved for audit purposes.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button type="button" variant="danger" loading={deleting} onClick={handleDeleteEmployee}>
              Yes, Remove Employee
            </Button>
          </div>
        </div>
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
