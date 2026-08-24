import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../middleware/auth';
import { createAuditLog } from '../services/audit';

const router = Router();

router.get('/my-hospital', authMiddleware, requireRole('hospital_staff'), async (req, res) => {
  try {
    const hospitalId = req.user!.user?.hospitalId;
    if (!hospitalId) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }

    const hospital = await prisma.hospital.findUnique({
      where: { id: hospitalId },
      include: {
        doctors: {
          where: { isActive: true },
          select: {
            id: true,
            fullName: true,
            specialty: true,
            qualification: true,
            experienceYears: true,
            consultationFee: true,
            availableSlots: true,
            bio: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: { appointments: true, doctors: true },
        },
      },
    });

    if (!hospital) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }

    res.json({ success: true, data: { hospital } });
  } catch (error) {
    console.error('Get hospital error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch hospital' });
  }
});

router.get('/appointments', authMiddleware, requireRole('hospital_staff'), async (req, res) => {
  try {
    const hospitalId = req.user!.user?.hospitalId;
    if (!hospitalId) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;
    const status = req.query.status as string;
    const doctorId = req.query.doctorId as string;
    const date = req.query.date as string;

    const where: Record<string, unknown> = { hospitalId };
    if (status) where.status = status;
    if (doctorId) where.doctorId = doctorId;
    if (date) {
      const start = new Date(date);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      where.slotDate = { gte: start, lt: end };
    }

    const [items, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          user: { select: { id: true, fullName: true, email: true, phone: true } },
          doctor: { select: { id: true, fullName: true, specialty: true } },
        },
        orderBy: { slotDate: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.appointment.count({ where }),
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
    console.error('Get hospital appointments error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch appointments' });
  }
});

router.post('/doctors', authMiddleware, requireRole('hospital_staff'), async (req, res) => {
  try {
    const hospitalId = req.user!.user?.hospitalId;
    if (!hospitalId) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }

    const {
      fullName,
      specialty,
      qualification,
      experienceYears,
      consultationFee,
      availableSlots,
      bio,
      avatarUrl,
    } = req.body;

    const doctor = await prisma.doctor.create({
      data: {
        hospitalId,
        fullName,
        specialty,
        qualification,
        experienceYears,
        consultationFee,
        availableSlots,
        bio,
        avatarUrl,
      },
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: 'doctor_created',
      entityType: 'doctor',
      entityId: doctor.id,
      metadata: { hospitalId, fullName, specialty },
    });

    res.status(201).json({ success: true, data: { doctor } });
  } catch (error) {
    console.error('Create doctor error:', error);
    res.status(500).json({ success: false, error: 'Failed to create doctor' });
  }
});

router.patch('/doctors/:id', authMiddleware, requireRole('hospital_staff'), async (req, res) => {
  try {
    const hospitalId = req.user!.user?.hospitalId;
    if (!hospitalId) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }
    const { id } = req.params;

    const doctor = await prisma.doctor.findFirst({
      where: { id, hospitalId },
    });

    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor not found' });
    }

    const updated = await prisma.doctor.update({
      where: { id },
      data: req.body,
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: 'doctor_updated',
      entityType: 'doctor',
      entityId: id,
      metadata: req.body,
    });

    res.json({ success: true, data: { doctor: updated } });
  } catch (error) {
    console.error('Update doctor error:', error);
    res.status(500).json({ success: false, error: 'Failed to update doctor' });
  }
});

router.delete('/doctors/:id', authMiddleware, requireRole('hospital_staff'), async (req, res) => {
  try {
    const hospitalId = req.user!.user?.hospitalId;
    if (!hospitalId) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }
    const { id } = req.params;

    const doctor = await prisma.doctor.findFirst({
      where: { id, hospitalId },
    });

    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor not found' });
    }

    await prisma.doctor.update({
      where: { id },
      data: { isActive: false },
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: 'doctor_deactivated',
      entityType: 'doctor',
      entityId: id,
    });

    res.json({ success: true, message: 'Doctor deactivated' });
  } catch (error) {
    console.error('Delete doctor error:', error);
    res.status(500).json({ success: false, error: 'Failed to deactivate doctor' });
  }
});

export default router;