import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { prisma } from '../../database/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { authenticate, authorizePermissions } from '../../middleware/auth.middleware';
import { uploadMiddleware } from '../../middleware/upload.middleware';
import { PERMISSIONS } from '../../config/permissions';
import { ApiError } from '../../utils/apiError';
import { createAuditLog } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const user = req.user!;
  const canReadAll = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.DOCUMENTS_READ_ALL);
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const employeeIdParam = typeof req.query.employeeId === 'string' ? req.query.employeeId : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const where: Record<string, unknown> = { deletedAt: null };
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { fileName: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (!canReadAll) {
    where.AND = [
      {
        OR: [
          { employeeId: user.employeeId || undefined },
          { category: 'COMPANY_POLICY', isConfidential: false },
        ],
      },
    ];
  } else if (employeeIdParam) {
    where.employeeId = employeeIdParam;
  }

  const documents = await prisma.document.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      employee: {
        select: { id: true, employeeId: true, firstName: true, lastName: true },
      },
    },
  });

  return sendSuccess(res, documents);
}));

router.post(
  '/',
  uploadMiddleware.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw ApiError.badRequest('File upload is required');

    const user = req.user!;
    const canManage = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.DOCUMENTS_MANAGE);
    const targetEmployeeId = req.body.employeeId || user.employeeId || null;

    if (!canManage && targetEmployeeId !== user.employeeId) {
      fs.unlinkSync(req.file.path);
      throw ApiError.forbidden('You can only upload documents to your own profile');
    }

    const doc = await prisma.document.create({
      data: {
        employeeId: req.body.category === 'COMPANY_POLICY' && canManage && !req.body.employeeId ? null : targetEmployeeId,
        title: req.body.title || req.file.originalname,
        category: req.body.category || 'OTHER',
        fileName: req.file.originalname,
        storedPath: req.file.filename,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : null,
        isConfidential: req.body.isConfidential === 'false' ? false : true,
        uploadedById: user.id,
      },
    });

    await createAuditLog({
      action: 'DOCUMENT_UPLOADED',
      module: 'DOCUMENTS',
      recordId: doc.id,
      req,
      newValues: { title: doc.title, category: doc.category, fileName: doc.fileName },
    });

    return sendSuccess(res, doc, 'Document uploaded securely', 201);
  })
);

router.get('/:id/download', asyncHandler(async (req, res) => {
  const doc = await prisma.document.findUnique({ where: { id: String(req.params.id) } });
  if (!doc || doc.deletedAt) throw ApiError.notFound('Document not found');

  const user = req.user!;
  const canReadAll = user.role === 'SUPER_ADMIN' || user.permissions.includes(PERMISSIONS.DOCUMENTS_READ_ALL);
  const isOwner = doc.employeeId && doc.employeeId === user.employeeId;
  const isPublicPolicy = doc.category === 'COMPANY_POLICY' && !doc.isConfidential;

  if (!canReadAll && !isOwner && !isPublicPolicy) {
    throw ApiError.forbidden('Access denied to this document');
  }

  const filePath = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads', path.basename(doc.storedPath));
  if (!fs.existsSync(filePath)) {
    throw ApiError.notFound('Document binary missing from storage');
  }

  await createAuditLog({
    action: 'DOCUMENT_ACCESSED',
    module: 'DOCUMENTS',
    recordId: doc.id,
    req,
  });

  const inline = req.query.inline === 'true';
  res.setHeader('Content-Type', doc.mimeType);
  res.setHeader(
    'Content-Disposition',
    `${inline ? 'inline' : 'attachment'}; filename="${encodeURIComponent(doc.fileName)}"`
  );
  fs.createReadStream(filePath).pipe(res);
}));

router.patch(
  '/:id/verify',
  authorizePermissions(PERMISSIONS.DOCUMENTS_MANAGE),
  asyncHandler(async (req, res) => {
    const doc = await prisma.document.findUnique({ where: { id: String(req.params.id) } });
    if (!doc || doc.deletedAt) throw ApiError.notFound('Document not found');

    const updated = await prisma.document.update({
      where: { id: doc.id },
      data: {
        isVerified: true,
        verifiedById: req.user!.id,
        verifiedAt: new Date(),
      },
    });
    return sendSuccess(res, updated, 'Document verified');
  })
);

router.delete('/:id', asyncHandler(async (req, res) => {
  const doc = await prisma.document.findUnique({ where: { id: String(req.params.id) } });
  if (!doc || doc.deletedAt) throw ApiError.notFound('Document not found');

  const canManage = req.user!.role === 'SUPER_ADMIN' || req.user!.permissions.includes(PERMISSIONS.DOCUMENTS_MANAGE);
  if (!canManage && doc.employeeId !== req.user!.employeeId) {
    throw ApiError.forbidden();
  }

  await prisma.document.update({ where: { id: doc.id }, data: { deletedAt: new Date() } });
  return sendSuccess(res, null, 'Document removed');
}));

export default router;
