import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

export type PayslipVariant = 'WITH_PF' | 'WITHOUT_PF';

export interface CompanyBrandingData {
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
}

export interface PayslipEmployeeData {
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
}

export interface PayslipEarningsData {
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
}

export interface PayslipDeductionsData {
  professionalTax: number;
  tds: number;
  pf: number;
  advanceSalary: number;
  otherDeductions: number;
  totalDeductions: number;
}

export interface PayslipRenderPayload {
  payslipNumber: string;
  variant: PayslipVariant;
  monthName: string;
  year: number;
  company: CompanyBrandingData;
  employee: PayslipEmployeeData;
  earnings: PayslipEarningsData;
  deductions: PayslipDeductionsData;
  netSalary: number;
}

const MONTH_NAMES = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
];

export function getMonthName(month: number): string {
  return MONTH_NAMES[Math.max(0, Math.min(11, month - 1))] || 'JANUARY';
}

function toArgb(hex: string, fallback = 'FF211C36'): string {
  const clean = (hex || '').replace('#', '').trim();
  if (/^[0-9A-Fa-f]{6}$/.test(clean)) {
    return `FF${clean.toUpperCase()}`;
  }
  return fallback;
}

export function resolveLogoPath(logoUrl?: string | null): string | null {
  if (!logoUrl) return null;
  const cleaned = logoUrl.replace(/^\/+/, '');
  const candidates = [
    path.resolve(process.cwd(), cleaned),
    path.resolve(process.cwd(), 'uploads', path.basename(cleaned)),
    path.resolve(process.cwd(), '..', 'frontend', 'public', cleaned),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function formatAmount(val: number): string {
  return (Number(val) || 0).toFixed(2);
}

/**
 * Generates an Excel (.xlsx) payslip matching the reference Excel templates
 * with dynamic company branding, logo, and employee/salary data.
 */
export async function generatePayslipExcelBuffer(payload: PayslipRenderPayload): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(payload.monthName.slice(0, 3));

  const primaryArgb = toArgb(payload.company.primaryColor, 'FF211C36');
  const textArgb = toArgb(payload.company.textColor, 'FF1E293B');
  const borderArgb = toArgb(payload.company.borderColor, 'FFCBD5E1');
  const whiteArgb = 'FFFFFFFF';

  // Column widths matching reference B..J
  sheet.getColumn('A').width = 3;
  sheet.getColumn('B').width = 16;
  sheet.getColumn('C').width = 14;
  sheet.getColumn('D').width = 16;
  sheet.getColumn('E').width = 12;
  sheet.getColumn('F').width = 12;
  sheet.getColumn('G').width = 16;
  sheet.getColumn('H').width = 14;
  sheet.getColumn('I').width = 12;
  sheet.getColumn('J').width = 16;

  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: borderArgb } },
    left: { style: 'thin', color: { argb: borderArgb } },
    bottom: { style: 'thin', color: { argb: borderArgb } },
    right: { style: 'thin', color: { argb: borderArgb } },
  };

  // Company Header (Rows 3..7)
  const addressLines = (payload.company.address || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const line1 = addressLines[0] || '';
  const line2 = addressLines[1] || '';
  const line3 = addressLines.slice(2).join(', ') || '';
  const contactLine = [
    payload.company.phone ? `Phone: ${payload.company.phone}` : '',
    payload.company.website || '',
  ]
    .filter(Boolean)
    .join(' | ');

  const headerTexts = [
    { row: 3, text: payload.company.companyName.toUpperCase(), bold: true, size: 14, color: primaryArgb },
    { row: 4, text: line1, bold: false, size: 10, color: textArgb },
    { row: 5, text: line2, bold: false, size: 10, color: textArgb },
    { row: 6, text: line3, bold: false, size: 10, color: textArgb },
    { row: 7, text: contactLine, bold: false, size: 10, color: textArgb },
  ];

  for (const h of headerTexts) {
    sheet.mergeCells(`B${h.row}:J${h.row}`);
    const cell = sheet.getCell(`B${h.row}`);
    cell.value = h.text;
    cell.font = { name: 'Calibri', size: h.size, bold: h.bold, color: { argb: h.color } };
    cell.alignment = { horizontal: 'right', vertical: 'middle' };
    sheet.getRow(h.row).height = h.row === 3 ? 22 : 17;
  }

  // Embed company logo if available (preserving aspect ratio)
  const logoPath = resolveLogoPath(payload.company.logoUrl);
  if (logoPath) {
    const ext = path.extname(logoPath).toLowerCase().replace('.', '');
    if (ext === 'png' || ext === 'jpeg' || ext === 'jpg') {
      const imageId = workbook.addImage({
        filename: logoPath,
        extension: ext === 'jpg' ? 'jpeg' : (ext as 'png' | 'jpeg'),
      });
      sheet.addImage(imageId, {
        tl: { col: 1.1, row: 2.2 },
        ext: { width: 150, height: 60 },
      });
    }
  }

  // Blank separator row 8
  sheet.mergeCells('B8:J8');
  sheet.getRow(8).height = 10;

  // Month Heading Banner (Row 9)
  sheet.mergeCells('B9:J9');
  const monthCell = sheet.getCell('B9');
  monthCell.value = `PAYSLIP FOR THE MONTH OF ${payload.monthName} - ${payload.year}`;
  monthCell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: whiteArgb } };
  monthCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } };
  monthCell.alignment = { horizontal: 'center', vertical: 'middle' };
  sheet.getRow(9).height = 22;

  // Employee Info Rows (starting Row 10)
  const empRows: Array<[string, string | number, string, string | number]> = [
    ['Emp Name', payload.employee.empName, 'Emp ID', payload.employee.empId],
    ['Designation', payload.employee.designation, 'Department', payload.employee.department],
    ['Location', payload.employee.location, 'Date of Joining', payload.employee.dateOfJoining],
    ['Date of Birth', payload.employee.dateOfBirth, 'Bank Name', payload.employee.bankName],
    ['LOA Days', payload.employee.loaDays, 'A/C No', payload.employee.accountNo],
    ['Present Days', payload.employee.presentDays, 'PAN No', payload.employee.panNo],
  ];

  if (payload.variant === 'WITH_PF') {
    empRows.push([
      'UAN No',
      payload.employee.uanNo || 'N/A',
      'PF No',
      payload.employee.pfNo || 'N/A',
    ]);
  }

  let r = 10;
  for (const [l1, v1, l2, v2] of empRows) {
    sheet.mergeCells(`B${r}:C${r}`);
    sheet.mergeCells(`D${r}:F${r}`);
    sheet.mergeCells(`G${r}:H${r}`);
    sheet.mergeCells(`I${r}:J${r}`);

    const cL1 = sheet.getCell(`B${r}`);
    const cV1 = sheet.getCell(`D${r}`);
    const cL2 = sheet.getCell(`G${r}`);
    const cV2 = sheet.getCell(`I${r}`);

    cL1.value = l1;
    cV1.value = v1;
    cL2.value = l2;
    cV2.value = v2;

    for (const c of [cL1, cL2]) {
      c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: textArgb } };
      c.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
    }
    for (const c of [cV1, cV2]) {
      c.font = { name: 'Calibri', size: 10, bold: false, color: { argb: textArgb } };
      c.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
    }

    for (let col = 2; col <= 10; col++) {
      sheet.getRow(r).getCell(col).border = thinBorder;
    }
    sheet.getRow(r).height = 19;
    r++;
  }

  // Earnings & Deductions Table Header
  const headerRow = r;
  sheet.mergeCells(`B${r}:D${r}`);
  sheet.mergeCells(`E${r}:F${r}`);
  sheet.mergeCells(`G${r}:I${r}`);

  sheet.getCell(`B${r}`).value = 'Components';
  sheet.getCell(`E${r}`).value = 'Salary (Rs.)';
  sheet.getCell(`G${r}`).value = 'Deductions';
  sheet.getCell(`J${r}`).value = '(Rs.)';

  for (let col = 2; col <= 10; col++) {
    const cell = sheet.getRow(r).getCell(col);
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: whiteArgb } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } };
    cell.border = thinBorder;
    cell.alignment = {
      horizontal: col === 5 || col === 6 || col === 10 ? 'right' : 'left',
      vertical: 'middle',
      indent: col === 2 || col === 7 ? 1 : 0,
    };
  }
  sheet.getRow(r).height = 20;
  r++;

  const earningsList: Array<[string, number]> = [
    ['Basic Salary', payload.earnings.basicSalary],
    ['HRA', payload.earnings.hra],
    ['Medical Allowance', payload.earnings.medicalAllowance],
    ['LTA', payload.earnings.lta],
    ['Special Allowance', payload.earnings.specialAllowance],
    ['Food Allowance', payload.earnings.foodAllowance],
    ['Conveyance Allowance', payload.earnings.conveyanceAllowance],
    ['Shift Allowance', payload.earnings.shiftAllowance],
    ['Arrears', payload.earnings.arrears],
  ];

  const deductionsList: Array<[string, number]> =
    payload.variant === 'WITH_PF'
      ? [
          ['Professional Tax', payload.deductions.professionalTax],
          ['TDS', payload.deductions.tds],
          ['PF', payload.deductions.pf],
          ['Other Deductions', payload.deductions.otherDeductions],
        ]
      : [
          ['Professional Tax', payload.deductions.professionalTax],
          ['TDS', payload.deductions.tds],
          ['Advance Salary', payload.deductions.advanceSalary],
          ['Other Deductions', payload.deductions.otherDeductions],
        ];

  const startDataRow = r;
  for (let i = 0; i < earningsList.length; i++) {
    const [eLabel, eVal] = earningsList[i];
    const ded = deductionsList[i];

    sheet.mergeCells(`B${r}:D${r}`);
    sheet.mergeCells(`E${r}:F${r}`);
    sheet.mergeCells(`G${r}:I${r}`);

    const cEL = sheet.getCell(`B${r}`);
    const cEV = sheet.getCell(`E${r}`);
    const cDL = sheet.getCell(`G${r}`);
    const cDV = sheet.getCell(`J${r}`);

    cEL.value = eLabel;
    cEV.value = Number(eVal.toFixed(2));
    cEV.numFmt = '0.00';

    if (ded) {
      cDL.value = ded[0];
      cDV.value = Number(ded[1].toFixed(2));
      cDV.numFmt = '0.00';
    }

    cEL.font = { name: 'Calibri', size: 10, color: { argb: textArgb } };
    cEL.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
    cEV.font = { name: 'Calibri', size: 10, color: { argb: textArgb } };
    cEV.alignment = { horizontal: 'right', vertical: 'middle' };

    cDL.font = { name: 'Calibri', size: 10, color: { argb: textArgb } };
    cDL.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
    cDV.font = { name: 'Calibri', size: 10, color: { argb: textArgb } };
    cDV.alignment = { horizontal: 'right', vertical: 'middle' };

    for (let col = 2; col <= 10; col++) {
      sheet.getRow(r).getCell(col).border = thinBorder;
    }
    sheet.getRow(r).height = 18;
    r++;
  }
  const endDataRow = r - 1;

  // Total Earnings & Total Deductions Row
  sheet.mergeCells(`B${r}:D${r}`);
  sheet.mergeCells(`E${r}:F${r}`);
  sheet.mergeCells(`G${r}:I${r}`);

  sheet.getCell(`B${r}`).value = 'Total Earnings';
  sheet.getCell(`E${r}`).value = {
    formula: `SUM(E${startDataRow}:E${endDataRow})`,
    result: Number(payload.earnings.totalEarnings.toFixed(2)),
  };
  sheet.getCell(`E${r}`).numFmt = '0.00';

  sheet.getCell(`G${r}`).value = 'Total Deductions';
  sheet.getCell(`J${r}`).value = {
    formula: `SUM(J${startDataRow}:J${endDataRow})`,
    result: Number(payload.deductions.totalDeductions.toFixed(2)),
  };
  sheet.getCell(`J${r}`).numFmt = '0.00';

  for (let col = 2; col <= 10; col++) {
    const cell = sheet.getRow(r).getCell(col);
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: whiteArgb } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } };
    cell.border = thinBorder;
    cell.alignment = {
      horizontal: col === 5 || col === 6 || col === 10 ? 'right' : 'left',
      vertical: 'middle',
      indent: col === 2 || col === 7 ? 1 : 0,
    };
  }
  sheet.getRow(r).height = 20;
  const totalRow = r;
  r++;

  // Net Salary Row
  sheet.mergeCells(`B${r}:I${r}`);
  sheet.getCell(`B${r}`).value = 'Net Salary';
  sheet.getCell(`J${r}`).value = {
    formula: `E${totalRow}-J${totalRow}`,
    result: Number(payload.netSalary.toFixed(2)),
  };
  sheet.getCell(`J${r}`).numFmt = '0.00';

  for (let col = 2; col <= 10; col++) {
    const cell = sheet.getRow(r).getCell(col);
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: whiteArgb } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } };
    cell.border = thinBorder;
    cell.alignment = {
      horizontal: col === 10 ? 'right' : 'left',
      vertical: 'middle',
      indent: col === 2 ? 1 : 0,
    };
  }
  sheet.getRow(r).height = 22;
  r += 2;

  // Footer
  sheet.mergeCells(`B${r}:J${r}`);
  const footerCell = sheet.getCell(`B${r}`);
  footerCell.value =
    'This is a computer generated statement and does not required signature and company seal';
  footerCell.font = { name: 'Calibri', size: 9, italic: true, color: { argb: textArgb } };
  footerCell.alignment = { horizontal: 'center', vertical: 'middle' };

  void headerRow;

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

/**
 * Generates an A4 Portrait PDF payslip matching the Excel reference layout
 * with dynamic company branding, logo, and selectable text.
 */
export async function generatePayslipPdfBuffer(payload: PayslipRenderPayload): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const primary = payload.company.primaryColor || '#211C36';
    const textColor = payload.company.textColor || '#1E293B';
    const borderColor = payload.company.borderColor || '#CBD5E1';

    const pageLeft = 40;
    const pageWidth = 515; // A4 width 595 - 80 margins
    let y = 40;

    // 1. Company Header (Logo left + Company Info right)
    const logoPath = resolveLogoPath(payload.company.logoUrl);
    if (logoPath) {
      try {
        doc.image(logoPath, pageLeft, y, { fit: [150, 60] });
      } catch {
        // Ignore invalid image format
      }
    }

    doc
      .fillColor(primary)
      .font('Helvetica-Bold')
      .fontSize(13)
      .text(payload.company.companyName.toUpperCase(), pageLeft, y, {
        width: pageWidth,
        align: 'right',
      });

    y += 18;
    const addressLines = (payload.company.address || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const contactLine = [
      payload.company.phone ? `Phone: ${payload.company.phone}` : '',
      payload.company.website || '',
    ]
      .filter(Boolean)
      .join(' | ');

    doc.fillColor(textColor).font('Helvetica').fontSize(9);
    for (const line of addressLines.slice(0, 3)) {
      doc.text(line, pageLeft, y, { width: pageWidth, align: 'right' });
      y += 12;
    }
    if (contactLine) {
      doc.text(contactLine, pageLeft, y, { width: pageWidth, align: 'right' });
      y += 12;
    }

    y = Math.max(y + 10, 115);

    // 2. Month Banner
    doc.rect(pageLeft, y, pageWidth, 22).fill(primary);
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .text(`PAYSLIP FOR THE MONTH OF ${payload.monthName} - ${payload.year}`, pageLeft, y + 6, {
        width: pageWidth,
        align: 'center',
      });
    y += 22;

    // 3. Employee Info Grid
    const empRows: Array<[string, string, string, string]> = [
      ['Emp Name', payload.employee.empName, 'Emp ID', payload.employee.empId],
      ['Designation', payload.employee.designation, 'Department', payload.employee.department],
      ['Location', payload.employee.location, 'Date of Joining', payload.employee.dateOfJoining],
      ['Date of Birth', payload.employee.dateOfBirth, 'Bank Name', payload.employee.bankName],
      ['LOA Days', String(payload.employee.loaDays), 'A/C No', payload.employee.accountNo],
      ['Present Days', String(payload.employee.presentDays), 'PAN No', payload.employee.panNo],
    ];
    if (payload.variant === 'WITH_PF') {
      empRows.push([
        'UAN No',
        payload.employee.uanNo || 'N/A',
        'PF No',
        payload.employee.pfNo || 'N/A',
      ]);
    }

    const col1W = 100;
    const col2W = 157;
    const col3W = 100;
    const col4W = 158;
    const rowH = 19;

    for (const [l1, v1, l2, v2] of empRows) {
      doc.lineWidth(0.5).strokeColor(borderColor);
      doc.rect(pageLeft, y, col1W, rowH).stroke();
      doc.rect(pageLeft + col1W, y, col2W, rowH).stroke();
      doc.rect(pageLeft + col1W + col2W, y, col3W, rowH).stroke();
      doc.rect(pageLeft + col1W + col2W + col3W, y, col4W, rowH).stroke();

      doc.fillColor(textColor).font('Helvetica-Bold').fontSize(9);
      doc.text(l1, pageLeft + 6, y + 5, { width: col1W - 10 });
      doc.text(l2, pageLeft + col1W + col2W + 6, y + 5, { width: col3W - 10 });

      doc.font('Helvetica').fontSize(9);
      doc.text(v1, pageLeft + col1W + 6, y + 5, { width: col2W - 10 });
      doc.text(v2, pageLeft + col1W + col2W + col3W + 6, y + 5, { width: col4W - 10 });

      y += rowH;
    }

    // 4. Earnings & Deductions Table Header
    const eLabelW = 165;
    const eValW = 92;
    const dLabelW = 165;
    const dValW = 93;

    doc.rect(pageLeft, y, pageWidth, 20).fill(primary);
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.5);
    doc.text('Components', pageLeft + 6, y + 5, { width: eLabelW - 10 });
    doc.text('Salary (Rs.)', pageLeft + eLabelW, y + 5, { width: eValW - 6, align: 'right' });
    doc.text('Deductions', pageLeft + eLabelW + eValW + 6, y + 5, { width: dLabelW - 10 });
    doc.text('(Rs.)', pageLeft + eLabelW + eValW + dLabelW, y + 5, {
      width: dValW - 6,
      align: 'right',
    });
    y += 20;

    const earningsList: Array<[string, number]> = [
      ['Basic Salary', payload.earnings.basicSalary],
      ['HRA', payload.earnings.hra],
      ['Medical Allowance', payload.earnings.medicalAllowance],
      ['LTA', payload.earnings.lta],
      ['Special Allowance', payload.earnings.specialAllowance],
      ['Food Allowance', payload.earnings.foodAllowance],
      ['Conveyance Allowance', payload.earnings.conveyanceAllowance],
      ['Shift Allowance', payload.earnings.shiftAllowance],
      ['Arrears', payload.earnings.arrears],
    ];

    const deductionsList: Array<[string, number]> =
      payload.variant === 'WITH_PF'
        ? [
            ['Professional Tax', payload.deductions.professionalTax],
            ['TDS', payload.deductions.tds],
            ['PF', payload.deductions.pf],
            ['Other Deductions', payload.deductions.otherDeductions],
          ]
        : [
            ['Professional Tax', payload.deductions.professionalTax],
            ['TDS', payload.deductions.tds],
            ['Advance Salary', payload.deductions.advanceSalary],
            ['Other Deductions', payload.deductions.otherDeductions],
          ];

    for (let i = 0; i < earningsList.length; i++) {
      const [eLabel, eVal] = earningsList[i];
      const ded = deductionsList[i];

      doc.lineWidth(0.5).strokeColor(borderColor);
      doc.rect(pageLeft, y, eLabelW, rowH).stroke();
      doc.rect(pageLeft + eLabelW, y, eValW, rowH).stroke();
      doc.rect(pageLeft + eLabelW + eValW, y, dLabelW, rowH).stroke();
      doc.rect(pageLeft + eLabelW + eValW + dLabelW, y, dValW, rowH).stroke();

      doc.fillColor(textColor).font('Helvetica').fontSize(9);
      doc.text(eLabel, pageLeft + 6, y + 5, { width: eLabelW - 10 });
      doc.text(formatAmount(eVal), pageLeft + eLabelW, y + 5, { width: eValW - 6, align: 'right' });

      if (ded) {
        doc.text(ded[0], pageLeft + eLabelW + eValW + 6, y + 5, { width: dLabelW - 10 });
        doc.text(formatAmount(ded[1]), pageLeft + eLabelW + eValW + dLabelW, y + 5, {
          width: dValW - 6,
          align: 'right',
        });
      }
      y += rowH;
    }

    // 5. Total Earnings & Total Deductions
    doc.rect(pageLeft, y, pageWidth, 20).fill(primary);
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.5);
    doc.text('Total Earnings', pageLeft + 6, y + 5, { width: eLabelW - 10 });
    doc.text(formatAmount(payload.earnings.totalEarnings), pageLeft + eLabelW, y + 5, {
      width: eValW - 6,
      align: 'right',
    });
    doc.text('Total Deductions', pageLeft + eLabelW + eValW + 6, y + 5, { width: dLabelW - 10 });
    doc.text(formatAmount(payload.deductions.totalDeductions), pageLeft + eLabelW + eValW + dLabelW, y + 5, {
      width: dValW - 6,
      align: 'right',
    });
    y += 20;

    // 6. Net Salary
    doc.rect(pageLeft, y, pageWidth, 22).fill(primary);
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(10.5);
    doc.text('Net Salary', pageLeft + 6, y + 6, { width: pageWidth - dValW - 10 });
    doc.text(formatAmount(payload.netSalary), pageLeft + eLabelW + eValW + dLabelW, y + 6, {
      width: dValW - 6,
      align: 'right',
    });
    y += 36;

    // 7. Footer
    doc
      .fillColor(textColor)
      .font('Helvetica-Oblique')
      .fontSize(8.5)
      .text(
        'This is a computer generated statement and does not required signature and company seal',
        pageLeft,
        y,
        { width: pageWidth, align: 'center' }
      );

    doc.end();
  });
}
