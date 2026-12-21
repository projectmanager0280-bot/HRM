import React, { useEffect, useState } from 'react';
import { Shield, Settings, Activity, Users } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';

export const SettingsPage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'company' | 'users' | 'roles' | 'audit'>('company');
  const [company, setCompany] = useState<any>({});
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const loadSettings = async () => {
    try {
      const cRes = await api.get('/settings/company');
      setCompany(cRes.data.data || {});

      if (hasPermission('users:read', 'users:manage')) {
        const uRes = await api.get('/users?limit=50');
        setUsers(uRes.data.data || []);
      }
      if (hasPermission('roles:manage', 'settings:read')) {
        const rRes = await api.get('/users/roles/list');
        setRoles(rRes.data.data || []);
      }
      if (hasPermission('audit:read')) {
        const aRes = await api.get('/settings/audit-logs?limit=30');
        setAuditLogs(aRes.data.data || []);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const saveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/settings/company', company);
      showToast('Organization settings updated');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const changeUserStatus = async (userId: string, status: string) => {
    try {
      await api.patch(`/users/${userId}/status`, { status });
      showToast(`User status updated to ${status}`);
      loadSettings();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings, RBAC & Audit Logs"
        description="Configure company profile, attendance/payroll policies, user accounts, roles, and audit trails."
      />

      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'company', label: 'Company & HR Policies', icon: <Settings className="w-4 h-4" /> },
          ...(hasPermission('users:read', 'users:manage')
            ? [{ key: 'users', label: 'User Accounts', icon: <Users className="w-4 h-4" /> }]
            : []),
          ...(hasPermission('roles:manage', 'settings:read')
            ? [{ key: 'roles', label: 'Roles & Permissions', icon: <Shield className="w-4 h-4" /> }]
            : []),
          ...(hasPermission('audit:read')
            ? [{ key: 'audit', label: 'Security Audit Logs', icon: <Activity className="w-4 h-4" /> }]
            : []),
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === item.key ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
            }`}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      {tab === 'company' && (
        <Card>
          <form onSubmit={saveCompany} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Company Name</label>
              <input value={company.companyName || ''} onChange={(e) => setCompany({ ...company, companyName: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Official HR Email</label>
              <input value={company.email || ''} onChange={(e) => setCompany({ ...company, email: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Work Start Time</label>
              <input value={company.workStartTime || '09:30'} onChange={(e) => setCompany({ ...company, workStartTime: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Work End Time</label>
              <input value={company.workEndTime || '18:30'} onChange={(e) => setCompany({ ...company, workEndTime: e.target.value })} className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Grace Period (Minutes)</label>
              <input type="number" value={company.gracePeriodMinutes ?? 15} onChange={(e) => setCompany({ ...company, gracePeriodMinutes: Number(e.target.value) })} className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Currency / Employee ID Prefix</label>
              <div className="grid grid-cols-2 gap-2">
                <input value={company.currency || 'INR'} onChange={(e) => setCompany({ ...company, currency: e.target.value })} className="px-3 py-2 border border-[#E2E8F0] rounded-lg" />
                <input value={company.employeeIdPrefix || 'EMP'} onChange={(e) => setCompany({ ...company, employeeIdPrefix: e.target.value })} className="px-3 py-2 border border-[#E2E8F0] rounded-lg" />
              </div>
            </div>
            {hasPermission('settings:manage') && (
              <div className="md:col-span-2 flex justify-end pt-2">
                <Button type="submit">Save Configuration</Button>
              </div>
            )}
          </form>
        </Card>
      )}

      {tab === 'users' && (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{u.employee ? `${u.employee.firstName} ${u.employee.lastName}` : u.email}</p>
                      <p className="text-xs text-[#64748B]">{u.email} • {u.employeeCode || '-'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{u.role.displayName}</td>
                    <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                    <td className="px-4 py-3 text-right">
                      {hasPermission('users:manage') && (
                        <select
                          value={u.status}
                          disabled={
                            u.id === user?.id ||
                            (u.role?.name === 'SUPER_ADMIN' && user?.role !== 'SUPER_ADMIN')
                          }
                          onChange={(e) => changeUserStatus(u.id, e.target.value)}
                          className="text-xs px-2 py-1 border border-[#E2E8F0] rounded bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="INACTIVE">INACTIVE</option>
                          <option value="SUSPENDED">SUSPENDED</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'roles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <Card key={r.id}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-base font-bold text-[#0B223D]">{r.displayName}</h4>
                  <p className="text-xs text-[#64748B]">{r.description}</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#155DFC]">
                  {r._count?.users ?? 0} users
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-3">
                Permissions assigned: <strong className="text-[#1E293B]">{r.permissions?.length ?? 0}</strong>
              </p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-[#E2E8F0] uppercase text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Module</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-[#64748B]">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3 font-medium">{log.userEmail || 'System'}</td>
                    <td className="px-4 py-3"><StatusBadge status={log.module} variant="info" /></td>
                    <td className="px-4 py-3 font-semibold text-[#1E293B]">{log.action}</td>
                    <td className="px-4 py-3 font-mono text-[#64748B]">{log.ipAddress || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
