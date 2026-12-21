import React from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';

export interface PayslipPreviewData {
  payslipNumber: string;
  variant: 'WITH_PF' | 'WITHOUT_PF';
  monthName: string;
  year: number;
  company: {
    companyName: string;
    address: string;
    phone: string;
    website: string;
    logoUrl?: string | null;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    textColor: string;
    borderColor: string;
  };
  employee: {
    empName: string;
    empId: string;
    designation: string;
    department: string;
    location: string;
    dateOfJoining: string;
    dateOfBirth: string;
    bankName: string;
    accountNo: string;
    loaDays: number;
    presentDays: number;
    panNo: string;
    uanNo?: string;
    pfNo?: string;
  };
  earnings: {
    basicSalary: number;
    hra: number;
    medicalAllowance: number;
    lta: number;
    specialAllowance: number;
    foodAllowance: number;
    conveyanceAllowance: number;
    shiftAllowance: number;
    arrears: number;
    totalEarnings: number;
  };
  deductions: {
    professionalTax: number;
    tds: number;
    pf: number;
    advanceSalary: number;
    otherDeductions: number;
    totalDeductions: number;
  };
  netSalary: number;
}

interface PayslipPreviewModalProps {
  open: boolean;
  onClose: () => void;
  data: PayslipPreviewData | null;
  onDownloadPdf: () => void;
  onDownloadExcel: () => void;
}

const fmt = (n: number) => (Number(n) || 0).toFixed(2);

export const PayslipPreviewModal: React.FC<PayslipPreviewModalProps> = ({
  open,
  onClose,
  data,
  onDownloadPdf,
  onDownloadExcel,
}) => {
  if (!data) return null;

  const primary = data.company.primaryColor || '#0B1F52';
  const textColor = '#000000';
  const borderColor = '#000000';

  const addressLines = (data.company.address || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const earningsRows: Array<[string, number]> = [
    ['Basic Salary', data.earnings.basicSalary],
    ['HRA', data.earnings.hra],
    ['Medical Allowance', data.earnings.medicalAllowance],
    ['LTA', data.earnings.lta],
    ['Special Allowance', data.earnings.specialAllowance],
    ['Food Allowance', data.earnings.foodAllowance],
    ['Conveyance Allowance', data.earnings.conveyanceAllowance],
    ['Shift Allowance', data.earnings.shiftAllowance],
    ['Arrears', data.earnings.arrears],
  ];

  const deductionsRows: Array<[string, number]> =
    data.variant === 'WITH_PF'
      ? [
          ['Professional Tax', data.deductions.professionalTax],
          ['TDS', data.deductions.tds],
          ['PF', data.deductions.pf],
          ['Other Deductions', data.deductions.otherDeductions],
        ]
      : [
          ['Professional Tax', data.deductions.professionalTax],
          ['TDS', data.deductions.tds],
          ['Advance Salary', data.deductions.advanceSalary],
          ['Other Deductions', data.deductions.otherDeductions],
        ];

  return (
    <Modal open={open} onClose={onClose} title={`Payslip Preview — ${data.payslipNumber}`} size="xl">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-1.5" /> Print
          </Button>
          <Button variant="secondary" size="sm" onClick={onDownloadExcel}>
            <FileSpreadsheet className="w-4 h-4 mr-1.5" /> Download Excel
          </Button>
          <Button size="sm" onClick={onDownloadPdf}>
            <Download className="w-4 h-4 mr-1.5" /> Download PDF
          </Button>
        </div>

        {/* Exact Zulu Technologies Reference Payslip Sheet */}
        <div
          className="bg-white p-4 overflow-x-auto"
          style={{
            color: textColor,
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact',
          }}
        >
          <div className="border-2 border-black">
            {/* Company Header */}
            <div className="flex items-center justify-between gap-4 px-3 py-3 border-b border-black">
              <div className="flex-shrink-0">
                <img
                  src={data.company.logoUrl || '/images/zulu-logo.png'}
                  alt={data.company.companyName}
                  className="max-h-20 max-w-[210px] object-contain"
                />
              </div>
              <div className="text-right text-xs font-bold leading-snug text-black">
                <div className="text-sm font-bold uppercase mb-0.5">
                  {data.company.companyName}
                </div>
                {addressLines.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
                {(data.company.phone || data.company.website) && (
                  <div>
                    {[data.company.phone ? `Phone: ${data.company.phone}` : '', data.company.website]
                      .filter(Boolean)
                      .join(' | ')}
                  </div>
                )}
              </div>
            </div>

            {/* White separator gap matching reference PDF */}
            <div className="h-3 border-b border-black bg-white" />

            {/* Month Banner */}
            <div
              className="text-center font-bold text-xs py-1.5 tracking-wide border-b border-black"
              style={{ backgroundColor: primary, color: '#FFFFFF' }}
            >
              PAYSLIP FOR THE MONTH OF {data.monthName} - {data.year}
            </div>

            {/* Employee Information Table */}
            <table className="w-full border-collapse text-xs">
              <tbody>
                {[
                  ['Emp Name', data.employee.empName, 'Emp ID', data.employee.empId],
                  ['Designation', data.employee.designation, 'Department', data.employee.department],
                  ['Location', data.employee.location, 'Date of Joining', data.employee.dateOfJoining],
                  ['Date of Birth', data.employee.dateOfBirth, 'Bank Name', data.employee.bankName],
                  ['LOA Days', String(data.employee.loaDays), 'A/C No', data.employee.accountNo],
                  ['Present Days', String(data.employee.presentDays), 'PAN No', data.employee.panNo],
                  ...(data.variant === 'WITH_PF'
                    ? [['UAN No', data.employee.uanNo || 'N/A', 'PF No', data.employee.pfNo || 'N/A']]
                    : []),
                ].map(([l1, v1, l2, v2], idx) => (
                  <tr key={idx}>
                    <td className="border-b border-r px-2 py-1 w-[22%]" style={{ borderColor }}>
                      {l1}
                    </td>
                    <td className="border-b border-r px-2 py-1 w-[28%]" style={{ borderColor }}>
                      {v1}
                    </td>
                    <td className="border-b border-r px-2 py-1 w-[22%]" style={{ borderColor }}>
                      {l2}
                    </td>
                    <td className="border-b px-2 py-1 w-[28%]" style={{ borderColor }}>
                      {v2}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Earnings & Deductions Table */}
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr style={{ backgroundColor: primary, color: '#FFFFFF' }}>
                  <th className="border-b border-r border-black px-2 py-1.5 text-left w-[32%]">
                    Components
                  </th>
                  <th className="border-b border-r border-white px-2 py-1.5 text-right w-[18%]">
                    Salary (Rs.)
                  </th>
                  <th className="border-b border-r border-black px-2 py-1.5 text-left w-[32%]">
                    Deductions
                  </th>
                  <th className="border-b px-2 py-1.5 text-right w-[18%]" style={{ borderColor }}>
                    (Rs.)
                  </th>
                </tr>
              </thead>
              <tbody>
                {earningsRows.map(([eLabel, eVal], idx) => {
                  const ded = deductionsRows[idx];
                  return (
                    <tr key={eLabel}>
                      <td className="border-b border-r px-2 py-1" style={{ borderColor }}>
                        {eLabel}
                      </td>
                      <td className="border-b border-r px-2 py-1 text-right tabular-nums" style={{ borderColor }}>
                        {fmt(eVal)}
                      </td>
                      <td className="border-b border-r px-2 py-1" style={{ borderColor }}>
                        {ded ? ded[0] : ''}
                      </td>
                      <td className="border-b px-2 py-1 text-right tabular-nums" style={{ borderColor }}>
                        {ded ? fmt(ded[1]) : ''}
                      </td>
                    </tr>
                  );
                })}

                {/* Totals Row */}
                <tr className="font-bold" style={{ backgroundColor: primary, color: '#FFFFFF' }}>
                  <td className="border-b border-r border-black px-2 py-2 text-center">
                    Total Earnings
                  </td>
                  <td className="border-b border-r border-white px-2 py-2 text-right tabular-nums">
                    {fmt(data.earnings.totalEarnings)}
                  </td>
                  <td className="border-b border-r border-black px-2 py-2 text-center">
                    Total Deductions
                  </td>
                  <td className="border-b px-2 py-2 text-right tabular-nums" style={{ borderColor }}>
                    {fmt(data.deductions.totalDeductions)}
                  </td>
                </tr>

                {/* Net Salary Row */}
                <tr className="font-bold text-sm" style={{ backgroundColor: primary, color: '#FFFFFF' }}>
                  <td colSpan={3} className="border-r border-white px-2 py-2 text-center">
                    Net Salary
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {fmt(data.netSalary)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Footer (left-aligned, regular text matching reference PDF) */}
          <div className="text-left text-xs text-slate-700 pt-4">
            This is a computer generated statement and does not required signature and company seal
          </div>
        </div>
      </div>
    </Modal>
  );
};
