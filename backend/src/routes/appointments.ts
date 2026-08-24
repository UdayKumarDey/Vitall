import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { appointmentCreateSchema, appointmentUpdateSchema } from '../utils/schemas';
import { createAuditLog } from '../services/audit';

const router = Router();

router.post('/', authMiddleware, requireRole('customer'), validate(appointmentCreateSchema), async (req, res) => {
  try {
    const userId = req.user!.userId;
    const { doctorId, slotDate, startTime, endTime, notes } = req.body;

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      include: { hospital: true },
    });

    if (!doctor || !doctor.isActive) {
      return res.status(404).json({ success: false, error: 'Doctor not available' });
    }

    if (doctor.hospital.verificationStatus !== 'approved') {
      return res.status(400).json({ success: false, error: 'Hospital not approved' });
    }

    const slotDateTime = new Date(slotDate);
    const dayOfWeek = slotDateTime.getDay();

    const slots = doctor.availableSlots as Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      isAvailable: boolean;
    }>;

    const matchingSlot = slots.find(
      s => s.dayOfWeek === dayOfWeek && s.startTime === startTime && s.endTime === endTime && s.isAvailable
    );

    if (!matchingSlot) {
      return res.status(400).json({ success: false, error: 'Selected slot not available' });
    }

    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        doctorId,
        slotDate: slotDateTime,
        startTime,
        status: { in: ['pending', 'confirmed'] },
      },
    });

    if (existingAppointment) {
      return res.status(409).json({ success: false, error: 'Slot already booked' });
    }

    const appointment = await prisma.appointment.create({
      data: {
        userId,
        doctorId,
        hospitalId: doctor.hospitalId,
        slotDate: slotDateTime,
        startTime,
        endTime,
        status: 'pending',
        notes,
      },
      include: {
        doctor: {
          select: { id: true, fullName: true, specialty: true, consultationFee: true },
        },
        hospital: {
          select: { id: true, name: true, address: true, city: true, state: true },
        },
      },
    });

    await createAuditLog({
      actorId: userId,
      action: 'appointment_created',
      entityType: 'appointment',
      entityId: appointment.id,
      metadata: { doctorId, slotDate, startTime },
    });

    res.status(201).json({
      success: true,
      data: { appointment },
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to create appointment' });
  }
});

router.get('/my', authMiddleware, requireRole('customer'), async (req, res) => {
  try {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const status = req.query.status as string;

    const where: Record<string, unknown> = { userId };
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          doctor: {
            select: { id: true, fullName: true, specialty: true, avatarUrl: true, consultationFee: true },
          },
          hospital: {
            select: { id: true, name: true, address: true, city: true, state: true },
          },
          prescription: true,
          reports: true,
        },
        orderBy: { slotDate: 'desc' },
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
    console.error('Get appointments error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch appointments' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        doctor: {
          select: { id: true, userId: true, fullName: true, specialty: true, avatarUrl: true, consultationFee: true },
        },
        hospital: {
          select: { id: true, name: true, address: true, city: true, state: true, phone: true },
        },
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
        prescription: true,
        reports: true,
      },
    });

    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    const isOwner = appointment.userId === userId;
    const isDoctor = appointment.doctor.userId === userId;
    const isHospitalStaff = userRole === 'hospital_staff' && appointment.hospitalId === req.user!.user?.hospitalId;
    const isStaff = userRole === 'vitalbytes_staff';

    if (!isOwner && !isDoctor && !isHospitalStaff && !isStaff) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    res.json({ success: true, data: { appointment } });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch appointment' });
  }
});

router.patch('/:id', authMiddleware, validate(appointmentUpdateSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { doctor: { select: { userId: true } }, hospital: { select: { id: true } } },
    });

    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    const isOwner = appointment.userId === userId;
    const isDoctor = appointment.doctor.userId === userId;
    const isHospitalStaff = userRole === 'hospital_staff' && appointment.hospitalId === req.user!.user?.hospitalId;
    const isStaff = userRole === 'vitalbytes_staff';

    if (!isOwner && !isDoctor && !isHospitalStaff && !isStaff) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    if (isOwner && status && !['cancelled'].includes(status)) {
      return res.status(403).json({ success: false, error: 'Customers can only cancel appointments' });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status, notes },
      include: {
        doctor: { select: { id: true, fullName: true, specialty: true } },
        hospital: { select: { id: true, name: true } },
      },
    });

    await createAuditLog({
      actorId: userId,
      action: 'appointment_updated',
      entityType: 'appointment',
      entityId: id,
      metadata: { status, notes },
    });

    res.json({ success: true, data: { appointment: updated } });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to update appointment' });
  }
});

export default router;