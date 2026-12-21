import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { parsePagination } from '../../utils/pagination';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

const createEmployeeSchema = z.object({
  firstName: z.string().min(1).max(80).trim(),
  lastName: z.string().min(1).max(80).trim(),
  employeeId: z.string().min(2).max(30).trim().optional(),
  dateOfBirth: z.string().optional().nullable(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']).optional().nullable(),
  personalEmail: z.string().email().optional().nullable().or(z.literal('')),
  workEmail: z.string().email().trim().toLowerCase(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  country: z.string().optional().default('India'),
  emergencyContactName: z.string().optional().nullable(),
  emergencyContactPhone: z.string().optional().nullable(),
  emergencyContactRelation: z.string().optional().nullable(),
  departmentId: z.string().uuid().optional().nullable(),
  designationId: z.string().uuid().optional().nullable(),
  branchId: z.string().uuid().optional().nullable(),
  reportingManagerId: z.string().uuid().optional().nullable(),
  workShiftId: z.string().uuid().optional().nullable(),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN']).default('FULL_TIME'),
  workLocationType: z.enum(['ONSITE', 'HYBRID', 'REMOTE']).default('ONSITE'),
  joiningDate: z.string(),
  probationMonths: z.number().int().min(0).max(12).optional().default(3),
  status: z.enum(['ACTIVE', 'ON_LEAVE', 'PROBATION', 'NOTICE_PERIOD', 'INACTIVE', 'TERMINATED']).optional().default('ACTIVE'),
  lifecycleStage: z
    .enum([
      'OFFER_ACCEPTED',
      'ONBOARDING',
      'PROBATION',
      'ACTIVE',
      'PROMOTED',
      'TRANSFERRED',
      'NOTICE_PERIOD',
      'RESIGNED',
      'TERMINATED',
      'ALUMNI',
    ])
    .optional()
    .default('ACTIVE'),
  roleName: z.string().optional().default('EMPLOYEE'),
  initialPassword: z.string().min(8).optional(),
  // Financial
  bankName: z.string().optional().nullable(),
  accountHolderName: z.string().optional().nullable(),
  accountNumber: z.string().optional().nullable(),
  ifscCode: z.string().optional().nullable(),
  panNumber: z.string().optional().nullable(),
  // Optional salary structure
  basicSalary: z.number().min(0).optional(),
  hra: z.number().min(0).optional(),
  conveyanceAllowance: z.number().min(0).optional(),
  medicalAllowance: z.number().min(0).optional(),
  specialAllowance: z.number().min(0).optional(),
});

const updateEmployeeSchema = createEmployeeSchema.partial();

const lifecycleSchema = z.object({
  eventType: z.enum([
    'ONBOARDING',
    'CONFIRMED',
    'PROMOTED',
    'TRANSFERRED',
    'RESIGNED',
    'TERMINATED',
    'OFFBOARDED',
  ]),
  title: z.string().min(2),
  description: z.string().optional(),
  effectiveDate: z.string().optional(),
  newDepartmentId: z.string().uuid().optional(),
  newDesignationId: z.string().uuid().optional(),
  newReportingManagerId: z.string().uuid().optional(),
});

const bulkStatusSchema = z.object({
  employeeIds: z.array(z.string().uuid()).min(1),
  status: z.enum(['ACTIVE', 'ON_LEAVE', 'PROBATION', 'NOTICE_PERIOD', 'INACTIVE', 'TERMINATED']),
});

const sanitizeFinancialFields = (
  employee: Record<string, unknown>,
  canViewFinancial: boolean
) => {
  if (canViewFinancial) return employee;
  const copy = { ...employee };
  delete copy.bankName;
  delete copy.accountHolderName;
  delete copy.accountNumber;
  delete copy.ifscCode;
  delete copy.panNumber;
  return copy;
};

const getAllowedTeamIds = async (managerEmployeeId: string): Promise<string[]> => {
  const reports = await prisma.employee.findMany({
    where: { reportingManagerId: managerEmployeeId, deletedAt: null },
    select: { id: true },
  });
  return [managerEmployeeId, ...reports.map((r) => r.id)];
};

router.get('/', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canReadAll =
    user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.EMPLOYEES_READ_ALL);
  const canReadTeam = user.permissions.includes(PERMISSIONS.EMPLOYEES_READ_TEAM);

  const { page, limit, skip, search, sortBy, sortOrder } = parsePagination(req);
  const departmentId = typeof req.query.departmentId === 'string' ? req.query.departmentId : undefined;
  const designationId = typeof req.query.designationId === 'string' ? req.query.designationId : undefined;
  const branchId = typeof req.query.branchId === 'string' ? req.query.branchId : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const employmentType = typeof req.query.employmentType === 'string' ? req.query.employmentType : undefined;

  const where: Record<string, unknown> = { deletedAt: null };

  if (!canReadAll) {
    if (canReadTeam && user.employeeId) {
      if (user.role === 'DEPARTMENT_MANAGER' && user.departmentId) {
        where.departmentId = user.departmentId;
      } else {
        const teamIds = await getAllowedTeamIds(user.employeeId);
        where.id = { in: teamIds };
      }
    } else if (user.employeeId) {
      where.id = user.employeeId;
    } else {
      return sendSuccess(res, [], 'Employees retrieved', 200, { page, limit, total: 0, totalPages: 0 });
    }
  }

  if (departmentId) where.departmentId = departmentId;
  if (designationId) where.designationId = designationId;
  if (branchId) where.branchId = branchId;
  if (status) where.status = status;
  if (employmentType) where.employmentType = employmentType;
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { employeeId: { contains: search, mode: 'insensitive' } },
      { workEmail: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
    ];
  }

  const allowedSortFields = new Set(['firstName', 'lastName', 'employeeId', 'joiningDate', 'status', 'createdAt']);
  const orderField = allowedSortFields.has(sortBy) ? sortBy : 'createdAt';

  const [employees, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [orderField]: sortOrder },
      select: {
        id: true,
        employeeId: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        workEmail: true,
        phone: true,
        joiningDate: true,
        employmentType: true,
        workLocationType: true,
        status: true,
        lifecycleStage: true,
        department: { select: { id: true, name: true, code: true } },
        designation: { select: { id: true, name: true, level: true } },
        branch: { select: { id: true, name: true, city: true } },
        reportingManager: { select: { id: true, firstName: true, lastName: true, employeeId: true } },
        user: { select: { id: true, status: true, role: { select: { name: true, displayName: true } } } },
      },
    }),
    prisma.employee.count({ where }),
  ]);

  return sendSuccess(res, employees, 'Employees retrieved', 200, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}));

router.get(
  '/export/csv',
  authorizePermissions(PERMISSIONS.EMPLOYEES_READ_ALL, PERMISSIONS.REPORTS_HR, PERMISSIONS.REPORTS_ALL),
  asyncHandler(async (_req, res) => {
    const employees = await prisma.employee.findMany({
      where: { deletedAt: null },
      orderBy: { employeeId: 'asc' },
      include: {
        department: { select: { name: true } },
        designation: { select: { name: true } },
        branch: { select: { name: true } },
        reportingManager: { select: { firstName: true, lastName: true } },
      },
    });

    const escapeCsv = (val: unknown) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };

    const headers = [
      'Employee ID',
      'First Name',
      'Last Name',
      'Work Email',
      'Phone',
      'Department',
      'Designation',
      'Branch',
      'Manager',
      'Employment Type',
      'Work Mode',
      'Joining Date',
      'Status',
    ];

    const rows = employees.map((e) => [
      e.employeeId,
      e.firstName,
      e.lastName,
      e.workEmail,
      e.phone || '',
      e.department?.name || '',
      e.designation?.name || '',
      e.branch?.name || '',
      e.reportingManager ? `${e.reportingManager.firstName} ${e.reportingManager.lastName}` : '',
      e.employmentType,
      e.workLocationType,
      e.joiningDate.toISOString().split('T')[0],
      e.status,
    ]);

    const csv = [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="employees-directory.csv"');
    res.send(csv);
  })
);

router.get('/:id', asyncHandler(async (req, res) => {
  const user = req.user!;
  const employee = await prisma.employee.findUnique({
    where: { id: String(req.params.id) },
    include: {
      department: true,
      designation: true,
      branch: true,
      workShift: true,
      reportingManager: {
        select: { id: true, firstName: true, lastName: true, employeeId: true, workEmail: true, avatarUrl: true },
      },
      directReports: {
        where: { deletedAt: null },
        select: { id: true, firstName: true, lastName: true, employeeId: true, designation: { select: { name: true } } },
      },
      user: {
        select: {
          id: true,
          email: true,
          status: true,
          lastLoginAt: true,
          role: { select: { id: true, name: true, displayName: true } },
        },
      },
      lifecycleEvents: { orderBy: { effectiveDate: 'desc' } },
      assetsAssigned: true,
      documents: { where: { deletedAt: null }, orderBy: { createdAt: 'desc' } },
      goals: { orderBy: { createdAt: 'desc' } },
      reviewsReceived: {
        orderBy: { createdAt: 'desc' },
        include: { reviewer: { select: { firstName: true, lastName: true } } },
      },
      leaveBalances: {
        where: { year: new Date().getFullYear() },
        include: { leaveType: true },
      },
    },
  });

  if (!employee || employee.deletedAt) throw ApiError.notFound('Employee not found');

  const isSelf = user.employeeId === employee.id;
  const canReadAll = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.EMPLOYEES_READ_ALL);
  const canReadTeam =
    user.permissions.includes(PERMISSIONS.EMPLOYEES_READ_TEAM) &&
    (employee.reportingManagerId === user.employeeId ||
      (user.role === 'DEPARTMENT_MANAGER' && employee.departmentId === user.departmentId));

  if (!isSelf && !canReadAll && !canReadTeam) {
    throw ApiError.forbidden('You cannot view this employee profile');
  }

  const canViewFinancial =
    isSelf || user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.EMPLOYEES_FINANCIAL_READ);

  const [recentAttendance, recentPayslips] = await Promise.all([
    prisma.attendance.findMany({
      where: { employeeId: employee.id },
      orderBy: { date: 'desc' },
      take: 15,
    }),
    canViewFinancial
      ? prisma.payslip.findMany({
          where: { employeeId: employee.id },
          orderBy: [{ year: 'desc' }, { month: 'desc' }],
          take: 6,
        })
      : Promise.resolve([]),
  ]);

  const sanitized = sanitizeFinancialFields(employee as unknown as Record<string, unknown>, canViewFinancial);

  return sendSuccess(res, {
    ...sanitized,
    recentAttendance,
    recentPayslips,
  });
}));

const generateNextEmployeeCode = async (prefix: string): Promise<string> => {
  const existingCodes = await prisma.employee.findMany({
    where: { employeeId: { startsWith: `${prefix}-` } },
    select: { employeeId: true },
  });
  let maxNum = 0;
  for (const row of existingCodes) {
    const match = row.employeeId.slice(prefix.length + 1).match(/^\d+$/);
    if (match) {
      const num = parseInt(match[0], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(4, '0')}`;
};

router.post(
  '/',
  authorizePermissions(PERMISSIONS.EMPLOYEES_CREATE),
  validateBody(createEmployeeSchema),
  asyncHandler(async (req, res) => {
    const data = req.body;

    const settings = await prisma.companySettings.findUnique({ where: { id: 'default' } });
    const prefix = settings?.employeeIdPrefix || 'EMP';

    let employeeCode = data.employeeId;
    if (!employeeCode) {
      employeeCode = await generateNextEmployeeCode(prefix);
    }

    const role = await prisma.role.findUnique({
      where: { name: data.roleName || 'EMPLOYEE' },
    });
    if (!role) throw ApiError.badRequest('Invalid role selected');
    if (role.name === 'SUPER_ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
      throw ApiError.forbidden('Only Super Admin can create Super Admin accounts');
    }
    if (
      role.name === 'ADMIN' &&
      req.user!.role !== 'SUPER_ADMIN' &&
      !req.user!.permissions.includes(PERMISSIONS.USERS_MANAGE)
    ) {
      throw ApiError.forbidden('Insufficient permissions to create Admin accounts');
    }

    const tempPassword = data.initialPassword || 'Welcome@123';
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const joiningDate = new Date(data.joiningDate);
    const probationEndDate = new Date(joiningDate);
    probationEndDate.setMonth(probationEndDate.getMonth() + (data.probationMonths ?? 3));

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.workEmail,
          employeeCode,
          passwordHash,
          roleId: role.id,
          mustChangePassword: true,
          notificationPref: { create: {} },
        },
      });

      const employee = await tx.employee.create({
        data: {
          userId: user.id,
          employeeId: employeeCode!,
          firstName: data.firstName,
          lastName: data.lastName,
          dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
          gender: data.gender || null,
          personalEmail: data.personalEmail || null,
          workEmail: data.workEmail,
          phone: data.phone || null,
          address: data.address || null,
          city: data.city || null,
          state: data.state || null,
          postalCode: data.postalCode || null,
          country: data.country || 'India',
          emergencyContactName: data.emergencyContactName || null,
          emergencyContactPhone: data.emergencyContactPhone || null,
          emergencyContactRelation: data.emergencyContactRelation || null,
          departmentId: data.departmentId || null,
          designationId: data.designationId || null,
          branchId: data.branchId || null,
          reportingManagerId: data.reportingManagerId || null,
          workShiftId: data.workShiftId || null,
          employmentType: data.employmentType,
          workLocationType: data.workLocationType,
          joiningDate,
          probationMonths: data.probationMonths ?? 3,
          probationEndDate,
          status: data.status,
          lifecycleStage: data.lifecycleStage,
          bankName: data.bankName || null,
          accountHolderName: data.accountHolderName || null,
          accountNumber: data.accountNumber || null,
          ifscCode: data.ifscCode || null,
          panNumber: data.panNumber || null,
        },
      });

      await tx.employeeLifecycleEvent.create({
        data: {
          employeeId: employee.id,
          eventType: 'CREATED',
          title: 'Employee profile created',
          description: `Joined as ${data.employmentType.replace('_', ' ')}`,
          effectiveDate: joiningDate,
          createdById: req.user!.id,
        },
      });

      // Initialize current year leave balances
      const leaveTypes = await tx.leaveType.findMany({ where: { isActive: true } });
      const currentYear = new Date().getFullYear();
      if (leaveTypes.length > 0) {
        await tx.leaveBalance.createMany({
          data: leaveTypes.map((lt) => ({
            employeeId: employee.id,
            leaveTypeId: lt.id,
            year: currentYear,
            allocated: lt.annualQuota,
          })),
        });
      }

      // Initialize salary structure if provided
      if (typeof data.basicSalary === 'number') {
        const basic = data.basicSalary;
        const hra = data.hra ?? Math.round(basic * 0.4);
        const conv = data.conveyanceAllowance ?? 1600;
        const med = data.medicalAllowance ?? 1250;
        const special = data.specialAllowance ?? 0;
        const gross = basic + hra + conv + med + special;
        const pf = Math.round(basic * 0.12);
        const pt = 200;
        const net = Math.max(0, gross - pf - pt);

        await tx.salaryStructure.create({
          data: {
            employeeId: employee.id,
            basicSalary: basic,
            hra,
            conveyanceAllowance: conv,
            medicalAllowance: med,
            specialAllowance: special,
            pfEmployee: pf,
            professionalTax: pt,
            grossSalary: gross,
            netSalary: net,
            updatedById: req.user!.id,
          },
        });
      }

      // Create onboarding checklist if onboarding
      if (data.lifecycleStage === 'ONBOARDING' || data.lifecycleStage === 'OFFER_ACCEPTED') {
        await tx.onboardingChecklist.create({
          data: {
            employeeId: employee.id,
            status: 'IN_PROGRESS',
            tasks: {
              create: [
                { title: 'Complete personal & bank information', category: 'ACCOUNT', sortOrder: 1 },
                { title: 'Upload ID proof, address proof & certificates', category: 'DOCUMENTS', sortOrder: 2 },
                { title: 'Acknowledge company policies & handbook', category: 'POLICY', sortOrder: 3 },
                { title: 'Laptop & ID card provisioning', category: 'ASSETS', sortOrder: 4 },
                { title: 'Complete security & compliance orientation', category: 'TRAINING', sortOrder: 5 },
              ],
            },
          },
        });
      }

      return employee;
    });

    await createAuditLog({
      action: 'EMPLOYEE_CREATED',
      module: 'EMPLOYEES',
      recordId: created.id,
      req,
      newValues: { employeeId: created.employeeId, workEmail: created.workEmail },
    });

    return sendSuccess(res, created, 'Employee created successfully', 201);
  })
);

router.put(
  '/:id',
  validateBody(updateEmployeeSchema),
  asyncHandler(async (req, res) => {
    const user = req.user!;
    const existing = await prisma.employee.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.deletedAt) throw ApiError.notFound('Employee not found');

    const isSelf = user.employeeId === existing.id;
    const canUpdate = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.EMPLOYEES_UPDATE);
    const canDeactivate = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.EMPLOYEES_DEACTIVATE);
    const canViewFinancial =
      isSelf || user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.EMPLOYEES_FINANCIAL_READ);

    if (!canUpdate && !isSelf) {
      throw ApiError.forbidden('You do not have permission to update this employee');
    }

    const payload = { ...req.body };

    if (
      !canDeactivate &&
      (payload.status === 'INACTIVE' ||
        payload.status === 'TERMINATED' ||
        payload.lifecycleStage === 'TERMINATED' ||
        payload.lifecycleStage === 'ALUMNI')
    ) {
      throw ApiError.forbidden('You do not have permission to deactivate or terminate employees');
    }

    // Employees updating themselves can only update permitted personal fields
    const allowedData: Record<string, unknown> = canUpdate
      ? {
          ...payload,
          dateOfBirth: payload.dateOfBirth ? new Date(payload.dateOfBirth) : existing.dateOfBirth,
          joiningDate: payload.joiningDate ? new Date(payload.joiningDate) : existing.joiningDate,
          personalEmail: payload.personalEmail === '' ? null : payload.personalEmail,
        }
      : {
          phone: payload.phone,
          personalEmail: payload.personalEmail === '' ? null : payload.personalEmail,
          address: payload.address,
          city: payload.city,
          state: payload.state,
          postalCode: payload.postalCode,
          country: payload.country,
          emergencyContactName: payload.emergencyContactName,
          emergencyContactPhone: payload.emergencyContactPhone,
          emergencyContactRelation: payload.emergencyContactRelation,
        };

    // Strip non-column fields from update
    delete allowedData.roleName;
    delete allowedData.initialPassword;
    delete allowedData.basicSalary;
    delete allowedData.hra;
    delete allowedData.conveyanceAllowance;
    delete allowedData.medicalAllowance;
    delete allowedData.specialAllowance;

    // Protect financial fields from roles without financial access (e.g. HR_EXECUTIVE)
    if (!canViewFinancial) {
      delete allowedData.bankName;
      delete allowedData.accountHolderName;
      delete allowedData.accountNumber;
      delete allowedData.ifscCode;
      delete allowedData.panNumber;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const emp = await tx.employee.update({
        where: { id: existing.id },
        data: allowedData,
      });

      const shouldDeactivateUser =
        payload.status === 'INACTIVE' || payload.status === 'TERMINATED';
      const emailChanged =
        canUpdate && typeof payload.workEmail === 'string' && payload.workEmail !== existing.workEmail;

      if (shouldDeactivateUser || emailChanged) {
        await tx.user.update({
          where: { id: existing.userId },
          data: {
            ...(emailChanged ? { email: payload.workEmail } : {}),
            ...(shouldDeactivateUser ? { status: 'INACTIVE' } : {}),
          },
        });
      }

      if (shouldDeactivateUser) {
        await tx.refreshToken.updateMany({
          where: { userId: existing.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return emp;
    });

    await createAuditLog({
      action: 'EMPLOYEE_UPDATED',
      module: 'EMPLOYEES',
      recordId: existing.id,
      req,
      previousValues: sanitizeFinancialFields(existing as unknown as Record<string, unknown>, false),
      newValues: sanitizeFinancialFields(updated as unknown as Record<string, unknown>, false),
    });

    return sendSuccess(
      res,
      sanitizeFinancialFields(updated as unknown as Record<string, unknown>, canViewFinancial),
      'Employee updated successfully'
    );
  })
);

router.post(
  '/:id/lifecycle',
  authorizePermissions(PERMISSIONS.EMPLOYEES_UPDATE),
  validateBody(lifecycleSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.employee.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.deletedAt) throw ApiError.notFound('Employee not found');

    const { eventType, title, description, effectiveDate, newDepartmentId, newDesignationId, newReportingManagerId } =
      req.body;

    const canDeactivate =
      req.user!.role === 'SUPER_ADMIN' || req.user!.permissions.includes(PERMISSIONS.EMPLOYEES_DEACTIVATE);
    if ((eventType === 'TERMINATED' || eventType === 'OFFBOARDED') && !canDeactivate) {
      throw ApiError.forbidden('You do not have permission to terminate or offboard employees');
    }

    const stageMap: Record<string, { lifecycleStage: string; status: string }> = {
      ONBOARDING: { lifecycleStage: 'ONBOARDING', status: 'PROBATION' },
      CONFIRMED: { lifecycleStage: 'ACTIVE', status: 'ACTIVE' },
      PROMOTED: { lifecycleStage: 'PROMOTED', status: 'ACTIVE' },
      TRANSFERRED: { lifecycleStage: 'TRANSFERRED', status: 'ACTIVE' },
      RESIGNED: { lifecycleStage: 'RESIGNED', status: 'NOTICE_PERIOD' },
      TERMINATED: { lifecycleStage: 'TERMINATED', status: 'TERMINATED' },
      OFFBOARDED: { lifecycleStage: 'ALUMNI', status: 'INACTIVE' },
    };

    const mapped = stageMap[eventType] || { lifecycleStage: existing.lifecycleStage, status: existing.status };

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.employee.update({
        where: { id: existing.id },
        data: {
          lifecycleStage: mapped.lifecycleStage as never,
          status: mapped.status as never,
          ...(eventType === 'CONFIRMED' ? { confirmationDate: effectiveDate ? new Date(effectiveDate) : new Date() } : {}),
          ...(newDepartmentId ? { departmentId: newDepartmentId } : {}),
          ...(newDesignationId ? { designationId: newDesignationId } : {}),
          ...(newReportingManagerId ? { reportingManagerId: newReportingManagerId } : {}),
        },
      });

      const event = await tx.employeeLifecycleEvent.create({
        data: {
          employeeId: existing.id,
          eventType,
          title,
          description,
          effectiveDate: effectiveDate ? new Date(effectiveDate) : new Date(),
          createdById: req.user!.id,
        },
      });

      if (eventType === 'TERMINATED' || eventType === 'OFFBOARDED') {
        await tx.user.update({
          where: { id: existing.userId },
          data: { status: 'INACTIVE' },
        });
        await tx.refreshToken.updateMany({
          where: { userId: existing.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return { employee: updated, event };
    });

    await createAuditLog({
      action: `EMPLOYEE_LIFECYCLE_${eventType}`,
      module: 'EMPLOYEES',
      recordId: existing.id,
      req,
      newValues: req.body,
    });

    return sendSuccess(res, result, 'Employee lifecycle event recorded');
  })
);

router.post(
  '/bulk-status',
  authorizePermissions(PERMISSIONS.EMPLOYEES_UPDATE, PERMISSIONS.EMPLOYEES_DEACTIVATE),
  validateBody(bulkStatusSchema),
  asyncHandler(async (req, res) => {
    const { employeeIds, status } = req.body;
    const isDeactivating = status === 'INACTIVE' || status === 'TERMINATED';
    const canDeactivate =
      req.user!.role === 'SUPER_ADMIN' || req.user!.permissions.includes(PERMISSIONS.EMPLOYEES_DEACTIVATE);

    if (isDeactivating && !canDeactivate) {
      throw ApiError.forbidden('You do not have permission to deactivate or terminate employees');
    }

    await prisma.$transaction(async (tx) => {
      await tx.employee.updateMany({
        where: { id: { in: employeeIds }, deletedAt: null },
        data: { status },
      });

      if (isDeactivating) {
        const targets = await tx.employee.findMany({
          where: { id: { in: employeeIds }, deletedAt: null },
          select: { userId: true },
        });
        const userIds = targets.map((t) => t.userId);
        if (userIds.length > 0) {
          await tx.user.updateMany({
            where: { id: { in: userIds } },
            data: { status: 'INACTIVE' },
          });
          await tx.refreshToken.updateMany({
            where: { userId: { in: userIds }, revokedAt: null },
            data: { revokedAt: new Date() },
          });
        }
      }
    });

    await createAuditLog({
      action: 'EMPLOYEES_BULK_STATUS_UPDATE',
      module: 'EMPLOYEES',
      req,
      newValues: { employeeIds, status },
    });

    return sendSuccess(res, null, `Updated ${employeeIds.length} employee records`);
  })
);

router.delete(
  '/:id',
  authorizePermissions(PERMISSIONS.EMPLOYEES_DEACTIVATE),
  asyncHandler(async (req, res) => {
    const existing = await prisma.employee.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.deletedAt) throw ApiError.notFound('Employee not found');

    await prisma.$transaction([
      prisma.employee.update({
        where: { id: existing.id },
        data: { deletedAt: new Date(), status: 'INACTIVE' },
      }),
      prisma.user.update({
        where: { id: existing.userId },
        data: { deletedAt: new Date(), status: 'INACTIVE' },
      }),
      prisma.refreshToken.updateMany({
        where: { userId: existing.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    await createAuditLog({
      action: 'EMPLOYEE_DEACTIVATED',
      module: 'EMPLOYEES',
      recordId: existing.id,
      req,
    });

    return sendSuccess(res, null, 'Employee deactivated');
  })
);

export default router;
