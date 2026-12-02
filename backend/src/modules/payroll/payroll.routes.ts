import { Router } from 'express';
import { z } from 'zod';
import PDFDocument from 'pdfkit';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../services/audit.service';
import { notifyUsers } from '../../services/notification.service';

const router = Router();
router.use(authenticate);

const salaryStructureSchema = z.object({
  employeeId: z.string().uuid(),
  basicSalary: z.number().min(0),
  hra: z.number().min(0).default(0),
  conveyanceAllowance: z.number().min(0).default(0),
  medicalAllowance: z.number().min(0).default(0),
  specialAllowance: z.number().min(0).default(0),
  bonus: z.number().min(0).default(0),
  incentives: z.number().min(0).default(0),
  pfEmployee: z.number().min(0).default(0),
  esi: z.number().min(0).default(0),
  professionalTax: z.number().min(0).default(0),
  otherDeductions: z.number().min(0).default(0),
  currency: z.string().default('INR'),
});

const createPayrollRunSchema = z.object({
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2020).max(2040),
  notes: z.string().optional(),
});

router.get(
  '/structures',
  authorizePermissions(PERMISSIONS.PAYROLL_READ, PERMISSIONS.PAYROLL_PREPARE),
  asyncHandler(async (_req, res) => {
    const structures = await prisma.salaryStructure.findMany({
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            department: { select: { name: true } },
            designation: { select: { name: true } },
          },
        },
      },
      orderBy: { employee: { employeeId: 'asc' } },
    });
    return sendSuccess(res, structures);
  })
);

router.put(
  '/structures',
  authorizePermissions(PERMISSIONS.PAYROLL_PREPARE, PERMISSIONS.PAYROLL_APPROVE),
  validateBody(salaryStructureSchema),
  asyncHandler(async (req, res) => {
    const d = req.body;
    const grossSalary =
      d.basicSalary +
      d.hra +
      d.conveyanceAllowance +
      d.medicalAllowance +
      d.specialAllowance +
      d.bonus +
      d.incentives;
    const totalDeductions = d.pfEmployee + d.esi + d.professionalTax + d.otherDeductions;
    const netSalary = Math.max(0, grossSalary - totalDeductions);

    const existing = await prisma.salaryStructure.findUnique({ where: { employeeId: d.employeeId } });

    const saved = await prisma.salaryStructure.upsert({
      where: { employeeId: d.employeeId },
      update: { ...d, grossSalary, netSalary, updatedById: req.user!.id },
      create: { ...d, grossSalary, netSalary, updatedById: req.user!.id },
    });

    await createAuditLog({
      action: 'SALARY_STRUCTURE_UPDATED',
      module: 'PAYROLL',
      recordId: saved.id,
      req,
      previousValues: existing,
      newValues: saved,
    });

    return sendSuccess(res, saved, 'Salary structure saved');
  })
);

router.get(
  '/runs',
  authorizePermissions(PERMISSIONS.PAYROLL_READ, PERMISSIONS.PAYROLL_PREPARE, PERMISSIONS.PAYROLL_APPROVE),
  asyncHandler(async (_req, res) => {
    const runs = await prisma.payrollRun.findMany({
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      include: { _count: { select: { payslips: true } } },
    });
    return sendSuccess(res, runs);
  })
);

router.get(
  '/runs/:id',
  authorizePermissions(PERMISSIONS.PAYROLL_READ, PERMISSIONS.PAYROLL_PREPARE, PERMISSIONS.PAYROLL_APPROVE),
  asyncHandler(async (req, res) => {
    const run = await prisma.payrollRun.findUnique({
      where: { id: String(req.params.id) },
      include: {
        payslips: {
          include: {
            employee: {
              select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
                department: { select: { name: true } },
                designation: { select: { name: true } },
              },
            },
          },
          orderBy: { employee: { employeeId: 'asc' } },
        },
      },
    });
    if (!run) throw ApiError.notFound('Payroll run not found');
    return sendSuccess(res, run);
  })
);

router.post(
  '/runs',
  authorizePermissions(PERMISSIONS.PAYROLL_PREPARE),
  validateBody(createPayrollRunSchema),
  asyncHandler(async (req, res) => {
    const { month, year, notes } = req.body;
    const existing = await prisma.payrollRun.findUnique({
      where: { month_year: { month, year } },
    });
    if (existing) {
      throw ApiError.conflict(`Payroll for ${month}/${year} already exists`);
    }

    const periodStart = new Date(Date.UTC(year, month - 1, 1));
    const periodEnd = new Date(Date.UTC(year, month, 0));

    // Calculate working days (Mon-Fri) in period
    let workingDays = 0;
    const cursor = new Date(periodStart);
    while (cursor <= periodEnd) {
      const day = cursor.getUTCDay();
      if (day !== 0 && day !== 6) workingDays += 1;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    const structures = await prisma.salaryStructure.findMany({
      where: { employee: { deletedAt: null, status: { not: 'TERMINATED' } } },
      include: { employee: true },
    });

    if (structures.length === 0) {
      throw ApiError.badRequest('No employee salary structures configured to run payroll');
    }

    const [attendances, unpaidLeaves] = await Promise.all([
      prisma.attendance.findMany({
        where: { date: { gte: periodStart, lte: periodEnd } },
      }),
      prisma.leaveRequest.findMany({
        where: {
          status: 'APPROVED',
          leaveType: { isPaid: false },
          startDate: { lte: periodEnd },
          endDate: { gte: periodStart },
        },
      }),
    ]);

    const run = await prisma.$transaction(async (tx) => {
      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;

      const createdRun = await tx.payrollRun.create({
        data: {
          month,
          year,
          periodStart,
          periodEnd,
          status: 'PENDING_APPROVAL',
          preparedById: req.user!.id,
          notes,
        },
      });

      for (const st of structures) {
        const empAtt = attendances.filter((a) => a.employeeId === st.employeeId);
        const overtimeMinutes = empAtt.reduce((sum, a) => sum + a.overtimeMinutes, 0);
        const overtimeHours = Math.round((overtimeMinutes / 60) * 10) / 10;

        const empUnpaid = unpaidLeaves
          .filter((l) => l.employeeId === st.employeeId)
          .reduce((sum, l) => sum + l.totalDays, 0);

        const presentDays = Math.max(0, workingDays - empUnpaid);
        const baseGross =
          st.basicSalary +
          st.hra +
          st.conveyanceAllowance +
          st.medicalAllowance +
          st.specialAllowance;
        const hourlyRate = workingDays > 0 ? baseGross / (workingDays * 8) : 0;
        const overtimePay = Math.round(overtimeHours * hourlyRate * 1.5);
        const leaveDeduction = workingDays > 0 ? Math.round((baseGross / workingDays) * empUnpaid) : 0;

        const allowances = st.conveyanceAllowance + st.medicalAllowance + st.specialAllowance;
        const bonus = st.bonus + st.incentives;
        const grossEarnings = st.basicSalary + st.hra + allowances + overtimePay + bonus;
        const empTotalDeductions =
          st.pfEmployee + st.esi + st.professionalTax + st.otherDeductions + leaveDeduction;
        const netSalary = Math.max(0, grossEarnings - empTotalDeductions);

        totalGross += grossEarnings;
        totalDeductions += empTotalDeductions;
        totalNet += netSalary;

        const payslipNumber = `PS-${year}${String(month).padStart(2, '0')}-${st.employee.employeeId}`;

        await tx.payslip.create({
          data: {
            payrollRunId: createdRun.id,
            employeeId: st.employeeId,
            payslipNumber,
            month,
            year,
            workingDays,
            presentDays,
            paidLeaveDays: 0,
            unpaidLeaveDays: empUnpaid,
            overtimeHours,
            basicSalary: st.basicSalary,
            hra: st.hra,
            allowances,
            overtimePay,
            bonus,
            grossEarnings,
            pfDeduction: st.pfEmployee,
            esiDeduction: st.esi,
            professionalTax: st.professionalTax,
            leaveDeduction,
            otherDeductions: st.otherDeductions,
            totalDeductions: empTotalDeductions,
            netSalary,
          },
        });
      }

      return tx.payrollRun.update({
        where: { id: createdRun.id },
        data: {
          totalEmployees: structures.length,
          totalGross,
          totalDeductions,
          totalNet,
        },
      });
    });

    await createAuditLog({
      action: 'PAYROLL_RUN_PREPARED',
      module: 'PAYROLL',
      recordId: run.id,
      req,
      newValues: { month, year, totalEmployees: run.totalEmployees, totalNet: run.totalNet },
    });

    return sendSuccess(res, run, 'Payroll run generated and submitted for approval', 201);
  })
);

router.post(
  '/runs/:id/approve',
  authorizePermissions(PERMISSIONS.PAYROLL_APPROVE),
  asyncHandler(async (req, res) => {
    const run = await prisma.payrollRun.findUnique({ where: { id: String(req.params.id) } });
    if (!run) throw ApiError.notFound('Payroll run not found');

    const updated = await prisma.payrollRun.update({
      where: { id: run.id },
      data: { status: 'APPROVED', approvedById: req.user!.id, approvedAt: new Date() },
    });

    await createAuditLog({
      action: 'PAYROLL_APPROVED',
      module: 'PAYROLL',
      recordId: run.id,
      req,
    });

    return sendSuccess(res, updated, 'Payroll run approved');
  })
);

router.post(
  '/runs/:id/finalize',
  authorizePermissions(PERMISSIONS.PAYROLL_APPROVE),
  asyncHandler(async (req, res) => {
    const run = await prisma.payrollRun.findUnique({
      where: { id: String(req.params.id) },
      include: { payslips: { include: { employee: { select: { userId: true } } } } },
    });
    if (!run) throw ApiError.notFound('Payroll run not found');

    const now = new Date();
    const updated = await prisma.$transaction(async (tx) => {
      await tx.payslip.updateMany({
        where: { payrollRunId: run.id },
        data: { paymentStatus: 'PAID', paymentDate: now },
      });

      return tx.payrollRun.update({
        where: { id: run.id },
        data: { status: 'PAID', finalizedAt: now },
      });
    });

    const userIds = run.payslips.map((p) => p.employee.userId);
    await notifyUsers(userIds, {
      type: 'PAYROLL_PUBLISHED',
      title: 'Payslip Published',
      message: `Your payslip for ${run.month}/${run.year} is now available for download.`,
      link: '/payroll',
    });

    await createAuditLog({
      action: 'PAYROLL_FINALIZED',
      module: 'PAYROLL',
      recordId: run.id,
      req,
    });

    return sendSuccess(res, updated, 'Payroll finalized and payslips published');
  })
);

router.get('/payslips/me', asyncHandler(async (req, res) => {
  if (!req.user!.employeeId) return sendSuccess(res, []);
  const payslips = await prisma.payslip.findMany({
    where: { employeeId: req.user!.employeeId },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });
  return sendSuccess(res, payslips);
}));

router.get('/payslips/:id/pdf', asyncHandler(async (req, res) => {
  const payslip = await prisma.payslip.findUnique({
    where: { id: String(req.params.id) },
    include: {
      employee: {
        include: {
          department: true,
          designation: true,
          branch: true,
        },
      },
    },
  });
  if (!payslip) throw ApiError.notFound('Payslip not found');

  const isSelf = req.user!.employeeId === payslip.employeeId;
  const canReadPayroll =
    req.user!.role === 'SUPER_ADMIN' || req.user!.permissions.includes(PERMISSIONS.PAYROLL_READ);
  if (!isSelf && !canReadPayroll) {
    throw ApiError.forbidden('You can only download your own payslips');
  }

  const company = await prisma.companySettings.findUnique({ where: { id: 'default' } });
  const currency = company?.currency || 'INR';

  const doc = new PDFDocument({ margin: 48, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${payslip.payslipNumber}.pdf"`);
  doc.pipe(res);

  // Header
  doc.rect(0, 0, doc.page.width, 96).fill('#0B223D');
  doc
    .fillColor('#FFFFFF')
    .fontSize(20)
    .font('Helvetica-Bold')
    .text(company?.companyName || 'PulseHR Technologies Inc.', 48, 28);
  doc
    .fontSize(10)
    .font('Helvetica')
    .text(company?.address || 'Enterprise Corporate Headquarters', 48, 54);
  doc
    .fontSize(12)
    .font('Helvetica-Bold')
    .text(`PAYSLIP — ${String(payslip.month).padStart(2, '0')}/${payslip.year}`, 48, 32, {
      align: 'right',
    });
  doc.fontSize(9).font('Helvetica').text(`Ref: ${payslip.payslipNumber}`, 48, 52, { align: 'right' });

  doc.fillColor('#1E293B').moveDown(3);
  const startY = 120;
  doc.fontSize(11).font('Helvetica-Bold').text('Employee Details', 48, startY);
  doc.moveTo(48, startY + 16).lineTo(547, startY + 16).stroke('#E2E8F0');

  doc.fontSize(9.5).font('Helvetica');
  doc.text(`Name: ${payslip.employee.firstName} ${payslip.employee.lastName}`, 48, startY + 26);
  doc.text(`Employee ID: ${payslip.employee.employeeId}`, 320, startY + 26);
  doc.text(`Department: ${payslip.employee.department?.name || '-'}`, 48, startY + 44);
  doc.text(`Designation: ${payslip.employee.designation?.name || '-'}`, 320, startY + 44);
  doc.text(`Working Days: ${payslip.workingDays} (Present: ${payslip.presentDays})`, 48, startY + 62);
  doc.text(
    `Payment Date: ${payslip.paymentDate ? payslip.paymentDate.toISOString().split('T')[0] : 'Pending'}`,
    320,
    startY + 62
  );

  // Earnings & Deductions Columns
  const tableY = startY + 100;
  doc.rect(48, tableY, 240, 24).fill('#EFF6FF');
  doc.rect(307, tableY, 240, 24).fill('#EFF6FF');
  doc.fillColor('#0B223D').fontSize(10).font('Helvetica-Bold');
  doc.text('EARNINGS', 58, tableY + 7);
  doc.text('DEDUCTIONS', 317, tableY + 7);

  const earnings = [
    ['Basic Salary', payslip.basicSalary],
    ['House Rent Allowance (HRA)', payslip.hra],
    ['Allowances', payslip.allowances],
    ['Overtime Pay', payslip.overtimePay],
    ['Bonus & Incentives', payslip.bonus],
  ];
  const deductions = [
    ['Provident Fund (PF)', payslip.pfDeduction],
    ['ESI', payslip.esiDeduction],
    ['Professional Tax', payslip.professionalTax],
    ['Unpaid Leave Deduction', payslip.leaveDeduction],
    ['Other Deductions', payslip.otherDeductions],
  ];

  doc.fillColor('#1E293B').fontSize(9.5).font('Helvetica');
  earnings.forEach(([label, val], idx) => {
    const y = tableY + 34 + idx * 22;
    doc.text(String(label), 58, y);
    doc.text(`${currency} ${Number(val).toLocaleString()}`, 190, y, { width: 90, align: 'right' });
  });
  deductions.forEach(([label, val], idx) => {
    const y = tableY + 34 + idx * 22;
    doc.text(String(label), 317, y);
    doc.text(`${currency} ${Number(val).toLocaleString()}`, 449, y, { width: 90, align: 'right' });
  });

  const totalsY = tableY + 156;
  doc.moveTo(48, totalsY).lineTo(547, totalsY).stroke('#CBD5E1');
  doc.font('Helvetica-Bold').fontSize(10);
  doc.text('Gross Earnings', 58, totalsY + 10);
  doc.text(`${currency} ${payslip.grossEarnings.toLocaleString()}`, 190, totalsY + 10, { width: 90, align: 'right' });
  doc.text('Total Deductions', 317, totalsY + 10);
  doc.text(`${currency} ${payslip.totalDeductions.toLocaleString()}`, 449, totalsY + 10, { width: 90, align: 'right' });

  doc.rect(48, totalsY + 42, 499, 44).fill('#0B223D');
  doc.fillColor('#FFFFFF').fontSize(12).font('Helvetica-Bold');
  doc.text('NET PAYABLE SALARY', 64, totalsY + 57);
  doc.text(`${currency} ${payslip.netSalary.toLocaleString()}`, 340, totalsY + 57, {
    width: 190,
    align: 'right',
  });

  doc
    .fillColor('#64748B')
    .fontSize(8.5)
    .font('Helvetica')
    .text('This is a system-generated payslip and does not require a physical signature.', 48, 760, {
      align: 'center',
    });

  doc.end();
}));

export default router;
