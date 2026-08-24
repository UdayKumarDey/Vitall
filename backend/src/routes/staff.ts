import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { hospitalApprovalSchema } from '../utils/schemas';
import { createAuditLog } from '../services/audit';

const router = Router();

router.get('/hospitals/pending', authMiddleware, requireRole('vitalbytes_staff'), async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;

    const [items, total] = await Promise.all([
      prisma.hospital.findMany({
        where: { verificationStatus: 'pending' },
        include: {
          staff: {
            select: { id: true, fullName: true, email: true, phone: true },
          },
          _count: { select: { doctors: true } },
        },
        orderBy: { createdAt: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.hospital.count({ where: { verificationStatus: 'pending' } }),
    ]);

    res.json({
      success: true,
      data: {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error('Get pending hospitals error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch hospitals' });
  }
});

router.patch('/hospitals/:id/approve', authMiddleware, requireRole('vitalbytes_staff'), validate(hospitalApprovalSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body;

    const hospital = await prisma.hospital.findUnique({ where: { id } });
    if (!hospital) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected';

    await prisma.hospital.update({
      where: { id },
      data: { verificationStatus: newStatus },
    });

    await prisma.user.updateMany({
      where: { hospitalId: id, role: 'hospital_staff' },
      data: { isVerified: action === 'approve' },
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: `hospital_${action}`,
      entityType: 'hospital',
      entityId: id,
      metadata: { reason, previousStatus: hospital.verificationStatus },
    });

    res.json({ success: true, message: `Hospital ${action}d successfully` });
  } catch (error) {
    console.error('Approve hospital error:', error);
    res.status(500).json({ success: false, error: 'Failed to process hospital approval' });
  }
});

router.get('/analytics', authMiddleware, requireRole('vitalbytes_staff'), async (req, res) => {
  try {
    const [
      totalUsers,
      totalHospitals,
      totalDoctors,
      totalAppointments,
      totalAssessments,
      pendingHospitals,
      appointmentsByStatus,
      assessmentsByUrgency,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.hospital.count(),
      prisma.doctor.count({ where: { isActive: true } }),
      prisma.appointment.count(),
      prisma.assessment.count(),
      prisma.hospital.count({ where: { verificationStatus: 'pending' } }),
      prisma.appointment.groupBy({ by: ['status'], _count: true }),
      prisma.assessment.groupBy({ by: ['urgency'], _count: true }),
    ]);

    const recentAssessments = await prisma.assessment.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });

    const recentAppointments = await prisma.appointment.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, fullName: true } },
        doctor: { select: { id: true, fullName: true } },
        hospital: { select: { id: true, name: true } },
      },
    });

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalHospitals,
          totalDoctors,
          totalAppointments,
          totalAssessments,
          pendingHospitals,
        },
        appointmentsByStatus: appointmentsByStatus.reduce((acc, item) => {
          acc[item.status] = item._count;
          return acc;
        }, {} as Record<string, number>),
        assessmentsByUrgency: assessmentsByUrgency.reduce((acc, item) => {
          acc[item.urgency] = item._count;
          return acc;
        }, {} as Record<string, number>),
        recentAssessments,
        recentAppointments,
      },
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics' });
  }
});

router.get('/audit-logs', authMiddleware, requireRole('vitalbytes_staff'), async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 50;
    const actorId = req.query.actorId as string;
    const entityType = req.query.entityType as string;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    const where: Record<string, unknown> = {};
    if (actorId) where.actorId = actorId;
    if (entityType) where.entityType = entityType;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) (where.createdAt as Record<string, Date>).gte = startDate;
      if (endDate) (where.createdAt as Record<string, Date>).lte = endDate;
    }

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.auditLog.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch audit logs' });
  }
});

export default router;