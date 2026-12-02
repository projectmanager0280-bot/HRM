import React, { useEffect, useState } from 'react';
import { Download, Play, CheckCircle2, Wallet } from 'lucide-react';
import { api, getErrorMessage, getStoredTokens } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

export const PayrollPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();

  const canReadPayroll = hasPermission('payroll:read');
  const canPrepare = hasPermission('payroll:prepare');
  const canApprove = hasPermission('payroll:approve');

  const [tab, setTab] = useState<'payslips' | 'runs' | 'structures'>('payslips');
  const [myPayslips, setMyPayslips] = useState<any[]>([]);
  const [runs, setRuns] = useState<any[]>([]);
  const [structures, setStructures] = useState<any[]>([]);
  const [selectedRun, setSelectedRun] = useState<any | null>(null);

  const [runOpen, setRunOpen] = useState(false);
  const [runForm, setRunForm] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    notes: '',
  });

  const loadData = async () => {
    try {
      const myRes = await api.get('/payroll/payslips/me');
      setMyPayslips(myRes.data.data || []);
      if (canReadPayroll) {
        const [rRes, sRes] = await Promise.all([api.get('/payroll/runs'), api.get('/payroll/structures')]);
        setRuns(rRes.data.data || []);
        setStructures(sRes.data.data || []);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const downloadPdf = async (payslipId: string, payslipNumber: string) => {
    try {
      const { accessToken } = getStoredTokens();
      const res = await fetch(`/api/v1/payroll/payslips/${payslipId}/pdf`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Unable to download payslip PDF');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${payslipNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handlePrepareRun = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/payroll/runs', {
        month: Number(runForm.month),
        year: Number(runForm.year),
        notes: runForm.notes,
      });
      showToast('Monthly payroll generated and submitted for approval');
      setRunOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleRunAction = async (runId: string, action: 'approve' | 'finalize') => {
    try {
      await api.post(`/payroll/runs/${runId}/${action}`);
      showToast(`Payroll ${action}d successfully`);
      loadData();
      if (selectedRun?.id === runId) {
        const r = await api.get(`/payroll/runs/${runId}`);
        setSelectedRun(r.data.data);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Payroll & Salary Management"
        description="View & download encrypted PDF payslips, run monthly payroll, and manage salary structures."
        actions={
          canPrepare && (
            <Button icon={<Play className="w-4 h-4" />} onClick={() => setRunOpen(true)}>
              Run Monthly Payroll
            </Button>
          )
        }
      />

      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setTab('payslips')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
            tab === 'payslips' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          My Payslips
        </button>
        {canReadPayroll && (
          <>
            <button
              onClick={() => setTab('runs')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                tab === 'runs' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
              }`}
            >
              Payroll Runs
            </button>
            <button
              onClick={() => setTab('structures')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                tab === 'structures' ? 'bg-[#155DFC] text-white' : 'bg-white border border-[#E2E8F0] text-[#64748B]'
              }`}
            >
              Salary Structures
            </button>
          </>
        )}
      </div>

      {tab === 'payslips' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myPayslips.length === 0 ? (
            <Card className="col-span-full text-center py-10 text-xs text-[#64748B]">
              No payslips generated for your account yet.
            </Card>
          ) : (
            myPayslips.map((ps) => (
              <Card key={ps.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-mono text-[#64748B]">{ps.payslipNumber}</span>
                    <h3 className="text-lg font-bold text-[#0B223D] mt-0.5">
                      {new Date(ps.year, ps.month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </h3>
                  </div>
                  <StatusBadge status={ps.paymentStatus} />
                </div>
                <div className="my-4 p-3 rounded-xl bg-[#EFF6FF] flex justify-between items-center">
                  <span className="text-xs text-[#0B223D] font-medium">Net Salary</span>
                  <span className="text-lg font-bold text-[#155DFC]">₹{ps.netSalary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs text-[#64748B] mb-4">
                  <span>Gross: ₹{ps.grossEarnings.toLocaleString()}</span>
                  <span>Deductions: ₹{ps.totalDeductions.toLocaleString()}</span>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  icon={<Download className="w-4 h-4" />}
                  onClick={() => downloadPdf(ps.id, ps.payslipNumber)}
                >
                  Download PDF Payslip
                </Button>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'runs' && canReadPayroll && (
        <div className="space-y-6">
          <Card padding={false}>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Employees</th>
                  <th className="px-4 py-3">Gross Total</th>
                  <th className="px-4 py-3">Deductions</th>
                  <th className="px-4 py-3">Net Payable</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {runs.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold">{String(r.month).padStart(2, '0')}/{r.year}</td>
                    <td className="px-4 py-3 text-xs">{r.totalEmployees}</td>
                    <td className="px-4 py-3 text-xs">₹{r.totalGross.toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs text-[#DC2626]">₹{r.totalDeductions.toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs font-bold text-[#0B223D]">₹{r.totalNet.toLocaleString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const detail = await api.get(`/payroll/runs/${r.id}`);
                          setSelectedRun(detail.data.data);
                        }}
                      >
                        Inspect
                      </Button>
                      {canApprove && r.status === 'PENDING_APPROVAL' && (
                        <Button size="sm" onClick={() => handleRunAction(r.id, 'approve')}>
                          Approve
                        </Button>
                      )}
                      {canApprove && r.status === 'APPROVED' && (
                        <Button size="sm" icon={<CheckCircle2 className="w-3.5 h-3.5" />} onClick={() => handleRunAction(r.id, 'finalize')}>
                          Finalize &amp; Pay
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {selectedRun && (
            <Card>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-[#0B223D]">
                  Payslips for {String(selectedRun.month).padStart(2, '0')}/{selectedRun.year}
                </h3>
                <button onClick={() => setSelectedRun(null)} className="text-xs text-[#64748B] hover:underline cursor-pointer">
                  Close
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-[#E2E8F0]">
                    <tr>
                      <th className="p-2.5">Employee</th>
                      <th className="p-2.5">Present/Work</th>
                      <th className="p-2.5">Gross</th>
                      <th className="p-2.5">Deductions</th>
                      <th className="p-2.5">Net Pay</th>
                      <th className="p-2.5">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {selectedRun.payslips.map((ps: any) => (
                      <tr key={ps.id}>
                        <td className="p-2.5 font-medium">{ps.employee.firstName} {ps.employee.lastName}</td>
                        <td className="p-2.5">{ps.presentDays}/{ps.workingDays}</td>
                        <td className="p-2.5">₹{ps.grossEarnings.toLocaleString()}</td>
                        <td className="p-2.5">₹{ps.totalDeductions.toLocaleString()}</td>
                        <td className="p-2.5 font-bold text-[#155DFC]">₹{ps.netSalary.toLocaleString()}</td>
                        <td className="p-2.5">
                          <button onClick={() => downloadPdf(ps.id, ps.payslipNumber)} className="text-[#155DFC] hover:underline cursor-pointer">
                            Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'structures' && canReadPayroll && (
        <Card padding={false}>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Basic</th>
                <th className="px-4 py-3">HRA + Allowances</th>
                <th className="px-4 py-3">Gross</th>
                <th className="px-4 py-3">PF + PT</th>
                <th className="px-4 py-3">Net Monthly</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {structures.map((st) => (
                <tr key={st.id}>
                  <td className="px-4 py-3 font-medium">
                    {st.employee.firstName} {st.employee.lastName}{' '}
                    <span className="text-xs text-[#64748B]">({st.employee.employeeId})</span>
                  </td>
                  <td className="px-4 py-3 text-xs">₹{st.basicSalary.toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs">
                    ₹{(st.hra + st.conveyanceAllowance + st.medicalAllowance + st.specialAllowance).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">₹{st.grossSalary.toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs text-[#DC2626]">₹{(st.pfEmployee + st.professionalTax).toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs font-bold text-[#16A34A]">₹{st.netSalary.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={runOpen} onClose={() => setRunOpen(false)} title="Prepare Monthly Payroll Run">
        <form onSubmit={handlePrepareRun} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Month (1-12)</label>
              <input type="number" min={1} max={12} required value={runForm.month} onChange={(e) => setRunForm({ ...runForm, month: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Year</label>
              <input type="number" min={2020} max={2040} required value={runForm.year} onChange={(e) => setRunForm({ ...runForm, year: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
            </div>
          </div>
          <textarea placeholder="Payroll cycle notes (optional)" value={runForm.notes} onChange={(e) => setRunForm({ ...runForm, notes: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
          <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" onClick={() => setRunOpen(false)}>Cancel</Button><Button type="submit" icon={<Wallet className="w-4 h-4" />}>Generate Payroll</Button></div>
        </form>
      </Modal>
    </div>
  );
};
