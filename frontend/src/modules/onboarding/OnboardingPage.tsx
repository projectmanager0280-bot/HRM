import React, { useEffect, useState } from 'react';
import { CheckSquare, Plus } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const OnboardingPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission('onboarding:manage');

  const [tab, setTab] = useState<'onboarding' | 'offboarding'>('onboarding');
  const [onboardings, setOnboardings] = useState<any[]>([]);
  const [offboardings, setOffboardings] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [offModal, setOffModal] = useState(false);
  const [offForm, setOffForm] = useState({
    employeeId: '',
    resignationDate: new Date().toISOString().split('T')[0],
    lastWorkingDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    reason: '',
  });

  const loadData = async () => {
    try {
      const [ob, off, emps] = await Promise.all([
        api.get('/onboarding/onboarding'),
        api.get('/onboarding/offboarding'),
        api.get('/employees?limit=100'),
      ]);
      setOnboardings(ob.data.data || []);
      setOffboardings(off.data.data || []);
      setEmployees(emps.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleOnboardingTask = async (taskId: string, isCompleted: boolean) => {
    try {
      await api.patch(`/onboarding/onboarding/tasks/${taskId}`, { isCompleted: !isCompleted });
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const toggleOffboardingTask = async (taskId: string, isCompleted: boolean) => {
    try {
      await api.patch(`/onboarding/offboarding/tasks/${taskId}`, { isCompleted: !isCompleted });
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const initiateOffboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/onboarding/offboarding', offForm);
      showToast('Offboarding workflow initiated');
      setOffModal(false);
      setTab('offboarding');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Onboarding & Offboarding"
        description="Track new hire readiness checklists, exit interviews, asset returns, and final clearance."
        actions={
          canManage && (
            <Button variant="outline" icon={<Plus className="w-4 h-4" />} onClick={() => setOffModal(true)}>
              Initiate Offboarding
            </Button>
          )
        }
      />

      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setTab('onboarding')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
            tab === 'onboarding' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          Onboarding ({onboardings.length})
        </button>
        <button
          onClick={() => setTab('offboarding')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
            tab === 'offboarding' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          Offboarding ({offboardings.length})
        </button>
      </div>

      {tab === 'onboarding' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {onboardings.map((ob) => {
            const completed = ob.tasks.filter((t: any) => t.isCompleted).length;
            const pct = ob.tasks.length ? Math.round((completed / ob.tasks.length) * 100) : 0;
            return (
              <Card key={ob.id}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0B223D]">
                      {ob.employee.firstName} {ob.employee.lastName}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      {ob.employee.designation?.name || 'New Hire'} &bull; Joined {new Date(ob.employee.joiningDate).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={ob.status} />
                </div>
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#64748B]">Checklist Progress</span>
                    <span className="font-bold text-[#155DFC]">{pct}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#155DFC] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="space-y-2">
                  {ob.tasks.map((t: any) => (
                    <label
                      key={t.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs cursor-pointer"
                    >
                      <span className={`flex items-center gap-2 ${t.isCompleted ? 'line-through text-[#64748B]' : 'text-[#1E293B]'}`}>
                        <input
                          type="checkbox"
                          disabled={!canManage}
                          checked={t.isCompleted}
                          onChange={() => toggleOnboardingTask(t.id, t.isCompleted)}
                          className="accent-[#155DFC]"
                        />
                        {t.title}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E2E8F0] text-[#64748B]">
                        {t.category}
                      </span>
                    </label>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {offboardings.length === 0 ? (
            <Card className="col-span-full text-center py-10 text-xs text-[#64748B]">
              No active offboarding workflows.
            </Card>
          ) : (
            offboardings.map((off) => (
              <Card key={off.id}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0B223D]">
                      {off.employee.firstName} {off.employee.lastName}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      Last Working Date: {new Date(off.lastWorkingDate).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={off.status} />
                </div>
                <div className="space-y-2 mb-4">
                  {off.tasks.map((t: any) => (
                    <label key={t.id} className="flex items-center justify-between p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs cursor-pointer">
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          disabled={!canManage}
                          checked={t.isCompleted}
                          onChange={() => toggleOffboardingTask(t.id, t.isCompleted)}
                        />
                        {t.title}
                      </span>
                      <span className="text-[10px] text-[#64748B]">{t.department}</span>
                    </label>
                  ))}
                </div>
                {canManage && off.status !== 'COMPLETED' && (
                  <Button
                    size="sm"
                    icon={<CheckSquare className="w-4 h-4" />}
                    onClick={async () => {
                      try {
                        await api.patch(`/onboarding/offboarding/${off.id}/finalize`, {});
                        showToast('Offboarding finalized and employee moved to alumni');
                        loadData();
                      } catch (err) {
                        showToast(getErrorMessage(err), 'error');
                      }
                    }}
                  >
                    Finalize Exit &amp; Settlement
                  </Button>
                )}
              </Card>
            ))
          )}
        </div>
      )}

      <Modal open={offModal} onClose={() => setOffModal(false)} title="Initiate Offboarding">
        <form onSubmit={initiateOffboarding} className="space-y-3">
          <select required value={offForm.employeeId} onChange={(e) => setOffForm({ ...offForm, employeeId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="">Select Employee</option>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.employeeId} - {e.firstName} {e.lastName}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Resignation Date</label>
              <input type="date" required value={offForm.resignationDate} onChange={(e) => setOffForm({ ...offForm, resignationDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Last Working Day</label>
              <input type="date" required value={offForm.lastWorkingDate} onChange={(e) => setOffForm({ ...offForm, lastWorkingDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            </div>
          </div>
          <textarea placeholder="Exit reason" value={offForm.reason} onChange={(e) => setOffForm({ ...offForm, reason: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setOffModal(false)}>Cancel</Button><Button type="submit">Start Clearance</Button></div>
        </form>
      </Modal>
    </div>
  );
};
