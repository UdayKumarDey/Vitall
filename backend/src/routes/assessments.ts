import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { symptomInputSchema } from '../utils/schemas';
import { analyzeSymptoms } from '../services/ai';
import { createAuditLog } from '../services/audit';
import { Prisma } from '@prisma/client';

const router = Router();

router.post('/', authMiddleware, requireRole('customer', 'vitalbytes_staff'), validate(symptomInputSchema), async (req, res) => {
  try {
    const userId = req.user!.userId;
    const input = req.body;

    const aiOutput = await analyzeSymptoms(input);

    const urgencyMap: Record<string, 'low' | 'medium' | 'see_a_doctor_soon' | 'seek_immediate_care'> = {
      'low': 'low',
      'medium': 'medium',
      'see-a-doctor-soon': 'see_a_doctor_soon',
      'seek-immediate-care': 'seek_immediate_care',
    };

    const assessment = await prisma.assessment.create({
      data: {
        userId,
        symptomsInput: input as Prisma.InputJsonValue,
        aiOutput: aiOutput as unknown as Prisma.InputJsonValue,
        urgency: urgencyMap[aiOutput.urgency] || 'medium',
      },
    });

    await createAuditLog({
      actorId: userId,
      action: 'assessment_created',
      entityType: 'assessment',
      entityId: assessment.id,
      metadata: { urgency: aiOutput.urgency },
    });

    res.status(201).json({
      success: true,
      data: {
        assessment: {
          id: assessment.id,
          symptomsInput: assessment.symptomsInput,
          aiOutput: assessment.aiOutput,
          urgency: assessment.urgency,
          createdAt: assessment.createdAt,
        },
        disclaimer: 'This is not a medical diagnosis. Consult a licensed doctor for confirmation.',
      },
    });
  } catch (error) {
    console.error('Assessment error:', error);
    res.status(500).json({ success: false, error: 'Failed to create assessment' });
  }
});

router.get('/my', authMiddleware, requireRole('customer'), async (req, res) => {
  try {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;

    const [items, total] = await Promise.all([
      prisma.assessment.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.assessment.count({ where: { userId } }),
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
    console.error('Get assessments error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch assessments' });
  }
});

router.get('/:userId', authMiddleware, requireRole('vitalbytes_staff'), async (req, res) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;

    const [items, total] = await Promise.all([
      prisma.assessment.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.assessment.count({ where: { userId } }),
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
    console.error('Get user assessments error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch assessments' });
  }
});

export default router;