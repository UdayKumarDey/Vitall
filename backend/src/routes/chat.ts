import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { chatMessageSchema } from '../utils/schemas';

const router = Router();

router.post('/', authMiddleware, requireRole('customer'), async (req, res) => {
  try {
    const userId = req.user!.userId;

    const existingChat = await prisma.advisorChat.findFirst({
      where: { userId, status: { in: ['waiting', 'active'] } },
    });

    if (existingChat) {
      return res.json({ success: true, data: { chat: existingChat } });
    }

    const chat = await prisma.advisorChat.create({
      data: { userId, status: 'waiting' },
    });

    res.status(201).json({ success: true, data: { chat } });
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({ success: false, error: 'Failed to create chat' });
  }
});

router.get('/my', authMiddleware, requireRole('customer'), async (req, res) => {
  try {
    const userId = req.user!.userId;

    const chats = await prisma.advisorChat.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' },
          take: 50,
        },
        advisor: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    res.json({ success: true, data: { chats } });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch chats' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const chat = await prisma.advisorChat.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' },
          include: { sender: { select: { id: true, fullName: true, role: true, avatarUrl: true } } },
        },
        user: { select: { id: true, fullName: true, email: true } },
        advisor: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    if (!chat) {
      return res.status(404).json({ success: false, error: 'Chat not found' });
    }

    const isParticipant = chat.userId === userId || chat.advisorId === userId;
    const isStaff = userRole === 'vitalbytes_staff';

    if (!isParticipant && !isStaff) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    res.json({ success: true, data: { chat } });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch chat' });
  }
});

router.post('/:id/messages', authMiddleware, validate(chatMessageSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const chat = await prisma.advisorChat.findUnique({ where: { id } });
    if (!chat) {
      return res.status(404).json({ success: false, error: 'Chat not found' });
    }

    const isParticipant = chat.userId === userId || chat.advisorId === userId;
    const isStaff = userRole === 'vitalbytes_staff';

    if (!isParticipant && !isStaff) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    if (chat.status === 'closed') {
      return res.status(400).json({ success: false, error: 'Chat is closed' });
    }

    const message = await prisma.chatMessage.create({
      data: { chatId: id, senderId: userId, senderRole: userRole, content },
      include: { sender: { select: { id: true, fullName: true, role: true, avatarUrl: true } } },
    });

    await prisma.advisorChat.update({
      where: { id },
      data: { status: 'active', updatedAt: new Date() },
    });

    res.status(201).json({ success: true, data: { message } });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
});

router.patch('/:id/assign', authMiddleware, requireRole('vitalbytes_staff'), async (req, res) => {
  try {
    const { id } = req.params;
    const advisorId = req.user!.userId;

    const chat = await prisma.advisorChat.findUnique({ where: { id } });
    if (!chat) {
      return res.status(404).json({ success: false, error: 'Chat not found' });
    }

    if (chat.advisorId) {
      return res.status(400).json({ success: false, error: 'Chat already assigned' });
    }

    const updated = await prisma.advisorChat.update({
      where: { id },
      data: { advisorId, status: 'active' },
      include: { advisor: { select: { id: true, fullName: true } } },
    });

    res.json({ success: true, data: { chat: updated } });
  } catch (error) {
    console.error('Assign advisor error:', error);
    res.status(500).json({ success: false, error: 'Failed to assign advisor' });
  }
});

router.patch('/:id/close', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const chat = await prisma.advisorChat.findUnique({ where: { id } });
    if (!chat) {
      return res.status(404).json({ success: false, error: 'Chat not found' });
    }

    const isParticipant = chat.userId === userId || chat.advisorId === userId;
    const isStaff = userRole === 'vitalbytes_staff';

    if (!isParticipant && !isStaff) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    const updated = await prisma.advisorChat.update({
      where: { id },
      data: { status: 'closed' },
    });

    res.json({ success: true, data: { chat: updated } });
  } catch (error) {
    console.error('Close chat error:', error);
    res.status(500).json({ success: false, error: 'Failed to close chat' });
  }
});

router.get('/advisor/queue', authMiddleware, requireRole('vitalbytes_staff'), async (req, res) => {
  try {
    const waitingChats = await prisma.advisorChat.findMany({
      where: { status: 'waiting' },
      orderBy: { createdAt: 'asc' },
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        messages: { orderBy: { timestamp: 'desc' }, take: 1 },
      },
    });

    const myActiveChats = await prisma.advisorChat.findMany({
      where: { advisorId: req.user!.userId, status: 'active' },
      include: {
        user: { select: { id: true, fullName: true } },
        messages: { orderBy: { timestamp: 'desc' }, take: 1 },
      },
    });

    res.json({ success: true, data: { waitingChats, myActiveChats } });
  } catch (error) {
    console.error('Get advisor queue error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch queue' });
  }
});

export default router;