import React, { useEffect, useState } from 'react';
import { Download, Play, CheckCircle2, Wallet, Eye, FileSpreadsheet, Archive } from 'lucide-react';
import { PayslipPreviewModal, PayslipPreviewData } from './PayslipPreviewModal';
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
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<PayslipPreviewData | null>(null);
  const [previewPayslip, setPreviewPayslip] = useState<{ id: string; payslipNumber: string } | null>(null);

  const [runOpen, setRunOpen] = useState(false);
  const [runForm, setRunForm] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    notes: '',
  });

  const [genOpen, setGenOpen] = useState(false);
  const [genForm, setGenForm] = useState({
    employeeId: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    monthlyGross: 0,
    basicSalary: 0,
    basicPct: 50,
    hra: 0,
    hraPct: 50,
    medicalAllowance: 1250,
    lta: 0,
    ltaPct: 15,
    specialAllowance: 0,
    foodAllowance: 1100,
    conveyanceAllowance: 1600,
    shiftAllowance: 0,
    arrears: 0,
    pfDeduction: 0,
    pfPct: 12,
    professionalTax: 200,
    tds: 0,
    advanceSalary: 0,
    otherDeductions: 0,
  });

  const selectedGenStructure = structures.find((s: any) => s.employeeId === genForm.employeeId);
  const isWithPfGen = Boolean(
    selectedGenStructure &&
      (selectedGenStructure.pfApplicable || selectedGenStructure.pfEmployee > 0)
  );

  const liveTotalEarnings =
    Number(genForm.basicSalary || 0) +
    Number(genForm.hra || 0) +
    Number(genForm.medicalAllowance || 0) +
    Number(genForm.lta || 0) +
    Number(genForm.specialAllowance || 0) +
    Number(genForm.foodAllowance || 0) +
    Number(genForm.conveyanceAllowance || 0) +
    Number(genForm.shiftAllowance || 0) +
    Number(genForm.arrears || 0);

  const liveTotalDeductions =
    Number(genForm.professionalTax || 0) +
    Number(genForm.tds || 0) +
    (isWithPfGen ? Number(genForm.pfDeduction || 0) : Number(genForm.advanceSalary || 0)) +
    Number(genForm.otherDeductions || 0);

  const liveNetSalary = Math.max(0, liveTotalEarnings - liveTotalDeductions);

  const handleSelectGenEmployee = (employeeId: string) => {
    const st = structures.find((s: any) => s.employeeId === employeeId);
    if (!st) {
      setGenForm((prev) => ({ ...prev, employeeId }));
      return;
    }
    const gross = Number(st.grossSalary || 0);
    const basic = Number(st.basicSalary || 0);
    const hra = Number(st.hra || 0);
    const lta = Number(st.lta || 0);
    const pf = Number(st.pfEmployee || 0);
    setGenForm((prev) => ({
      ...prev,
      employeeId,
      monthlyGross: gross,
      basicSalary: basic,
      basicPct: gross > 0 ? Math.round((basic / gross) * 100) : 50,
      hra,
      hraPct: basic > 0 ? Math.round((hra / basic) * 100) : 50,
      medicalAllowance: Number(st.medicalAllowance ?? 1250),
      lta,
      ltaPct: basic > 0 ? Math.round((lta / basic) * 100) : 15,
      specialAllowance: Number(st.specialAllowance || 0),
      foodAllowance: Number(st.foodAllowance ?? 1100),
      conveyanceAllowance: Number(st.conveyanceAllowance ?? 1600),
      shiftAllowance: Number(st.shiftAllowance || 0),
      arrears: 0,
      pfDeduction: pf,
      pfPct: basic > 0 ? Math.round((pf / basic) * 100) : 12,
      professionalTax: Number(st.professionalTax ?? 200),
      tds: Number(st.tds || 0),
      advanceSalary: Number(st.advanceSalary || 0),
      otherDeductions: Number(st.otherDeductions || 0),
    }));
  };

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

  const downloadExcel = async (payslipId: string, payslipNumber: string) => {
    try {
      const { accessToken } = getStoredTokens();
      const res = await fetch(`/api/v1/payroll/payslips/${payslipId}/excel`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Unable to download payslip Excel');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${payslipNumber}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const openPreview = async (payslipId: string, payslipNumber: string) => {
    try {
      const res = await api.get(`/payroll/payslips/${payslipId}/preview`);
      setPreviewData(res.data.data);
      setPreviewPayslip({ id: payslipId, payslipNumber });
      setPreviewOpen(true);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const downloadBulkZip = async (runId: string, format: 'pdf' | 'excel' = 'pdf') => {
    try {
      const { accessToken } = getStoredTokens();
      const res = await fetch(`/api/v1/payroll/runs/${runId}/zip?format=${format}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Unable to download bulk ZIP');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslips-${runId}-${format}.zip`;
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

  const handleGenerateSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/payroll/payslips/generate', {
        employeeId: genForm.employeeId,
        month: Number(genForm.month),
        year: Number(genForm.year),
        arrears: Number(genForm.arrears || 0),
        basicSalary: Number(genForm.basicSalary || 0),
        hra: Number(genForm.hra || 0),
        medicalAllowance: Number(genForm.medicalAllowance || 0),
        lta: Number(genForm.lta || 0),
        specialAllowance: Number(genForm.specialAllowance || 0),
        foodAllowance: Number(genForm.foodAllowance || 0),
        conveyanceAllowance: Number(genForm.conveyanceAllowance || 0),
        shiftAllowance: Number(genForm.shiftAllowance || 0),
        pfDeduction: Number(genForm.pfDeduction || 0),
        professionalTax: Number(genForm.professionalTax || 0),
        tds: Number(genForm.tds || 0),
        advanceSalary: Number(genForm.advanceSalary || 0),
        otherDeductions: Number(genForm.otherDeductions || 0),
      });
      showToast('Employee payslip generated successfully');
      setGenOpen(false);
      loadData();
      if (res.data?.data?.id) {
        openPreview(res.data.data.id, res.data.data.payslipNumber);
      }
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
            <div className="flex items-center gap-2">
              <Button variant="outline" icon={<Wallet className="w-4 h-4" />} onClick={() => setGenOpen(true)}>
                Generate Payslip
              </Button>
              <Button icon={<Play className="w-4 h-4" />} onClick={() => setRunOpen(true)}>
              Run Monthly Payroll
            </Button>
            </div>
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
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Eye className="w-4 h-4" />}
                    onClick={() => openPreview(ps.id, ps.payslipNumber)}
                  >
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    icon={<Download className="w-4 h-4" />}
                    onClick={() => downloadPdf(ps.id, ps.payslipNumber)}
                  >
                    PDF
                  </Button>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full mt-2"
                  icon={<FileSpreadsheet className="w-4 h-4" />}
                  onClick={() => downloadExcel(ps.id, ps.payslipNumber)}
                >
                  Download Excel (.xlsx)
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
              <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                <h3 className="text-sm font-bold text-[#0B223D]">
                  Payslips for {String(selectedRun.month).padStart(2, '0')}/{selectedRun.year}
                </h3>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<Archive className="w-3.5 h-3.5" />}
                    onClick={() => downloadBulkZip(selectedRun.id, 'pdf')}
                  >
                    PDF ZIP
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<Archive className="w-3.5 h-3.5" />}
                    onClick={() => downloadBulkZip(selectedRun.id, 'excel')}
                  >
                    Excel ZIP
                  </Button>
                  <button onClick={() => setSelectedRun(null)} className="text-xs text-[#64748B] hover:underline cursor-pointer ml-2">
                    Close
                  </button>
                </div>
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
                      <th className="p-2.5 text-right">Actions</th>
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
                        <td className="p-2.5 text-right space-x-3 whitespace-nowrap">
                          <button onClick={() => openPreview(ps.id, ps.payslipNumber)} className="text-[#0B223D] font-medium hover:underline cursor-pointer">
                            Preview
                          </button>
                          <button onClick={() => downloadPdf(ps.id, ps.payslipNumber)} className="text-[#155DFC] font-medium hover:underline cursor-pointer">
                            PDF
                          </button>
                          <button onClick={() => downloadExcel(ps.id, ps.payslipNumber)} className="text-[#16A34A] font-medium hover:underline cursor-pointer">
                            Excel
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

      <PayslipPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        data={previewData}
        onDownloadPdf={() => previewPayslip && downloadPdf(previewPayslip.id, previewPayslip.payslipNumber)}
        onDownloadExcel={() => previewPayslip && downloadExcel(previewPayslip.id, previewPayslip.payslipNumber)}
      />

      <Modal open={genOpen} onClose={() => setGenOpen(false)} title="Generate Individual Employee Payslip" size="xl">
        <form onSubmit={handleGenerateSingle} className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-1">
              <label className="block text-xs text-[#64748B] mb-1">Select Employee</label>
              <select
                required
                value={genForm.employeeId}
                onChange={(e) => handleSelectGenEmployee(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="">-- Choose Employee --</option>
                {structures.map((st: any) => (
                  <option key={st.employeeId} value={st.employeeId}>
                    {st.employee?.employeeId} - {st.employee?.firstName} {st.employee?.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Month (1-12)</label>
              <input
                type="number"
                min={1}
                max={12}
                required
                value={genForm.month}
                onChange={(e) => setGenForm({ ...genForm, month: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Year</label>
              <input
                type="number"
                min={2020}
                max={2040}
                required
                value={genForm.year}
                onChange={(e) => setGenForm({ ...genForm, year: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          {selectedGenStructure && (
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#1E293B]">Variant:</span>
                <span className="px-2 py-0.5 rounded bg-[#211C36] text-white text-[10px]">
                  {isWithPfGen ? 'WITH_PF' : 'WITHOUT_PF'}
                </span>
              </div>
              <div className="flex flex-wrap gap-4 font-medium text-[#1E293B]">
                <span>Total Earnings: ₹{liveTotalEarnings.toLocaleString()}</span>
                <span className="text-[#DC2626]">Total Deductions: ₹{liveTotalDeductions.toLocaleString()}</span>
                <span className="text-[#16A34A] font-bold">Net Salary: ₹{liveNetSalary.toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* Exact Excel Earnings */}
          <div className="border-t pt-2">
            <div className="text-xs font-semibold text-[#1E293B] mb-2">Earnings</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#64748B] mb-1">Basic Salary (Rs.)</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.basicSalary}
                  onChange={(e) => setGenForm({ ...genForm, basicSalary: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs text-[#64748B] mb-1">HRA (% of Basic / ₹)</label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={genForm.hraPct}
                    onChange={(e) => {
                      const pct = Number(e.target.value || 0);
                      const hra = Math.round((genForm.basicSalary * pct) / 100);
                      setGenForm({ ...genForm, hraPct: pct, hra });
                    }}
                    className="w-16 px-2 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                  <input
                    type="number"
                    min={0}
                    value={genForm.hra}
                    onChange={(e) => setGenForm({ ...genForm, hra: Number(e.target.value || 0) })}
                    className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#64748B] mb-1">LTA (% of Basic / ₹)</label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={genForm.ltaPct}
                    onChange={(e) => {
                      const pct = Number(e.target.value || 0);
                      const lta = Math.round((genForm.basicSalary * pct) / 100);
                      setGenForm({ ...genForm, ltaPct: pct, lta });
                    }}
                    className="w-16 px-2 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                  <input
                    type="number"
                    min={0}
                    value={genForm.lta}
                    onChange={(e) => setGenForm({ ...genForm, lta: Number(e.target.value || 0) })}
                    className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#64748B] mb-1">Medical Allowance</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.medicalAllowance}
                  onChange={(e) => setGenForm({ ...genForm, medicalAllowance: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs text-[#64748B] mb-1">Special Allowance</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.specialAllowance}
                  onChange={(e) => setGenForm({ ...genForm, specialAllowance: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs text-[#64748B] mb-1">Food Allowance</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.foodAllowance}
                  onChange={(e) => setGenForm({ ...genForm, foodAllowance: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs text-[#64748B] mb-1">Conveyance Allowance</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.conveyanceAllowance}
                  onChange={(e) => setGenForm({ ...genForm, conveyanceAllowance: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs text-[#64748B] mb-1">Shift Allowance</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.shiftAllowance}
                  onChange={(e) => setGenForm({ ...genForm, shiftAllowance: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs text-[#64748B] mb-1">Arrears (Rs.)</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.arrears}
                  onChange={(e) => setGenForm({ ...genForm, arrears: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div className="border-t pt-2">
            <div className="text-xs font-semibold text-[#1E293B] mb-2">Deductions</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-[#64748B] mb-1">Professional Tax</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.professionalTax}
                  onChange={(e) => setGenForm({ ...genForm, professionalTax: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-[#64748B] mb-1">TDS</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.tds}
                  onChange={(e) => setGenForm({ ...genForm, tds: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
              {isWithPfGen ? (
                <div>
                  <label className="block text-xs text-[#64748B] mb-1">PF (% of Basic / ₹)</label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={genForm.pfPct}
                      onChange={(e) => {
                        const pct = Number(e.target.value || 0);
                        const pf = Math.round((genForm.basicSalary * pct) / 100);
                        setGenForm({ ...genForm, pfPct: pct, pfDeduction: pf });
                      }}
                      className="w-16 px-2 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                    />
                    <input
                      type="number"
                      min={0}
                      value={genForm.pfDeduction}
                      onChange={(e) => setGenForm({ ...genForm, pfDeduction: Number(e.target.value || 0) })}
                      className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs text-[#64748B] mb-1">Advance Salary</label>
                  <input
                    type="number"
                    min={0}
                    value={genForm.advanceSalary}
                    onChange={(e) => setGenForm({ ...genForm, advanceSalary: Number(e.target.value || 0) })}
                    className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs text-[#64748B] mb-1">Other Deductions</label>
                <input
                  type="number"
                  min={0}
                  value={genForm.otherDeductions}
                  onChange={(e) => setGenForm({ ...genForm, otherDeductions: Number(e.target.value || 0) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setGenOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" icon={<Wallet className="w-4 h-4" />}>
              Generate Payslip
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
