import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../middleware/auth';

const router = Router();

router.get('/customer', authMiddleware, requireRole('customer'), async (req, res) => {
  try {
    const userId = req.user!.userId;

    const [
      assessments,
      appointments,
      prescriptions,
      reports,
      activeChat,
    ] = await Promise.all([
      prisma.assessment.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.appointment.findMany({
        where: { userId },
        orderBy: { slotDate: 'desc' },
        take: 5,
        include: {
          doctor: { select: { id: true, fullName: true, specialty: true, avatarUrl: true } },
          hospital: { select: { id: true, name: true, city: true, state: true } },
        },
      }),
      prisma.prescription.findMany({
        where: { uploadedBy: userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          appointment: {
            select: { id: true, doctor: { select: { fullName: true } }, slotDate: true },
          },
        },
      }),
      prisma.medicalReport.findMany({
        where: { uploadedBy: userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          appointment: {
            select: { id: true, doctor: { select: { fullName: true } }, slotDate: true },
          },
        },
      }),
      prisma.advisorChat.findFirst({
        where: { userId, status: { in: ['waiting', 'active'] } },
        include: {
          messages: { orderBy: { timestamp: 'desc' }, take: 1 },
          advisor: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      }),
    ]);

    const upcomingAppointments = appointments.filter(
      a => ['pending', 'confirmed'].includes(a.status) && new Date(a.slotDate) >= new Date()
    );
    const pastAppointments = appointments.filter(
      a => ['completed', 'no-show', 'cancelled'].includes(a.status) || new Date(a.slotDate) < new Date()
    );

    res.json({
      success: true,
      data: {
        recentAssessments: assessments,
        upcomingAppointments,
        pastAppointments: pastAppointments.slice(0, 5),
        recentPrescriptions: prescriptions,
        recentReports: reports,
        activeChat,
        stats: {
          totalAssessments: await prisma.assessment.count({ where: { userId } }),
          totalAppointments: await prisma.appointment.count({ where: { userId } }),
          upcomingCount: upcomingAppointments.length,
        },
      },
    });
  } catch (error) {
    console.error('Customer dashboard error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch dashboard' });
  }
});

router.get('/hospital', authMiddleware, requireRole('hospital_staff'), async (req, res) => {
  try {
    const hospitalId = req.user!.user?.hospitalId;
    if (!hospitalId) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }

    const [
      totalDoctors,
      totalAppointments,
      todayAppointments,
      pendingAppointments,
      recentAppointments,
    ] = await Promise.all([
      prisma.doctor.count({ where: { hospitalId, isActive: true } }),
      prisma.appointment.count({ where: { hospitalId } }),
      prisma.appointment.count({
        where: {
          hospitalId,
          slotDate: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      }),
      prisma.appointment.count({ where: { hospitalId, status: 'pending' } }),
      prisma.appointment.findMany({
        where: { hospitalId },
        orderBy: { slotDate: 'desc' },
        take: 10,
        include: {
          user: { select: { id: true, fullName: true, email: true, phone: true } },
          doctor: { select: { id: true, fullName: true, specialty: true } },
        },
      }),
    ]);

    const appointmentsByStatus = await prisma.appointment.groupBy({
      by: ['status'],
      where: { hospitalId },
      _count: true,
    });

    const doctorWorkload = await prisma.doctor.findMany({
      where: { hospitalId, isActive: true },
      select: {
        id: true,
        fullName: true,
        specialty: true,
        _count: { select: { appointments: { where: { status: { in: ['pending', 'confirmed'] } } } } },
      },
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalDoctors,
          totalAppointments,
          todayAppointments,
          pendingAppointments,
        },
        appointmentsByStatus: appointmentsByStatus.reduce((acc, item) => {
          acc[item.status] = item._count;
          return acc;
        }, {} as Record<string, number>),
        doctorWorkload,
        recentAppointments,
      },
    });
  } catch (error) {
    console.error('Hospital dashboard error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch dashboard' });
  }
});

export default router;