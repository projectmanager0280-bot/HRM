import React, { useEffect, useState } from 'react';
import { CalendarPlus, Check, X, MessageSquare, Settings2 } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const LeavePage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const { showToast } = useToast();

  const canApprove = hasPermission('leave:approve_manager', 'leave:approve_hr');
  const canManagePolicy = hasPermission('leave:policy_manage');

  const [tab, setTab] = useState<'my' | 'approvals' | 'policies'>('my');
  const [balances, setBalances] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);

  const [applyOpen, setApplyOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [applyForm, setApplyForm] = useState({
    leaveTypeId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    isHalfDay: false,
    halfDaySession: 'FIRST_HALF',
    reason: '',
    contactDuringLeave: '',
  });
  const [policyForm, setPolicyForm] = useState({
    name: '',
    code: '',
    annualQuota: 12,
    isPaid: true,
    allowHalfDay: true,
  });

  const loadLeave = async () => {
    try {
      const scope = tab === 'my' ? 'mine' : 'all';
      const [balRes, typeRes, reqRes] = await Promise.all([
        api.get('/leave/balances'),
        api.get('/leave/types'),
        api.get(`/leave/requests?scope=${scope}&limit=30`),
      ]);
      setBalances(balRes.data.data || []);
      const types = typeRes.data.data || [];
      setLeaveTypes(types);
      if (!applyForm.leaveTypeId && types.length > 0) {
        setApplyForm((prev) => ({ ...prev, leaveTypeId: types[0].id }));
      }
      setRequests(reqRes.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadLeave();
  }, [tab]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/leave/requests', applyForm);
      showToast('Leave request submitted for approval');
      setApplyOpen(false);
      loadLeave();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleReview = async (id: string, action: 'APPROVE' | 'REJECT' | 'REQUEST_CLARIFICATION') => {
    const comment = window.prompt(`Optional comment for ${action.toLowerCase()} (click Cancel to abort):`);
    if (comment === null) return;
    try {
      await api.patch(`/leave/requests/${id}/review`, { action, comment: comment || undefined });
      showToast('Leave request updated');
      loadLeave();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await api.post(`/leave/requests/${id}/cancel`);
      showToast('Leave request cancelled');
      loadLeave();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/leave/types', policyForm);
      showToast('Leave type created');
      setPolicyOpen(false);
      loadLeave();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Leave Management"
        description="Track leave balances, apply for time off, and manage multi-level approvals."
        actions={
          <div className="flex gap-2">
            {canManagePolicy && (
              <Button variant="outline" icon={<Settings2 className="w-4 h-4" />} onClick={() => setPolicyOpen(true)}>
                New Leave Type
              </Button>
            )}
            <Button icon={<CalendarPlus className="w-4 h-4" />} onClick={() => setApplyOpen(true)}>
              Apply for Leave
            </Button>
          </div>
        }
      />

      {/* Leave Balances Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">
        {balances.map((b) => (
          <Card key={b.id} className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.leaveType.color }} />
              <span className="text-xs font-semibold text-[#1E293B] truncate">{b.leaveType.name}</span>
            </div>
            <p className="text-2xl font-bold text-[#0B223D]">{b.available}</p>
            <p className="text-[11px] text-[#64748B]">
              Used {b.used} &bull; Pending {b.pending} &bull; Quota {b.allocated}
            </p>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab('my')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
            tab === 'my' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          My Leave History
        </button>
        {canApprove && (
          <button
            onClick={() => setTab('approvals')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === 'approvals' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
            }`}
          >
            Team &amp; HR Approvals
          </button>
        )}
        {canManagePolicy && (
          <button
            onClick={() => setTab('policies')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              tab === 'policies' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
            }`}
          >
            Leave Types &amp; Policies
          </button>
        )}
      </div>

      {tab === 'policies' ? (
        <Card padding={false}>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Leave Type</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Annual Quota</th>
                <th className="px-4 py-3">Paid</th>
                <th className="px-4 py-3">Half Day</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {leaveTypes.map((lt) => (
                <tr key={lt.id}>
                  <td className="px-4 py-3 font-medium">{lt.name}</td>
                  <td className="px-4 py-3 text-xs font-mono">{lt.code}</td>
                  <td className="px-4 py-3 text-xs">{lt.annualQuota} days</td>
                  <td className="px-4 py-3 text-xs">{lt.isPaid ? 'Yes' : 'Unpaid'}</td>
                  <td className="px-4 py-3 text-xs">{lt.allowHalfDay ? 'Allowed' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Card padding={false}>
          <div className="divide-y divide-[#E2E8F0]">
            {requests.length === 0 ? (
              <p className="p-10 text-center text-xs text-[#64748B]">No leave requests found.</p>
            ) : (
              requests.map((lr) => (
                <div key={lr.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-semibold text-[#1E293B]">
                        {lr.employee.firstName} {lr.employee.lastName}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#EFF6FF] text-[#155DFC] font-medium">
                        {lr.leaveType.name}
                      </span>
                      <StatusBadge status={lr.status} />
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      {new Date(lr.startDate).toLocaleDateString()} &rarr; {new Date(lr.endDate).toLocaleDateString()} ({lr.totalDays} day{lr.totalDays !== 1 ? 's' : ''})
                      {lr.isHalfDay ? ` • ${lr.halfDaySession}` : ''}
                    </p>
                    <p className="text-xs text-[#1E293B] mt-1">{lr.reason}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {tab === 'approvals' &&
                      canApprove &&
                      ['PENDING', 'MANAGER_APPROVED', 'CLARIFICATION_REQUESTED'].includes(lr.status) && (
                        <>
                          <Button size="sm" icon={<Check className="w-3.5 h-3.5" />} onClick={() => handleReview(lr.id, 'APPROVE')}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" icon={<MessageSquare className="w-3.5 h-3.5" />} onClick={() => handleReview(lr.id, 'REQUEST_CLARIFICATION')}>
                            Clarify
                          </Button>
                          <Button size="sm" variant="danger" icon={<X className="w-3.5 h-3.5" />} onClick={() => handleReview(lr.id, 'REJECT')}>
                            Reject
                          </Button>
                        </>
                      )}
                    {lr.employeeId === user?.employee?.id &&
                      ['PENDING', 'MANAGER_APPROVED', 'CLARIFICATION_REQUESTED'].includes(lr.status) && (
                        <Button size="sm" variant="outline" onClick={() => handleCancel(lr.id)}>
                          Cancel
                        </Button>
                      )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title="Apply for Leave">
        <form onSubmit={handleApply} className="space-y-3">
          <select required value={applyForm.leaveTypeId} onChange={(e) => setApplyForm({ ...applyForm, leaveTypeId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            {leaveTypes.map((lt) => (
              <option key={lt.id} value={lt.id}>{lt.name} ({lt.code})</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Start Date</label>
              <input type="date" required value={applyForm.startDate} onChange={(e) => setApplyForm({ ...applyForm, startDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs text-[#64748B] mb-1">End Date</label>
              <input type="date" required value={applyForm.endDate} onChange={(e) => setApplyForm({ ...applyForm, endDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-[#1E293B]">
            <input type="checkbox" checked={applyForm.isHalfDay} onChange={(e) => setApplyForm({ ...applyForm, isHalfDay: e.target.checked })} />
            Half-day leave
          </label>
          <textarea required placeholder="Reason for leave..." value={applyForm.reason} onChange={(e) => setApplyForm({ ...applyForm, reason: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input placeholder="Emergency contact during leave (optional)" value={applyForm.contactDuringLeave} onChange={(e) => setApplyForm({ ...applyForm, contactDuringLeave: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" onClick={() => setApplyOpen(false)}>Cancel</Button><Button type="submit">Submit Request</Button></div>
        </form>
      </Modal>

      <Modal open={policyOpen} onClose={() => setPolicyOpen(false)} title="Create Leave Type">
        <form onSubmit={handleCreatePolicy} className="space-y-3">
          <input required placeholder="Leave Name" value={policyForm.name} onChange={(e) => setPolicyForm({ ...policyForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input required placeholder="Code (e.g. WFH)" value={policyForm.code} onChange={(e) => setPolicyForm({ ...policyForm, code: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input type="number" required placeholder="Annual Quota" value={policyForm.annualQuota} onChange={(e) => setPolicyForm({ ...policyForm, annualQuota: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setPolicyOpen(false)}>Cancel</Button><Button type="submit">Save Policy</Button></div>
        </form>
      </Modal>
    </div>
  );
};
