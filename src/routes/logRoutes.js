const { Router } = require('express');
const { PrismaClient } = require('@prisma/client');
const { requireAuth } = require('../middleware/auth');

const prisma = new PrismaClient();
const router = Router();

// GET /api/logs - get logs for authenticated user
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.userId;
    const logs = await prisma.log.findMany({
      where: { userId },
      include: {
        whisky: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(logs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

// POST /api/logs - create a log for the authenticated user
router.post('/', requireAuth, async (req, res) => {
  const userId = req.userId;
  const { whiskyId, rating, memo, imageUrl, location } = req.body || {};
  if (!whiskyId || typeof rating !== 'number') {
    return res.status(400).json({ error: 'whiskyId and numeric rating are required' });
  }
  try {
    const log = await prisma.log.create({
      data: {
        whiskyId: Number(whiskyId),
        rating: Number(rating),
        memo: memo || null,
        imageUrl: imageUrl || null,
        location: location || null,
        userId,
      },
    });
    res.status(201).json(log);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create log' });
  }
});

// PUT /api/logs/:id - update a log
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.userId;
    const logId = parseInt(req.params.id);
    const { rating, memo, location } = req.body;

    // 로그가 해당 사용자의 것인지 확인
    const existingLog = await prisma.log.findFirst({
      where: { id: logId, userId }
    });

    if (!existingLog) {
      return res.status(404).json({ error: 'Log not found' });
    }

    const updatedLog = await prisma.log.update({
      where: { id: logId },
      data: {
        rating: rating !== undefined ? Number(rating) : existingLog.rating,
        memo: memo !== undefined ? memo : existingLog.memo,
        location: location !== undefined ? location : existingLog.location,
      },
      include: {
        whisky: true
      }
    });

    res.json(updatedLog);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update log' });
  }
});

// DELETE /api/logs/:id - delete a log
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.userId;
    const logId = parseInt(req.params.id);

    // 로그가 해당 사용자의 것인지 확인
    const existingLog = await prisma.log.findFirst({
      where: { id: logId, userId }
    });

    if (!existingLog) {
      return res.status(404).json({ error: 'Log not found' });
    }

    await prisma.log.delete({
      where: { id: logId }
    });

    res.json({ message: 'Log deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete log' });
  }
});

module.exports = router;