const { Router } = require('express');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = Router();

// GET /api/whiskies - list all whiskies
router.get('/', async (_req, res) => {
  try {
    const whiskies = await prisma.whisky.findMany({
      orderBy: { id: 'asc' },
    });
    res.json(whiskies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch whiskies' });
  }
});

// GET /api/whiskies/search?q=keyword - search by nameKo or nameEn
router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.json([]);
  }
  try {
    const whiskies = await prisma.whisky.findMany({
      where: {
        OR: [
          { nameKo: { contains: q, mode: 'insensitive' } },
          { nameEn: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { id: 'asc' },
    });
    res.json(whiskies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to search whiskies' });
  }
});

// POST /api/whiskies - create new whisky
router.post('/', async (req, res) => {
  try {
    const { nameKo, nameEn, category, distillery } = req.body;
    if (!nameKo || !nameEn) {
      return res.status(400).json({ error: 'nameKo and nameEn are required' });
    }
    
    const whisky = await prisma.whisky.create({
      data: {
        nameKo,
        nameEn,
        category: category || '기타',
        distillery: distillery || '미지정 증류소'
      }
    });
    
    res.status(201).json(whisky);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create whisky' });
  }
});

// GET /api/whiskies/:id - get whisky detail
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const whisky = await prisma.whisky.findUnique({ where: { id } });
    if (!whisky) return res.status(404).json({ error: 'Not found' });
    res.json(whisky);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch whisky' });
  }
});

module.exports = router;


