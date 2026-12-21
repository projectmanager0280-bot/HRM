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

function detectImageExtension(filePath: string): 'png' | 'jpeg' | null {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(4);
    fs.readSync(fd, buf, 0, 4, 0);
    fs.closeSync(fd);
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
    if (buf[0] === 0xff && buf[1] === 0xd8) return 'jpeg';
    return null;
  } catch {
    return null;
  }
}

export function resolveLogoPath(logoUrl?: string | null): string | null {
  const candidates: string[] = [];
  if (logoUrl) {
    const cleaned = logoUrl.replace(/^\/+/, '');
    candidates.push(
      path.resolve(process.cwd(), cleaned),
      path.resolve(process.cwd(), 'uploads', path.basename(cleaned)),
      path.resolve(process.cwd(), '..', 'frontend', 'public', cleaned)
    );
  }
  candidates.push(
    path.resolve(process.cwd(), '..', 'frontend', 'public', 'images', 'zulu-logo.png')
  );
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
 * Generates an Excel (.xlsx) payslip matching the Zulu Technologies reference PDF format
 * with logo, deep navy banners, crisp black outer/inner borders, and dynamic data.
 */
export async function generatePayslipExcelBuffer(payload: PayslipRenderPayload): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(payload.monthName.slice(0, 3), {
    pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 1 },
  });

  const primaryArgb = toArgb(payload.company.primaryColor, 'FF0B1F52');
  const blackArgb = 'FF000000';
  const whiteArgb = 'FFFFFFFF';

  // Column widths matching reference B..J
  sheet.getColumn('A').width = 2;
  sheet.getColumn('B').width = 16;
  sheet.getColumn('C').width = 15;
  sheet.getColumn('D').width = 16;
  sheet.getColumn('E').width = 12;
  sheet.getColumn('F').width = 12;
  sheet.getColumn('G').width = 16;
  sheet.getColumn('H').width = 15;
  sheet.getColumn('I').width = 12;
  sheet.getColumn('J').width = 16;

  const blackBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: blackArgb } },
    left: { style: 'thin', color: { argb: blackArgb } },
    bottom: { style: 'thin', color: { argb: blackArgb } },
    right: { style: 'thin', color: { argb: blackArgb } },
  };

  // Company Header (Rows 3..7) inside boxed frame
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
    { row: 3, text: payload.company.companyName.toUpperCase(), bold: true, size: 13 },
    { row: 4, text: line1, bold: true, size: 9.5 },
    { row: 5, text: line2, bold: true, size: 9.5 },
    { row: 6, text: line3, bold: true, size: 9.5 },
    { row: 7, text: contactLine, bold: true, size: 9.5 },
  ];

  for (const h of headerTexts) {
    sheet.mergeCells(`B${h.row}:J${h.row}`);
    const cell = sheet.getCell(`B${h.row}`);
    cell.value = h.text;
    cell.font = { name: 'Calibri', size: h.size, bold: h.bold, color: { argb: blackArgb } };
    cell.alignment = { horizontal: 'right', vertical: 'middle' };
    sheet.getRow(h.row).height = h.row === 3 ? 22 : 16;
    sheet.getRow(h.row).getCell(2).border = {
      left: { style: 'medium', color: { argb: blackArgb } },
      ...(h.row === 3 ? { top: { style: 'medium', color: { argb: blackArgb } } } : {}),
      ...(h.row === 7 ? { bottom: { style: 'thin', color: { argb: blackArgb } } } : {}),
    };
    sheet.getRow(h.row).getCell(10).border = {
      right: { style: 'medium', color: { argb: blackArgb } },
      ...(h.row === 3 ? { top: { style: 'medium', color: { argb: blackArgb } } } : {}),
      ...(h.row === 7 ? { bottom: { style: 'thin', color: { argb: blackArgb } } } : {}),
    };
    for (let col = 3; col <= 9; col++) {
      sheet.getRow(h.row).getCell(col).border = {
        ...(h.row === 3 ? { top: { style: 'medium', color: { argb: blackArgb } } } : {}),
        ...(h.row === 7 ? { bottom: { style: 'thin', color: { argb: blackArgb } } } : {}),
      };
    }
  }

  // Embed company logo preserving actual format (handles JPEG stored with .png extension)
  const logoPath = resolveLogoPath(payload.company.logoUrl);
  if (logoPath) {
    const ext = detectImageExtension(logoPath);
    if (ext) {
      const imageId = workbook.addImage({
        buffer: fs.readFileSync(logoPath) as any,
        extension: ext,
      });
      sheet.addImage(imageId, {
        tl: { col: 1.15, row: 2.3 },
        ext: { width: 175, height: 68 },
      });
    }
  }

  // Thin white separator row 8 with side frame borders
  sheet.mergeCells('B8:J8');
  sheet.getRow(8).height = 10;
  for (let col = 2; col <= 10; col++) {
    sheet.getRow(8).getCell(col).border = {
      top: { style: 'thin', color: { argb: blackArgb } },
      bottom: { style: 'thin', color: { argb: blackArgb } },
      ...(col === 2 ? { left: { style: 'medium', color: { argb: blackArgb } } } : {}),
      ...(col === 10 ? { right: { style: 'medium', color: { argb: blackArgb } } } : {}),
    };
  }

  // Month Heading Banner (Row 9)
  sheet.mergeCells('B9:J9');
  const monthCell = sheet.getCell('B9');
  monthCell.value = `PAYSLIP FOR THE MONTH OF ${payload.monthName} - ${payload.year}`;
  monthCell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: whiteArgb } };
  monthCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } };
  monthCell.alignment = { horizontal: 'center', vertical: 'middle' };
  for (let col = 2; col <= 10; col++) {
    sheet.getRow(9).getCell(col).border = {
      top: { style: 'thin', color: { argb: blackArgb } },
      bottom: { style: 'thin', color: { argb: blackArgb } },
      ...(col === 2 ? { left: { style: 'medium', color: { argb: blackArgb } } } : {}),
      ...(col === 10 ? { right: { style: 'medium', color: { argb: blackArgb } } } : {}),
    };
  }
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

    for (const c of [cL1, cV1, cL2, cV2]) {
      c.font = { name: 'Calibri', size: 10, bold: false, color: { argb: blackArgb } };
      c.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
    }

    for (let col = 2; col <= 10; col++) {
      sheet.getRow(r).getCell(col).border = {
        ...blackBorder,
        ...(col === 2 ? { left: { style: 'medium', color: { argb: blackArgb } } } : {}),
        ...(col === 10 ? { right: { style: 'medium', color: { argb: blackArgb } } } : {}),
      };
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
    cell.border = {
      top: { style: 'thin', color: { argb: blackArgb } },
      bottom: { style: 'thin', color: { argb: blackArgb } },
      left: { style: col === 2 ? 'medium' : col === 7 ? 'thin' : undefined, color: { argb: col === 7 ? whiteArgb : blackArgb } },
      right: { style: col === 10 ? 'medium' : col === 6 ? 'thin' : undefined, color: { argb: col === 6 ? whiteArgb : blackArgb } },
    };
    cell.alignment = {
      horizontal: col === 5 || col === 6 || col === 10 ? 'right' : 'left',
      vertical: 'middle',
      indent: col === 2 || col === 7 ? 1 : 0,
    };
  }
  sheet.getRow(r).height = 21;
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

    cEL.font = { name: 'Calibri', size: 10, color: { argb: blackArgb } };
    cEL.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
    cEV.font = { name: 'Calibri', size: 10, color: { argb: blackArgb } };
    cEV.alignment = { horizontal: 'right', vertical: 'middle' };

    cDL.font = { name: 'Calibri', size: 10, color: { argb: blackArgb } };
    cDL.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
    cDV.font = { name: 'Calibri', size: 10, color: { argb: blackArgb } };
    cDV.alignment = { horizontal: 'right', vertical: 'middle' };

    for (let col = 2; col <= 10; col++) {
      sheet.getRow(r).getCell(col).border = {
        ...blackBorder,
        ...(col === 2 ? { left: { style: 'medium', color: { argb: blackArgb } } } : {}),
        ...(col === 10 ? { right: { style: 'medium', color: { argb: blackArgb } } } : {}),
      };
    }
    sheet.getRow(r).height = 18;
    r++;
  }
  const endDataRow = r - 1;

  // Total Earnings & Total Deductions Row (Labels centered, values right-aligned)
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
    cell.border = {
      top: { style: 'thin', color: { argb: blackArgb } },
      bottom: { style: 'thin', color: { argb: blackArgb } },
      left: { style: col === 2 ? 'medium' : col === 7 ? 'thin' : undefined, color: { argb: col === 7 ? whiteArgb : blackArgb } },
      right: { style: col === 10 ? 'medium' : col === 6 ? 'thin' : undefined, color: { argb: col === 6 ? whiteArgb : blackArgb } },
    };
    cell.alignment = {
      horizontal: col === 5 || col === 6 || col === 10 ? 'right' : 'center',
      vertical: 'middle',
    };
  }
  sheet.getRow(r).height = 22;
  const totalRow = r;
  r++;

  // Net Salary Row (Label centered across B:I, amount right-aligned in J)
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
    cell.border = {
      top: { style: 'thin', color: { argb: blackArgb } },
      bottom: { style: 'medium', color: { argb: blackArgb } },
      left: { style: col === 2 ? 'medium' : col === 10 ? 'thin' : undefined, color: { argb: col === 10 ? whiteArgb : blackArgb } },
      right: { style: col === 10 ? 'medium' : undefined, color: { argb: blackArgb } },
    };
    cell.alignment = {
      horizontal: col === 10 ? 'right' : 'center',
      vertical: 'middle',
    };
  }
  sheet.getRow(r).height = 23;
  r += 2;

  // Footer (left-aligned, regular text matching reference PDF)
  sheet.mergeCells(`B${r}:J${r}`);
  const footerCell = sheet.getCell(`B${r}`);
  footerCell.value =
    'This is a computer generated statement and does not required signature and company seal';
  footerCell.font = { name: 'Calibri', size: 9.5, italic: false, color: { argb: '#334155'.replace('#', 'FF') } };
  footerCell.alignment = { horizontal: 'left', vertical: 'middle' };

  void headerRow;

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

/**
 * Generates a single-page A4 Portrait PDF payslip faithfully matching the
 * Zulu Technologies reference PDF format with outer frame, navy banners,
 * crisp black borders, logo, and selectable text.
 */
export async function generatePayslipPdfBuffer(payload: PayslipRenderPayload): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const primary = payload.company.primaryColor || '#0B1F52';
    const textColor = '#000000';
    const borderColor = '#000000';

    const pageLeft = 40;
    const pageWidth = 515; // A4 width 595 - 80 margins
    const boxTop = 60;
    let y = boxTop;

    // 1. Company Header inside boxed frame (Logo left + bold right-aligned address)
    const logoPath = resolveLogoPath(payload.company.logoUrl);
    const headerStartY = y + 10;
    let addrY = headerStartY;

    if (logoPath) {
      try {
        doc.image(logoPath, pageLeft + 8, y + 6, { fit: [195, 72] });
      } catch {
        // Ignore invalid image format
      }
    }

    doc
      .fillColor(textColor)
      .font('Helvetica-Bold')
      .fontSize(12)
      .text(payload.company.companyName.toUpperCase(), pageLeft, addrY, {
        width: pageWidth - 8,
        align: 'right',
      });

    addrY += 17;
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

    doc.fillColor(textColor).font('Helvetica-Bold').fontSize(8.8);
    for (const line of addressLines.slice(0, 3)) {
      doc.text(line, pageLeft, addrY, { width: pageWidth - 8, align: 'right' });
      addrY += 13;
    }
    if (contactLine) {
      doc.text(contactLine, pageLeft, addrY, { width: pageWidth - 8, align: 'right' });
      addrY += 13;
    }

    const headerBottomY = Math.max(addrY + 8, boxTop + 86);
    doc.lineWidth(0.75).strokeColor(borderColor);
    doc.moveTo(pageLeft, headerBottomY).lineTo(pageLeft + pageWidth, headerBottomY).stroke();

    // Small white gap band matching reference PDF
    const gapHeight = 14;
    y = headerBottomY + gapHeight;
    doc.moveTo(pageLeft, y).lineTo(pageLeft + pageWidth, y).stroke();

    // 2. Month Banner (Deep Navy)
    const bannerH = 22;
    doc.rect(pageLeft, y, pageWidth, bannerH).fill(primary);
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .text(`PAYSLIP FOR THE MONTH OF ${payload.monthName} - ${payload.year}`, pageLeft, y + 6, {
        width: pageWidth,
        align: 'center',
      });
    doc.lineWidth(0.75).strokeColor(borderColor);
    doc.rect(pageLeft, y, pageWidth, bannerH).stroke();
    y += bannerH;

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

    const col1W = 115;
    const col2W = 142;
    const col3W = 115;
    const col4W = 143;
    const rowH = 19;

    for (const [l1, v1, l2, v2] of empRows) {
      doc.lineWidth(0.6).strokeColor(borderColor);
      doc.rect(pageLeft, y, col1W, rowH).stroke();
      doc.rect(pageLeft + col1W, y, col2W, rowH).stroke();
      doc.rect(pageLeft + col1W + col2W, y, col3W, rowH).stroke();
      doc.rect(pageLeft + col1W + col2W + col3W, y, col4W, rowH).stroke();

      doc.fillColor(textColor).font('Helvetica').fontSize(8.8);
      doc.text(l1, pageLeft + 5, y + 5, { width: col1W - 8, lineBreak: false });
      doc.text(v1, pageLeft + col1W + 5, y + 5, { width: col2W - 8, lineBreak: false });
      doc.text(l2, pageLeft + col1W + col2W + 5, y + 5, { width: col3W - 8, lineBreak: false });
      doc.text(v2, pageLeft + col1W + col2W + col3W + 5, y + 5, { width: col4W - 8, lineBreak: false });

      y += rowH;
    }

    // 4. Earnings & Deductions Table Header
    const eLabelW = 165;
    const eValW = 92;
    const dLabelW = 165;
    const dValW = 93;
    const halfW = eLabelW + eValW;

    const tblHeaderH = 22;
    doc.rect(pageLeft, y, pageWidth, tblHeaderH).fill(primary);
    doc.lineWidth(0.75).strokeColor('#FFFFFF');
    doc.moveTo(pageLeft + halfW, y).lineTo(pageLeft + halfW, y + tblHeaderH).stroke();
    doc.lineWidth(0.6).strokeColor(borderColor);
    doc.rect(pageLeft, y, pageWidth, tblHeaderH).stroke();

    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.5);
    doc.text('Components', pageLeft + 5, y + 6, { width: eLabelW - 8 });
    doc.text('Salary (Rs.)', pageLeft + eLabelW, y + 6, { width: eValW - 6, align: 'right' });
    doc.text('Deductions', pageLeft + halfW + 5, y + 6, { width: dLabelW - 8 });
    doc.text('(Rs.)', pageLeft + halfW + dLabelW, y + 6, { width: dValW - 6, align: 'right' });
    y += tblHeaderH;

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

      doc.lineWidth(0.6).strokeColor(borderColor);
      doc.rect(pageLeft, y, eLabelW, rowH).stroke();
      doc.rect(pageLeft + eLabelW, y, eValW, rowH).stroke();
      doc.rect(pageLeft + halfW, y, dLabelW, rowH).stroke();
      doc.rect(pageLeft + halfW + dLabelW, y, dValW, rowH).stroke();

      doc.fillColor(textColor).font('Helvetica').fontSize(8.8);
      doc.text(eLabel, pageLeft + 5, y + 5, { width: eLabelW - 8 });
      doc.text(formatAmount(eVal), pageLeft + eLabelW, y + 5, { width: eValW - 6, align: 'right' });

      if (ded) {
        doc.text(ded[0], pageLeft + halfW + 5, y + 5, { width: dLabelW - 8 });
        doc.text(formatAmount(ded[1]), pageLeft + halfW + dLabelW, y + 5, {
          width: dValW - 6,
          align: 'right',
        });
      }
      y += rowH;
    }

    // 5. Total Earnings & Total Deductions (Labels centered, values right-aligned)
    const totalH = 26;
    doc.rect(pageLeft, y, pageWidth, totalH).fill(primary);
    doc.lineWidth(0.75).strokeColor('#FFFFFF');
    doc.moveTo(pageLeft + halfW, y).lineTo(pageLeft + halfW, y + totalH).stroke();
    doc.lineWidth(0.6).strokeColor(borderColor);
    doc.rect(pageLeft, y, pageWidth, totalH).stroke();

    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.5);
    doc.text('Total Earnings', pageLeft, y + 8, { width: eLabelW, align: 'center' });
    doc.text(formatAmount(payload.earnings.totalEarnings), pageLeft + eLabelW, y + 8, {
      width: eValW - 6,
      align: 'right',
    });
    doc.text('Total Deductions', pageLeft + halfW, y + 8, { width: dLabelW, align: 'center' });
    doc.text(formatAmount(payload.deductions.totalDeductions), pageLeft + halfW + dLabelW, y + 8, {
      width: dValW - 6,
      align: 'right',
    });
    y += totalH;

    // 6. Net Salary Row (Centered label across left 3 cols, amount right-aligned)
    const netH = 24;
    doc.rect(pageLeft, y, pageWidth, netH).fill(primary);
    doc.lineWidth(0.75).strokeColor('#FFFFFF');
    doc.moveTo(pageLeft + halfW + dLabelW, y).lineTo(pageLeft + halfW + dLabelW, y + netH).stroke();
    doc.lineWidth(0.6).strokeColor(borderColor);
    doc.rect(pageLeft, y, pageWidth, netH).stroke();

    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(10);
    doc.text('Net Salary', pageLeft, y + 7, { width: halfW + dLabelW, align: 'center' });
    doc.text(formatAmount(payload.netSalary), pageLeft + halfW + dLabelW, y + 7, {
      width: dValW - 6,
      align: 'right',
    });
    y += netH;

    // Outer solid black frame around the entire payslip box
    doc.lineWidth(1.5).strokeColor(borderColor);
    doc.rect(pageLeft, boxTop, pageWidth, y - boxTop).stroke();

    // 7. Footer (left-aligned, regular text matching reference PDF)
    doc
      .fillColor('#334155')
      .font('Helvetica')
      .fontSize(9.5)
      .text(
        'This is a computer generated statement and does not required signature and company seal',
        pageLeft,
        y + 18,
        { width: pageWidth, align: 'left' }
      );

    doc.end();
  });
}
