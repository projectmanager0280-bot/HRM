import { Router } from 'express';
import { z } from 'zod';
import * as archiverPkg from 'archiver';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../services/audit.service';
import { notifyUsers } from '../../services/notification.service';
import {
  generatePayslipExcelBuffer,
  generatePayslipPdfBuffer,
  getMonthName,
  PayslipRenderPayload,
  PayslipVariant,
} from './payslipGenerator.service';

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
      include: { employee: { include: { department: true, designation: true, branch: true } } },
    });

    if (structures.length === 0) {
      throw ApiError.badRequest('No employee salary structures configured to run payroll');
    }

    const [attendances, unpaidLeaves, paidLeaves, company] = await Promise.all([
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
      prisma.leaveRequest.findMany({
        where: {
          status: 'APPROVED',
          leaveType: { isPaid: true },
          startDate: { lte: periodEnd },
          endDate: { gte: periodStart },
        },
      }),
      prisma.companySettings.findUnique({ where: { id: 'default' } }),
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
        const empPaidLeave = paidLeaves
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
            paidLeaveDays: empPaidLeave,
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
            snapshotCompany: company || undefined,
            snapshotEmployee: {
              empName: `${st.employee.firstName} ${st.employee.lastName}`.trim(),
              empId: st.employee.employeeId,
              designation: st.employee.designation?.name || 'N/A',
              department: st.employee.department?.name || 'N/A',
              location: st.employee.branch?.city || st.employee.branch?.name || st.employee.workLocationType || 'N/A',
              dateOfJoining: formatDateStr(st.employee.joiningDate),
              dateOfBirth: formatDateStr(st.employee.dateOfBirth),
              bankName: st.employee.bankName || 'N/A',
              accountNo: st.employee.accountNumber || 'N/A',
              panNo: st.employee.panNumber || 'N/A',
              uanNo: (st.employee as any).uanNumber || 'N/A',
              pfNo: (st.employee as any).pfNumber || 'N/A',
            },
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
    if (run.status === 'APPROVED' || run.status === 'PAID') {
      throw ApiError.badRequest(`Payroll run is already ${run.status.toLowerCase()}`);
    }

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
    if (run.status === 'PAID') {
      throw ApiError.badRequest('Payroll run is already finalized and paid');
    }
    if (run.status !== 'APPROVED') {
      throw ApiError.badRequest('Payroll run must be approved before it can be finalized');
    }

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

router.post(
  '/payslips/generate',
  authorizePermissions(PERMISSIONS.PAYROLL_PREPARE, PERMISSIONS.PAYROLL_APPROVE),
  validateBody(
    z.object({
      employeeId: z.string().uuid(),
      month: z.number().int().min(1).max(12),
      year: z.number().int().min(2020).max(2040),
      arrears: z.number().min(0).default(0),
      basicSalary: z.number().min(0).optional(),
      hra: z.number().min(0).optional(),
      medicalAllowance: z.number().min(0).optional(),
      lta: z.number().min(0).optional(),
      specialAllowance: z.number().min(0).optional(),
      foodAllowance: z.number().min(0).optional(),
      conveyanceAllowance: z.number().min(0).optional(),
      shiftAllowance: z.number().min(0).optional(),
      pfDeduction: z.number().min(0).optional(),
      professionalTax: z.number().min(0).optional(),
      tds: z.number().min(0).optional(),
      advanceSalary: z.number().min(0).optional(),
      otherDeductions: z.number().min(0).optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const {
      employeeId,
      month,
      year,
      arrears,
      basicSalary,
      hra,
      medicalAllowance,
      lta,
      specialAllowance,
      foodAllowance,
      conveyanceAllowance,
      shiftAllowance,
      pfDeduction: pfOverride,
      professionalTax,
      tds,
      advanceSalary,
      otherDeductions,
    } = req.body;

    const structure = await prisma.salaryStructure.findUnique({
      where: { employeeId },
      include: {
        employee: { include: { department: true, designation: true, branch: true } },
      },
    });
    if (!structure) {
      throw ApiError.badRequest('Salary structure not configured for this employee');
    }

    const periodStart = new Date(Date.UTC(year, month - 1, 1));
    const periodEnd = new Date(Date.UTC(year, month, 0));

    let workingDays = 0;
    const cursor = new Date(periodStart);
    while (cursor <= periodEnd) {
      const day = cursor.getUTCDay();
      if (day !== 0 && day !== 6) workingDays += 1;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    const [attendances, unpaidLeaves, company] = await Promise.all([
      prisma.attendance.findMany({
        where: { employeeId, date: { gte: periodStart, lte: periodEnd } },
      }),
      prisma.leaveRequest.findMany({
        where: {
          employeeId,
          status: 'APPROVED',
          leaveType: { isPaid: false },
          startDate: { lte: periodEnd },
          endDate: { gte: periodStart },
        },
      }),
      prisma.companySettings.findUnique({ where: { id: 'default' } }),
    ]);

    const overtimeMinutes = attendances.reduce((sum, a) => sum + a.overtimeMinutes, 0);
    const overtimeHours = Math.round((overtimeMinutes / 60) * 10) / 10;
    const empUnpaid = unpaidLeaves.reduce((sum, l) => sum + l.totalDays, 0);
    const presentDays = Math.max(0, workingDays - empUnpaid);

    const variant: PayslipVariant =
      structure.pfApplicable || structure.pfEmployee > 0 ? 'WITH_PF' : 'WITHOUT_PF';

    const effBasic = basicSalary ?? structure.basicSalary;
    const effHra = hra ?? structure.hra;
    const effMedical = medicalAllowance ?? structure.medicalAllowance;
    const effLta = lta ?? structure.lta;
    const effSpecial = specialAllowance ?? structure.specialAllowance;
    const effFood = foodAllowance ?? structure.foodAllowance;
    const effConveyance = conveyanceAllowance ?? structure.conveyanceAllowance;
    const effectiveShiftAllowance = shiftAllowance ?? structure.shiftAllowance;
    const effectivePt = professionalTax ?? structure.professionalTax;
    const effectiveTds = tds ?? structure.tds;
    const effectiveOtherDed = otherDeductions ?? structure.otherDeductions;

    const totalEarnings =
      effBasic +
      effHra +
      effMedical +
      effLta +
      effSpecial +
      effFood +
      effConveyance +
      effectiveShiftAllowance +
      arrears;

    const pfDeduction = variant === 'WITH_PF' ? (pfOverride ?? structure.pfEmployee) : 0;
    const effectiveAdvanceSalary =
      variant === 'WITHOUT_PF' ? (advanceSalary ?? structure.advanceSalary) : 0;
    const leaveDeduction =
      workingDays > 0 ? Math.round((totalEarnings / workingDays) * empUnpaid) : 0;
    const totalDeductions =
      effectivePt +
      effectiveTds +
      pfDeduction +
      effectiveAdvanceSalary +
      effectiveOtherDed +
      leaveDeduction;
    const netSalary = Math.max(0, totalEarnings - totalDeductions);

    // Ensure a PayrollRun exists for (month, year)
    let run = await prisma.payrollRun.findUnique({ where: { month_year: { month, year } } });
    if (!run) {
      run = await prisma.payrollRun.create({
        data: {
          month,
          year,
          periodStart,
          periodEnd,
          status: 'PENDING_APPROVAL',
          preparedById: req.user!.id,
        },
      });
    }

    const payslipNumber = `PS-${year}${String(month).padStart(2, '0')}-${structure.employee.employeeId}`;
    const emp = structure.employee;

    const payslip = await prisma.payslip.upsert({
      where: { payrollRunId_employeeId: { payrollRunId: run.id, employeeId } },
      update: {
        variant,
        workingDays,
        presentDays,
        unpaidLeaveDays: empUnpaid,
        overtimeHours,
        basicSalary: effBasic,
        hra: effHra,
        medicalAllowance: effMedical,
        lta: effLta,
        specialAllowance: effSpecial,
        foodAllowance: effFood,
        conveyanceAllowance: effConveyance,
        shiftAllowance: effectiveShiftAllowance,
        arrears,
        allowances:
          effConveyance +
          effMedical +
          effSpecial +
          effLta +
          effFood +
          effectiveShiftAllowance,
        grossEarnings: totalEarnings,
        pfDeduction,
        esiDeduction: structure.esi,
        professionalTax: effectivePt,
        tdsDeduction: effectiveTds,
        advanceSalary: effectiveAdvanceSalary,
        leaveDeduction,
        otherDeductions: effectiveOtherDed,
        totalDeductions,
        netSalary,
        snapshotCompany: company || undefined,
        snapshotEmployee: {
          empName: `${emp.firstName} ${emp.lastName}`.trim(),
          empId: emp.employeeId,
          designation: emp.designation?.name || 'N/A',
          department: emp.department?.name || 'N/A',
          location: emp.branch?.city || emp.branch?.name || 'N/A',
          dateOfJoining: formatDateStr(emp.joiningDate),
          dateOfBirth: formatDateStr(emp.dateOfBirth),
          bankName: emp.bankName || 'N/A',
          accountNo: emp.accountNumber || 'N/A',
          panNo: emp.panNumber || 'N/A',
          uanNo: (emp as any).uanNumber || 'N/A',
          pfNo: (emp as any).pfNumber || 'N/A',
        },
      },
      create: {
        payrollRunId: run.id,
        employeeId,
        payslipNumber,
        variant,
        month,
        year,
        workingDays,
        presentDays,
        unpaidLeaveDays: empUnpaid,
        overtimeHours,
        basicSalary: effBasic,
        hra: effHra,
        medicalAllowance: effMedical,
        lta: effLta,
        specialAllowance: effSpecial,
        foodAllowance: effFood,
        conveyanceAllowance: effConveyance,
        shiftAllowance: effectiveShiftAllowance,
        arrears,
        allowances:
          effConveyance +
          effMedical +
          effSpecial +
          effLta +
          effFood +
          effectiveShiftAllowance,
        grossEarnings: totalEarnings,
        pfDeduction,
        esiDeduction: structure.esi,
        professionalTax: effectivePt,
        tdsDeduction: effectiveTds,
        advanceSalary: effectiveAdvanceSalary,
        leaveDeduction,
        otherDeductions: effectiveOtherDed,
        totalDeductions,
        netSalary,
        snapshotCompany: company || undefined,
        snapshotEmployee: {
          empName: `${emp.firstName} ${emp.lastName}`.trim(),
          empId: emp.employeeId,
          designation: emp.designation?.name || 'N/A',
          department: emp.department?.name || 'N/A',
          location: emp.branch?.city || emp.branch?.name || 'N/A',
          dateOfJoining: formatDateStr(emp.joiningDate),
          dateOfBirth: formatDateStr(emp.dateOfBirth),
          bankName: emp.bankName || 'N/A',
          accountNo: emp.accountNumber || 'N/A',
          panNo: emp.panNumber || 'N/A',
          uanNo: (emp as any).uanNumber || 'N/A',
          pfNo: (emp as any).pfNumber || 'N/A',
        },
      },
    });

    return sendSuccess(res, payslip, 'Payslip generated successfully', 201);
  })
);

function formatDateStr(d?: Date | string | null): string {
  if (!d) return 'N/A';
  const date = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return 'N/A';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function buildPayslipPayload(payslip: any, company: any): PayslipRenderPayload {
  const snapCompany = (payslip.snapshotCompany as any) || {};
  const snapEmp = (payslip.snapshotEmployee as any) || {};
  const emp = payslip.employee || {};

  const variant: PayslipVariant =
    payslip.variant === 'WITH_PF' || payslip.pfDeduction > 0 ? 'WITH_PF' : 'WITHOUT_PF';

  const basicSalary = Number(payslip.basicSalary || 0);
  const hra = Number(payslip.hra || 0);
  const medicalAllowance = Number(payslip.medicalAllowance || 0);
  const lta = Number(payslip.lta || 0);
  const specialAllowance = Number(payslip.specialAllowance || 0);
  const foodAllowance = Number(payslip.foodAllowance || 0);
  const conveyanceAllowance = Number(payslip.conveyanceAllowance || 0);
  const shiftAllowance = Number(payslip.shiftAllowance || 0);
  const arrears = Number(payslip.arrears || 0);
  const totalEarnings = Number(
    payslip.grossEarnings ??
      basicSalary +
        hra +
        medicalAllowance +
        lta +
        specialAllowance +
        foodAllowance +
        conveyanceAllowance +
        shiftAllowance +
        arrears
  );

  const professionalTax = Number(payslip.professionalTax || 0);
  const tds = Number(payslip.tdsDeduction || 0);
  const pf = Number(payslip.pfDeduction || 0);
  const advanceSalary = Number(payslip.advanceSalary || 0);
  const otherDeductions = Number(payslip.otherDeductions || 0) + Number(payslip.leaveDeduction || 0);
  const totalDeductions = Number(
    payslip.totalDeductions ??
      professionalTax + tds + (variant === 'WITH_PF' ? pf : advanceSalary) + otherDeductions
  );

  return {
    payslipNumber: payslip.payslipNumber,
    variant,
    monthName: getMonthName(payslip.month),
    year: payslip.year,
    company: {
      companyName: snapCompany.companyName || company?.companyName || 'ZULU TECHNOLOGIES PVT. LTD.',
      address: snapCompany.address || company?.address || 'B No: 106, 18th Main, 5th Cross,\nBTM 2nd State, BTM Layout\nKarnataka-560076.',
      phone: snapCompany.phone || company?.phone || '+91-8019766761',
      website: snapCompany.website || company?.website || 'www.zuluink.com',
      logoUrl: snapCompany.logoUrl ?? company?.logoUrl ?? '/images/zulu-logo.png',
      primaryColor: snapCompany.primaryColor || company?.primaryColor || '#0B1F52',
      secondaryColor: snapCompany.secondaryColor || company?.secondaryColor || '#632A68',
      accentColor: snapCompany.accentColor || company?.accentColor || '#F15B45',
      textColor: snapCompany.textColor || company?.textColor || '#000000',
      borderColor: snapCompany.borderColor || company?.borderColor || '#000000',
    },
    employee: {
      empName:
        snapEmp.empName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || 'Employee',
      empId: snapEmp.empId || emp.employeeId || 'N/A',
      designation: snapEmp.designation || emp.designation?.name || 'N/A',
      department: snapEmp.department || emp.department?.name || 'N/A',
      location: snapEmp.location || emp.workLocationType || emp.branch?.name || 'N/A',
      dateOfJoining: snapEmp.dateOfJoining || formatDateStr(emp.joiningDate),
      dateOfBirth: snapEmp.dateOfBirth || formatDateStr(emp.dateOfBirth),
      bankName: snapEmp.bankName || emp.bankName || 'N/A',
      accountNo: snapEmp.accountNo || emp.accountNumber || 'N/A',
      loaDays: Number(payslip.unpaidLeaveDays || 0),
      presentDays: Number(payslip.presentDays || 0),
      panNo: snapEmp.panNo || emp.panNumber || 'N/A',
      uanNo: snapEmp.uanNo || emp.uanNumber || 'N/A',
      pfNo: snapEmp.pfNo || emp.pfNumber || 'N/A',
    },
    earnings: {
      basicSalary,
      hra,
      medicalAllowance,
      lta,
      specialAllowance,
      foodAllowance,
      conveyanceAllowance,
      shiftAllowance,
      arrears,
      totalEarnings,
    },
    deductions: {
      professionalTax,
      tds,
      pf,
      advanceSalary,
      otherDeductions,
      totalDeductions,
    },
    netSalary: Number(payslip.netSalary ?? Math.max(0, totalEarnings - totalDeductions)),
  };
}

router.get('/payslips/:id/preview', asyncHandler(async (req, res) => {
  const payslip = await prisma.payslip.findUnique({
    where: { id: String(req.params.id) },
    include: {
      employee: { include: { department: true, designation: true, branch: true } },
    },
  });
  if (!payslip) throw ApiError.notFound('Payslip not found');

  const isSelf = req.user!.employeeId === payslip.employeeId;
  const canReadPayroll =
    req.user!.role === 'SUPER_ADMIN' || req.user!.permissions.includes(PERMISSIONS.PAYROLL_READ);
  if (!isSelf && !canReadPayroll) {
    throw ApiError.forbidden('You can only view your own payslips');
  }

  const company = await prisma.companySettings.findUnique({ where: { id: 'default' } });
  const payload = buildPayslipPayload(payslip, company);
  return sendSuccess(res, payload);
}));

router.get('/payslips/:id/pdf', asyncHandler(async (req, res) => {
  const payslip = await prisma.payslip.findUnique({
    where: { id: String(req.params.id) },
    include: {
      employee: { include: { department: true, designation: true, branch: true } },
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
  const payload = buildPayslipPayload(payslip, company);
  const buffer = await generatePayslipPdfBuffer(payload);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${payslip.payslipNumber}.pdf"`);
  res.send(buffer);
}));

router.get('/payslips/:id/excel', asyncHandler(async (req, res) => {
  const payslip = await prisma.payslip.findUnique({
    where: { id: String(req.params.id) },
    include: {
      employee: { include: { department: true, designation: true, branch: true } },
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
  const payload = buildPayslipPayload(payslip, company);
  const buffer = await generatePayslipExcelBuffer(payload);

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', `attachment; filename="${payslip.payslipNumber}.xlsx"`);
  res.send(buffer);
}));

router.get(
  '/runs/:id/zip',
  authorizePermissions(PERMISSIONS.PAYROLL_READ, PERMISSIONS.PAYROLL_PREPARE),
  asyncHandler(async (req, res) => {
    const format = req.query.format === 'excel' ? 'excel' : 'pdf';
    const run = await prisma.payrollRun.findUnique({
      where: { id: String(req.params.id) },
      include: {
        payslips: {
          include: {
            employee: { include: { department: true, designation: true, branch: true } },
          },
        },
      },
    });
    if (!run) throw ApiError.notFound('Payroll run not found');

    const company = await prisma.companySettings.findUnique({ where: { id: 'default' } });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="payslips-${run.year}-${String(run.month).padStart(2, '0')}.zip"`
    );

    const archive =
      typeof (archiverPkg as any).ZipArchive === 'function'
        ? new (archiverPkg as any).ZipArchive({ zlib: { level: 9 } })
        : (archiverPkg as any)('zip', { zlib: { level: 9 } });
    archive.on('error', (err: Error) => {
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: err.message });
      }
    });
    archive.pipe(res);

    for (const payslip of run.payslips) {
      const payload = buildPayslipPayload(payslip, company);
      const buf =
        format === 'excel'
          ? await generatePayslipExcelBuffer(payload)
          : await generatePayslipPdfBuffer(payload);
      const ext = format === 'excel' ? 'xlsx' : 'pdf';
      archive.append(buf, { name: `${payslip.payslipNumber}.${ext}` });
    }

    await archive.finalize();
  })
);

export default router;
