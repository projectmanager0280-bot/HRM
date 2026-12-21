import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Search,
  Download,
  LayoutGrid,
  Table as TableIcon,
  Mail,
  Phone,
  Building2,
} from 'lucide-react';
import { api, getErrorMessage, getStoredTokens } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PaginationMeta } from '../../types';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DataTable, Column } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

interface EmployeeRow {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  phone: string | null;
  joiningDate: string;
  employmentType: string;
  workLocationType: string;
  status: string;
  department?: { id: string; name: string } | null;
  designation?: { id: string; name: string } | null;
  branch?: { id: string; name: string } | null;
  reportingManager?: { id: string; firstName: string; lastName: string } | null;
}

export const EmployeesPage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [departments, setDepartments] = useState<Array<{ id: string; name: string }>>([]);
  const [designations, setDesignations] = useState<Array<{ id: string; name: string }>>([]);
  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [roles, setRoles] = useState<Array<{ id: string; name: string; displayName: string }>>([]);
  const [managers, setManagers] = useState<Array<{ id: string; firstName: string; lastName: string; employeeId: string }>>([]);

  const initialFormState = {
    firstName: '',
    lastName: '',
    workEmail: '',
    personalEmail: '',
    phone: '',
    dateOfBirth: '',
    gender: 'PREFER_NOT_TO_SAY',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    departmentId: '',
    designationId: '',
    branchId: '',
    reportingManagerId: '',
    employmentType: 'FULL_TIME',
    workLocationType: 'ONSITE',
    joiningDate: new Date().toISOString().split('T')[0],
    probationMonths: 3,
    status: 'ACTIVE',
    lifecycleStage: 'ACTIVE',
    roleName: 'EMPLOYEE',
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    panNumber: '',
    basicSalary: 50000,
  };

  const [addOpen, setAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialFormState);

  const loadEmployees = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
        ...(search ? { search } : {}),
        ...(departmentId ? { departmentId } : {}),
        ...(status ? { status } : {}),
        ...(employmentType ? { employmentType } : {}),
      });
      const res = await api.get(`/employees?${params.toString()}`);
      setEmployees(res.data.data || []);
      if (res.data.meta) setMeta(res.data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([
      api.get('/departments'),
      api.get('/designations'),
      api.get('/organization/branches'),
      hasPermission('users:read') ? api.get('/users/roles/list') : Promise.resolve({ data: { data: [] } }),
      api.get('/employees?limit=100'),
    ]).then(([d, ds, b, r, empRes]) => {
      setDepartments(d.data.data || []);
      setDesignations(ds.data.data || []);
      setBranches(b.data.data || []);
      setRoles(r.data.data || []);
      setManagers(empRes.data.data || []);
    });
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadEmployees(1), 250);
    return () => clearTimeout(t);
  }, [search, departmentId, status, employmentType]);

  const handleExportCsv = async () => {
    try {
      const { accessToken } = getStoredTokens();
      const res = await fetch('/api/v1/employees/export/csv', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.message || 'Failed to export directory CSV');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'employees-directory.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Directory exported as CSV');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/employees', {
        ...form,
        departmentId: form.departmentId || null,
        designationId: form.designationId || null,
        branchId: form.branchId || null,
        reportingManagerId: form.reportingManagerId || null,
        dateOfBirth: form.dateOfBirth || null,
        basicSalary: form.basicSalary !== null && form.basicSalary !== undefined ? Number(form.basicSalary) : undefined,
      });
      showToast('Employee added successfully (Default password: Welcome@123)');
      setAddOpen(false);
      setForm(initialFormState);
      loadEmployees(1);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkStatus = async (newStatus: string) => {
    if (!newStatus || selectedIds.length === 0) return;
    try {
      await api.post('/employees/bulk-status', { employeeIds: selectedIds, status: newStatus });
      showToast(`Updated ${selectedIds.length} employee(s)`);
      setSelectedIds([]);
      loadEmployees(meta.page);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const columns: Column<EmployeeRow>[] = [
    {
      key: 'select',
      header: '',
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(row.id)}
          onChange={(e) => {
            e.stopPropagation();
            toggleSelect(row.id);
          }}
          onClick={(e) => e.stopPropagation()}
          className="accent-[#155DFC]"
        />
      ),
    },
    {
      key: 'employee',
      header: 'Employee',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#EFF6FF] text-[#155DFC] font-semibold text-xs flex items-center justify-center shrink-0">
            {row.firstName[0]}
            {row.lastName[0]}
          </div>
          <div>
            <p className="font-semibold text-[#1E293B]">
              {row.firstName} {row.lastName}
            </p>
            <p className="text-xs text-[#64748B]">
              {row.employeeId} &bull; {row.workEmail}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department & Role',
      render: (row) => (
        <div>
          <p className="text-sm text-[#1E293B]">{row.department?.name || '-'}</p>
          <p className="text-xs text-[#64748B]">{row.designation?.name || '-'}</p>
        </div>
      ),
    },
    {
      key: 'manager',
      header: 'Reporting Manager',
      render: (row) => (
        <span className="text-xs text-[#64748B]">
          {row.reportingManager ? `${row.reportingManager.firstName} ${row.reportingManager.lastName}` : '—'}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Type / Location',
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-[#1E293B]">{row.employmentType.replace('_', ' ')}</p>
          <p className="text-[11px] text-[#64748B]">{row.branch?.name || row.workLocationType}</p>
        </div>
      ),
    },
    {
      key: 'joiningDate',
      header: 'Joined',
      render: (row) => <span className="text-xs text-[#64748B]">{new Date(row.joiningDate).toLocaleDateString()}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
          <Button size="sm" variant="outline" className="whitespace-nowrap" onClick={() => navigate(`/employees/${row.id}`)}>
            View / Edit
          </Button>
          {hasPermission('employees:deactivate') && row.id !== user?.employee?.id && (
            <Button
              size="sm"
              variant="danger"
              className="whitespace-nowrap"
              onClick={async () => {
                if (!window.confirm(`Remove ${row.firstName} ${row.lastName} (${row.employeeId})?`)) return;
                try {
                  await api.delete(`/employees/${row.id}`);
                  showToast('Employee removed & login access revoked');
                  loadEmployees(meta.page);
                } catch (err) {
                  showToast(getErrorMessage(err), 'error');
                }
              }}
            >
              Remove
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Employees"
        description="Manage employee directory, profiles, lifecycle stages, and onboarding."
        actions={
          <>
            {hasPermission('employees:read_all', 'reports:hr') && (
              <Button variant="outline" icon={<Download className="w-4 h-4" />} onClick={handleExportCsv}>
                Export CSV
              </Button>
            )}
            {hasPermission('employees:create') && (
              <Button icon={<UserPlus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
                Add Employee
              </Button>
            )}
          </>
        }
      />

      {/* Filter Toolbar */}
      <Card className="mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ID, email, or phone..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#155DFC]"
            />
          </div>

          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PROBATION">Probation</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="NOTICE_PERIOD">Notice Period</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <select
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
          >
            <option value="">All Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERN">Intern</option>
          </select>

          <div className="flex items-center border border-[#E2E8F0] rounded-lg overflow-hidden ml-auto">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 cursor-pointer ${viewMode === 'table' ? 'bg-[#EFF6FF] text-[#155DFC]' : 'text-[#64748B]'}`}
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 cursor-pointer ${viewMode === 'grid' ? 'bg-[#EFF6FF] text-[#155DFC]' : 'text-[#64748B]'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {selectedIds.length > 0 && hasPermission('employees:update') && (
          <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
            <span className="font-semibold text-[#0B223D]">{selectedIds.length} employee(s) selected</span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => handleBulkStatus('ACTIVE')}>
                Mark Active
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatus('INACTIVE')}>
                Mark Inactive
              </Button>
            </div>
          </div>
        )}
      </Card>

      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={employees}
          loading={loading}
          error={error}
          meta={meta}
          onPageChange={loadEmployees}
          onRowClick={(row) => navigate(`/employees/${row.id}`)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <Link key={emp.id} to={`/employees/${emp.id}`}>
              <Card className="hover:border-[#155DFC] transition-colors h-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#155DFC] font-bold text-sm flex items-center justify-center">
                      {emp.firstName[0]}
                      {emp.lastName[0]}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#1E293B]">
                        {emp.firstName} {emp.lastName}
                      </h4>
                      <p className="text-xs text-[#64748B]">{emp.designation?.name || emp.employeeId}</p>
                    </div>
                  </div>
                  <StatusBadge status={emp.status} />
                </div>
                <div className="space-y-1.5 text-xs text-[#64748B]">
                  <p className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5" /> {emp.department?.name || 'Unassigned'}
                  </p>
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5" /> {emp.workEmail}
                  </p>
                  {emp.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" /> {emp.phone}
                    </p>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Add Employee Modal */}
      <Modal
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          setForm(initialFormState);
        }}
        title="Add New Employee"
        subtitle="Creates employee profile, login account, leave balances, salary structure, and onboarding checklist."
        size="lg"
      >
        <form onSubmit={handleCreateEmployee} className="space-y-5">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#155DFC] mb-3">Personal Information</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="First Name *"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                required
                placeholder="Last Name *"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                required
                type="email"
                placeholder="Work Email *"
                value={form.workEmail}
                onChange={(e) => setForm({ ...form, workEmail: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                type="date"
                title="Date of Birth"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              >
                <option value="PREFER_NOT_TO_SAY">Gender (Optional)</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#155DFC] mb-3">Employment Information</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <select
                value={form.designationId}
                onChange={(e) => setForm({ ...form, designationId: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              >
                <option value="">Select Designation</option>
                {designations.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <select
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              >
                <option value="">Select Branch / Location</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <select
                value={form.reportingManagerId}
                onChange={(e) => setForm({ ...form, reportingManagerId: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              >
                <option value="">Select Reporting Manager (Optional)</option>
                {managers.map((m) => (
                  <option key={m.id} value={m.id}>{m.firstName} {m.lastName} ({m.employeeId})</option>
                ))}
              </select>
              <select
                value={form.roleName}
                onChange={(e) => setForm({ ...form, roleName: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              >
                {roles.length > 0 ? (
                  roles.map((r) => (
                    <option key={r.id} value={r.name}>{r.displayName}</option>
                  ))
                ) : (
                  <option value="EMPLOYEE">Employee</option>
                )}
              </select>
              <input
                type="date"
                required
                value={form.joiningDate}
                onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <select
                value={form.employmentType}
                onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERN">Intern</option>
              </select>
              <select
                value={form.workLocationType}
                onChange={(e) => setForm({ ...form, workLocationType: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              >
                <option value="ONSITE">Onsite</option>
                <option value="HYBRID">Hybrid</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#155DFC] mb-3">Financial &amp; Bank</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="number"
                placeholder="Monthly Basic Salary"
                value={form.basicSalary}
                onChange={(e) => setForm({ ...form, basicSalary: Number(e.target.value) })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="Bank Name"
                value={form.bankName}
                onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <input
                placeholder="PAN Number"
                value={form.panNumber}
                onChange={(e) => setForm({ ...form, panNumber: e.target.value })}
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create Employee
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
