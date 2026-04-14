const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const items = await prisma.watchlistItem.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' },
    });
    res.json(items.map((item) => item.coinId));
  } catch (error) {
    console.error('List watchlist error:', error);
    res.status(500).json({ error: 'Failed to load watchlist' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { coinId } = req.body;
    if (!coinId || typeof coinId !== 'string') {
      return res.status(400).json({ error: 'coinId is required' });
    }

    // upsert keeps a double click from failing on the unique constraint.
    await prisma.watchlistItem.upsert({
      where: { userId_coinId: { userId: req.user.id, coinId } },
      update: {},
      create: { userId: req.user.id, coinId },
    });
    res.status(201).json({ coinId });
  } catch (error) {
    console.error('Add watchlist error:', error);
    res.status(500).json({ error: 'Failed to update watchlist' });
  }
});

router.delete('/:coinId', async (req, res) => {
  try {
    await prisma.watchlistItem.deleteMany({
      where: { userId: req.user.id, coinId: req.params.coinId },
    });
    res.json({ coinId: req.params.coinId });
  } catch (error) {
    console.error('Remove watchlist error:', error);
    res.status(500).json({ error: 'Failed to update watchlist' });
  }
});

module.exports = router;
