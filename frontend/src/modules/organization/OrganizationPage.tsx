import React, { useEffect, useState } from 'react';
import { Building2, MapPin, Network, Plus, ChevronDown, ChevronRight, Users } from 'lucide-react';
import { api, getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

interface OrgNode {
  id: string;
  employeeId: string;
  fullName: string;
  department?: { name: string } | null;
  designation?: { name: string } | null;
  children: OrgNode[];
}

const OrgTreeNode: React.FC<{ node: OrgNode; depth?: number }> = ({ node, depth = 0 }) => {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="ml-4 sm:ml-6 border-l border-slate-200 pl-4 py-1.5">
      <div className="inline-flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E2E8F0] shadow-xs hover:border-[#155DFC] transition-colors">
        {hasChildren ? (
          <button
            onClick={() => setExpanded((e) => !e)}
            className="p-1 rounded-md bg-[#EFF6FF] text-[#155DFC] cursor-pointer"
          >
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <span className="w-5" />
        )}
        <div className="w-8 h-8 rounded-full bg-[#0B223D] text-white text-xs font-bold flex items-center justify-center">
          {node.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
        </div>
        <div>
          <p className="text-xs font-semibold text-[#1E293B]">{node.fullName}</p>
          <p className="text-[11px] text-[#64748B]">
            {node.designation?.name || 'Member'} &bull; {node.department?.name || 'General'}
          </p>
        </div>
        {hasChildren && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B]">
            {node.children.length}
          </span>
        )}
      </div>

      {expanded && hasChildren && (
        <div className="mt-1">
          {node.children.map((child) => (
            <OrgTreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export const OrganizationPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'departments' | 'designations' | 'branches' | 'chart'>('departments');

  const [departments, setDepartments] = useState<any[]>([]);
  const [designations, setDesignations] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [orgRoots, setOrgRoots] = useState<OrgNode[]>([]);

  const [modalType, setModalType] = useState<'dept' | 'desig' | 'branch' | null>(null);
  const [deptForm, setDeptForm] = useState({ name: '', code: '', description: '' });
  const [desigForm, setDesigForm] = useState({ name: '', level: 5, departmentId: '' });
  const [branchForm, setBranchForm] = useState({ name: '', code: '', city: '', country: 'India', workMode: 'ONSITE' });

  const loadAll = async () => {
    try {
      const [d, ds, b, c] = await Promise.all([
        api.get('/departments'),
        api.get('/designations'),
        api.get('/organization/branches'),
        api.get('/organization/chart'),
      ]);
      setDepartments(d.data.data || []);
      setDesignations(ds.data.data || []);
      setBranches(b.data.data || []);
      setOrgRoots(c.data.data?.roots || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const canManage = hasPermission('org:manage');

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/departments', deptForm);
      showToast('Department created');
      setModalType(null);
      setDeptForm({ name: '', code: '', description: '' });
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleCreateDesig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/designations', { ...desigForm, departmentId: desigForm.departmentId || null });
      showToast('Designation created');
      setModalType(null);
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/organization/branches', branchForm);
      showToast('Branch created');
      setModalType(null);
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Organization Structure"
        description="Manage departments, designations, office branches, and the reporting hierarchy."
        actions={
          canManage && (
            <div className="flex gap-2">
              <Button variant="outline" icon={<Plus className="w-4 h-4" />} onClick={() => setModalType('branch')}>
                Add Branch
              </Button>
              <Button variant="outline" icon={<Plus className="w-4 h-4" />} onClick={() => setModalType('desig')}>
                Add Designation
              </Button>
              <Button icon={<Plus className="w-4 h-4" />} onClick={() => setModalType('dept')}>
                Add Department
              </Button>
            </div>
          )
        }
      />

      <div className="flex gap-2 border-b border-[#E2E8F0] mb-6">
        {[
          { key: 'departments', label: 'Departments', icon: <Building2 className="w-4 h-4" /> },
          { key: 'designations', label: 'Designations', icon: <Users className="w-4 h-4" /> },
          { key: 'branches', label: 'Branches & Locations', icon: <MapPin className="w-4 h-4" /> },
          { key: 'chart', label: 'Org Chart', icon: <Network className="w-4 h-4" /> },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
              tab === item.key ? 'border-[#155DFC] text-[#155DFC]' : 'border-transparent text-[#64748B]'
            }`}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      {tab === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((d) => (
            <Card key={d.id}>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#155DFC]">{d.code}</span>
                  <h3 className="text-base font-bold text-[#0B223D] mt-2">{d.name}</h3>
                </div>
                <StatusBadge status={d.isActive ? 'ACTIVE' : 'INACTIVE'} />
              </div>
              <p className="text-xs text-[#64748B] mt-2 line-clamp-2">{d.description || 'No description provided.'}</p>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex justify-between text-xs">
                <span className="text-[#64748B]">
                  Head: <strong className="text-[#1E293B]">{d.head ? `${d.head.firstName} ${d.head.lastName}` : 'Unassigned'}</strong>
                </span>
                <span className="font-semibold text-[#155DFC]">{d.employeeCount} employees</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'designations' && (
        <Card padding={false}>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Employees</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {designations.map((ds) => (
                <tr key={ds.id}>
                  <td className="px-4 py-3 font-medium text-[#1E293B]">{ds.name}</td>
                  <td className="px-4 py-3 text-xs text-[#64748B]">Level {ds.level}</td>
                  <td className="px-4 py-3 text-xs text-[#64748B]">{ds.department?.name || 'All'}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#155DFC]">{ds._count?.employees ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'branches' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {branches.map((b) => (
            <Card key={b.id}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[11px] font-bold text-[#155DFC]">{b.code}</span>
                  <h3 className="text-base font-bold text-[#0B223D] mt-1">{b.name}</h3>
                </div>
                <StatusBadge status={b.workMode} variant="info" />
              </div>
              <p className="text-xs text-[#64748B] mt-2">
                {b.address ? `${b.address}, ` : ''}{b.city}, {b.country}
              </p>
              <p className="text-xs font-semibold text-[#1E293B] mt-4">
                {b._count?.employees ?? 0} assigned employees
              </p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'chart' && (
        <Card className="overflow-x-auto bg-[#F8FAFC]">
          <h3 className="text-sm font-semibold text-[#0B223D] mb-4">Expandable Reporting Hierarchy</h3>
          {orgRoots.length === 0 ? (
            <p className="text-xs text-[#64748B]">No hierarchy nodes available.</p>
          ) : (
            orgRoots.map((root) => <OrgTreeNode key={root.id} node={root} />)
          )}
        </Card>
      )}

      <Modal open={modalType === 'dept'} onClose={() => setModalType(null)} title="New Department">
        <form onSubmit={handleCreateDept} className="space-y-3">
          <input required placeholder="Department Name" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input required placeholder="Code (e.g. FIN)" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <textarea placeholder="Description" value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setModalType(null)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={modalType === 'desig'} onClose={() => setModalType(null)} title="New Designation">
        <form onSubmit={handleCreateDesig} className="space-y-3">
          <input required placeholder="Designation Title" value={desigForm.name} onChange={(e) => setDesigForm({ ...desigForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input type="number" min={1} max={20} placeholder="Level (1=CEO)" value={desigForm.level} onChange={(e) => setDesigForm({ ...desigForm, level: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={desigForm.departmentId} onChange={(e) => setDesigForm({ ...desigForm, departmentId: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setModalType(null)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={modalType === 'branch'} onClose={() => setModalType(null)} title="New Office Branch">
        <form onSubmit={handleCreateBranch} className="space-y-3">
          <input required placeholder="Branch Name" value={branchForm.name} onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input required placeholder="Code (e.g. DEL-01)" value={branchForm.code} onChange={(e) => setBranchForm({ ...branchForm, code: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <input required placeholder="City" value={branchForm.city} onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <select value={branchForm.workMode} onChange={(e) => setBranchForm({ ...branchForm, workMode: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg">
            <option value="ONSITE">Onsite</option>
            <option value="HYBRID">Hybrid</option>
            <option value="REMOTE">Remote</option>
          </select>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setModalType(null)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
};
