import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { parsePagination } from '../../utils/pagination';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { notifyUser } from '../../services/notification.service';

const router = Router();
router.use(authenticate);

const jobSchema = z.object({
  title: z.string().min(2).max(150),
  code: z.string().min(2).max(30).optional(),
  departmentId: z.string().uuid().optional().nullable(),
  branchId: z.string().uuid().optional().nullable(),
  hiringManagerId: z.string().uuid().optional().nullable(),
  description: z.string().min(10),
  requirements: z.string().min(5),
  experienceMin: z.number().int().min(0).default(0),
  experienceMax: z.number().int().min(0).default(5),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN']).default('FULL_TIME'),
  salaryMin: z.number().min(0).optional().nullable(),
  salaryMax: z.number().min(0).optional().nullable(),
  openingsCount: z.number().int().min(1).default(1),
  status: z.enum(['DRAFT', 'OPEN', 'ON_HOLD', 'CLOSED']).default('OPEN'),
  closingDate: z.string().optional().nullable(),
});

const candidateSchema = z.object({
  jobOpeningId: z.string().uuid(),
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  skills: z.array(z.string()).optional().default([]),
  experienceYears: z.number().min(0).default(0),
  currentCompany: z.string().optional().nullable(),
  expectedSalary: z.number().min(0).optional().nullable(),
  source: z.string().default('CAREER_SITE'),
  notes: z.string().optional().nullable(),
});

const stageUpdateSchema = z.object({
  stage: z.enum([
    'APPLIED',
    'SCREENING',
    'SHORTLISTED',
    'INTERVIEW',
    'TECHNICAL_ROUND',
    'HR_ROUND',
    'SELECTED',
    'OFFER_SENT',
    'OFFER_ACCEPTED',
    'REJECTED',
  ]),
  notes: z.string().optional(),
  rating: z.number().int().min(1).max(5).optional(),
});

const interviewSchema = z.object({
  candidateId: z.string().uuid(),
  jobOpeningId: z.string().uuid(),
  interviewerId: z.string().uuid().optional().nullable(),
  roundName: z.string().min(2),
  scheduledAt: z.string(),
  durationMinutes: z.number().int().min(15).max(240).default(45),
  meetingLink: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
});

const interviewFeedbackSchema = z.object({
  status: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW']).default('COMPLETED'),
  feedback: z.string().optional(),
  rating: z.number().int().min(1).max(5).optional(),
  recommendation: z.enum(['STRONG_HIRE', 'HIRE', 'HOLD', 'NO_HIRE']).optional(),
});

router.get(
  '/jobs',
  authorizePermissions(PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE),
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const jobs = await prisma.jobOpening.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        department: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true, city: true } },
        hiringManager: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { candidates: true } },
      },
    });
    return sendSuccess(res, jobs);
  })
);

router.post(
  '/jobs',
  authorizePermissions(PERMISSIONS.RECRUITMENT_MANAGE),
  validateBody(jobSchema),
  asyncHandler(async (req, res) => {
    let code = req.body.code;
    if (!code) {
      const existingJobs = await prisma.jobOpening.findMany({
        where: { code: { startsWith: 'JOB-' } },
        select: { code: true },
      });
      let maxNum = 0;
      for (const row of existingJobs) {
        const num = parseInt(row.code.slice(4), 10);
        if (Number.isFinite(num) && num > maxNum) maxNum = num;
      }
      code = `JOB-${String(maxNum + 1).padStart(4, '0')}`;
    }
    const job = await prisma.jobOpening.create({
      data: {
        ...req.body,
        code,
        closingDate: req.body.closingDate ? new Date(req.body.closingDate) : null,
      },
    });
    return sendSuccess(res, job, 'Job opening created', 201);
  })
);

router.put(
  '/jobs/:id',
  authorizePermissions(PERMISSIONS.RECRUITMENT_MANAGE),
  validateBody(jobSchema.partial()),
  asyncHandler(async (req, res) => {
    const job = await prisma.jobOpening.update({
      where: { id: String(req.params.id) },
      data: {
        ...req.body,
        ...(req.body.closingDate ? { closingDate: new Date(req.body.closingDate) } : {}),
      },
    });
    return sendSuccess(res, job, 'Job opening updated');
  })
);

router.get(
  '/candidates',
  authorizePermissions(PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE),
  asyncHandler(async (req, res) => {
    const { page, limit, skip, search } = parsePagination(req);
    const jobOpeningId = typeof req.query.jobOpeningId === 'string' ? req.query.jobOpeningId : undefined;
    const stage = typeof req.query.stage === 'string' ? req.query.stage : undefined;

    const where: Record<string, unknown> = {};
    if (jobOpeningId) where.jobOpeningId = jobOpeningId;
    if (stage) where.stage = stage;
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [candidates, total] = await Promise.all([
      prisma.candidate.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          jobOpening: { select: { id: true, title: true, code: true } },
          interviews: {
            orderBy: { scheduledAt: 'desc' },
            include: { interviewer: { select: { firstName: true, lastName: true } } },
          },
        },
      }),
      prisma.candidate.count({ where }),
    ]);

    return sendSuccess(res, candidates, 'Candidates retrieved', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  })
);

router.post(
  '/candidates',
  authorizePermissions(PERMISSIONS.RECRUITMENT_MANAGE),
  validateBody(candidateSchema),
  asyncHandler(async (req, res) => {
    const candidate = await prisma.candidate.create({
      data: req.body,
      include: { jobOpening: { select: { title: true } } },
    });
    return sendSuccess(res, candidate, 'Candidate added to pipeline', 201);
  })
);

router.patch(
  '/candidates/:id/stage',
  authorizePermissions(PERMISSIONS.RECRUITMENT_MANAGE),
  validateBody(stageUpdateSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.candidate.findUnique({ where: { id: String(req.params.id) } });
    if (!existing) throw ApiError.notFound('Candidate not found');

    const updated = await prisma.candidate.update({
      where: { id: existing.id },
      data: {
        stage: req.body.stage,
        ...(req.body.notes !== undefined ? { notes: req.body.notes } : {}),
        ...(req.body.rating !== undefined ? { rating: req.body.rating } : {}),
      },
    });
    return sendSuccess(res, updated, `Candidate moved to ${req.body.stage}`);
  })
);

router.get(
  '/interviews',
  authorizePermissions(PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE),
  asyncHandler(async (_req, res) => {
    const interviews = await prisma.interview.findMany({
      orderBy: { scheduledAt: 'asc' },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
        jobOpening: { select: { id: true, title: true } },
        interviewer: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    return sendSuccess(res, interviews);
  })
);

router.post(
  '/interviews',
  authorizePermissions(PERMISSIONS.RECRUITMENT_MANAGE),
  validateBody(interviewSchema),
  asyncHandler(async (req, res) => {
    const interview = await prisma.interview.create({
      data: {
        ...req.body,
        scheduledAt: new Date(req.body.scheduledAt),
      },
      include: {
        candidate: { select: { firstName: true, lastName: true } },
        interviewer: { select: { userId: true } },
      },
    });

    if (interview.interviewer?.userId) {
      await notifyUser({
        userId: interview.interviewer.userId,
        type: 'INTERVIEW_SCHEDULED',
        title: 'Interview Scheduled',
        message: `${interview.roundName} with ${interview.candidate.firstName} ${interview.candidate.lastName} on ${interview.scheduledAt.toLocaleString()}`,
        link: '/recruitment',
      });
    }

    return sendSuccess(res, interview, 'Interview scheduled', 201);
  })
);

router.patch(
  '/interviews/:id/feedback',
  authorizePermissions(PERMISSIONS.RECRUITMENT_MANAGE, PERMISSIONS.RECRUITMENT_READ),
  validateBody(interviewFeedbackSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.interview.findUnique({ where: { id: String(req.params.id) } });
    if (!existing) throw ApiError.notFound('Interview not found');

    const canManage =
      req.user!.role === 'SUPER_ADMIN' || req.user!.permissions.includes(PERMISSIONS.RECRUITMENT_MANAGE);
    const isInterviewer = Boolean(req.user!.employeeId && existing.interviewerId === req.user!.employeeId);
    if (!canManage && !isInterviewer) {
      throw ApiError.forbidden('Only HR or the assigned interviewer can submit interview feedback');
    }

    const updated = await prisma.interview.update({
      where: { id: existing.id },
      data: req.body,
    });
    return sendSuccess(res, updated, 'Interview feedback saved');
  })
);

export default router;
