import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validate, validateQuery } from '../middleware/validate';
import { doctorSearchSchema } from '../utils/schemas';

const router = Router();

router.get('/', validateQuery(doctorSearchSchema), async (req, res) => {
  try {
    const { specialty, city, state, minFee, maxFee, availableDate, page = 1, pageSize = 10 } = req.query;

    const where: Record<string, unknown> = {
      isActive: true,
      hospital: { verificationStatus: 'approved' },
    };

    if (specialty) where.specialty = { contains: specialty as string, mode: 'insensitive' };
    if (minFee || maxFee) {
      where.consultationFee = {};
      if (minFee) (where.consultationFee as Record<string, number>).gte = Number(minFee);
      if (maxFee) (where.consultationFee as Record<string, number>).lte = Number(maxFee);
    }

    const hospitalWhere: Record<string, unknown> = { verificationStatus: 'approved' };
    if (city) hospitalWhere.city = { contains: city as string, mode: 'insensitive' };
    if (state) hospitalWhere.state = { contains: state as string, mode: 'insensitive' };
    where.hospital = hospitalWhere;

    const [items, total] = await Promise.all([
      prisma.doctor.findMany({
        where,
        include: {
          hospital: {
            select: { id: true, name: true, city: true, state: true, address: true },
          },
        },
        orderBy: { consultationFee: 'asc' },
        skip: (Number(page) - 1) * Number(pageSize),
        take: Number(pageSize),
      }),
      prisma.doctor.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        items,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
        totalPages: Math.ceil(total / Number(pageSize)),
      },
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch doctors' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        hospital: {
          select: { id: true, name: true, city: true, state: true, address: true, phone: true, email: true },
        },
      },
    });

    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor not found' });
    }

    res.json({ success: true, data: { doctor } });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch doctor' });
  }
});

router.get('/specialties/list', async (req, res) => {
  try {
    const specialties = await prisma.doctor.findMany({
      where: { isActive: true },
      select: { specialty: true },
      distinct: ['specialty'],
    });

    res.json({
      success: true,
      data: { specialties: specialties.map(s => s.specialty).sort() },
    });
  } catch (error) {
    console.error('Get specialties error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch specialties' });
  }
});

export default router;