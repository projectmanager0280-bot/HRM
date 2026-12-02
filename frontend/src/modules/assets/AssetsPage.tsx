import React, { useEffect, useState } from 'react';
import { Laptop, Plus, UserCheck, RotateCcw } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const AssetsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission('assets:manage');

  const [assets, setAssets] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [assignModal, setAssignModal] = useState<any | null>(null);
  const [assignEmployeeId, setAssignEmployeeId] = useState('');

  const [form, setForm] = useState({
    name: '',
    category: 'LAPTOP',
    serialNumber: '',
    brand: '',
    model: '',
    condition: 'NEW',
  });

  const loadData = async () => {
    try {
      const res = await api.get('/assets');
      setAssets(res.data.data || []);
      if (canManage) {
        const emps = await api.get('/employees?limit=100');
        setEmployees(emps.data.data || []);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/assets', form);
      showToast('Asset added to inventory');
      setAddOpen(false);
      setForm({ name: '', category: 'LAPTOP', serialNumber: '', brand: '', model: '', condition: 'NEW' });
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleAssign = async (assetId: string, employeeId: string | null) => {
    try {
      await api.post(`/assets/${assetId}/assign`, { employeeId });
      showToast(employeeId ? 'Asset assigned' : 'Asset returned to stock');
      setAssignModal(null);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Employee Assets Management"
        description="Track company laptops, monitors, mobile devices, and assignment history."
        actions={
          canManage && (
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
              Add Asset
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {assets.map((a) => (
          <Card key={a.id}>
            <div className="flex justify-between items-start">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#EFF6FF] text-[#155DFC]">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono text-[#64748B]">{a.assetCode}</span>
                  <h4 className="text-sm font-bold text-[#0B223D]">{a.name}</h4>
                  <p className="text-xs text-[#64748B]">S/N: {a.serialNumber}</p>
                </div>
              </div>
              <StatusBadge status={a.status} />
            </div>

            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
              <span className="text-[#64748B]">
                {a.assignedTo ? (
                  <>Assigned to <strong className="text-[#1E293B]">{a.assignedTo.firstName} {a.assignedTo.lastName}</strong></>
                ) : (
                  'In Inventory'
                )}
              </span>
              {canManage && (
                a.assignedToId ? (
                  <Button size="sm" variant="outline" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={() => handleAssign(a.id, null)}>
                    Return
                  </Button>
                ) : (
                  <Button size="sm" icon={<UserCheck className="w-3.5 h-3.5" />} onClick={() => { setAssignModal(a); setAssignEmployeeId(''); }}>
                    Assign
                  </Button>
                )
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Inventory Asset">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Asset Name (e.g. MacBook Pro 14)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            {['LAPTOP', 'DESKTOP', 'MONITOR', 'KEYBOARD', 'MOUSE', 'MOBILE', 'ID_CARD', 'SIM_CARD', 'OTHER'].map((c) => (
              <option key={c} value={c}>{c.replace('_', ' ')}</option>
            ))}
          </select>
          <input required placeholder="Serial Number" value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            <input placeholder="Model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button><Button type="submit">Add Asset</Button></div>
        </form>
      </Modal>

      <Modal open={Boolean(assignModal)} onClose={() => setAssignModal(null)} title="Assign Asset to Employee">
        <div className="space-y-4">
          <select value={assignEmployeeId} onChange={(e) => setAssignEmployeeId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="">Select Employee</option>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.employeeId} - {e.firstName} {e.lastName}</option>)}
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAssignModal(null)}>Cancel</Button>
            <Button disabled={!assignEmployeeId} onClick={() => handleAssign(assignModal.id, assignEmployeeId)}>Confirm Assignment</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
