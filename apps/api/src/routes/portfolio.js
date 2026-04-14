const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

const CURRENCIES = ['usd', 'inr', 'eur'];

// Returns the cleaned holding fields, or a string describing what's wrong.
function parseHolding(body) {
  const { coinId, name, symbol, image, quantity, buyPrice, buyCurrency } = body;
  const qty = Number(quantity);
  const price = Number(buyPrice);

  if (!coinId || typeof coinId !== 'string') return 'coinId is required';
  if (!name || typeof name !== 'string') return 'name is required';
  if (!Number.isFinite(qty) || qty <= 0) return 'quantity must be a positive number';
  if (!Number.isFinite(price) || price < 0) return 'buyPrice must be zero or more';
  if (!CURRENCIES.includes(buyCurrency)) return `buyCurrency must be one of ${CURRENCIES.join(', ')}`;

  return {
    coinId,
    name,
    symbol: typeof symbol === 'string' ? symbol : '',
    image: typeof image === 'string' ? image : null,
    quantity: qty,
    buyPrice: price,
    buyCurrency,
  };
}

router.get('/holdings', async (req, res) => {
  try {
    const holdings = await prisma.holding.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' },
    });
    res.json(holdings);
  } catch (error) {
    console.error('List holdings error:', error);
    res.status(500).json({ error: 'Failed to load holdings' });
  }
});

router.post('/holdings', async (req, res) => {
  try {
    const data = parseHolding(req.body);
    if (typeof data === 'string') return res.status(400).json({ error: data });

    const holding = await prisma.holding.create({
      data: { ...data, userId: req.user.id },
    });
    res.status(201).json(holding);
  } catch (error) {
    console.error('Create holding error:', error);
    res.status(500).json({ error: 'Failed to add holding' });
  }
});

router.put('/holdings/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = parseHolding(req.body);
    if (typeof data === 'string') return res.status(400).json({ error: data });

    // updateMany so the userId filter applies: users can only edit their own rows.
    const { count } = await prisma.holding.updateMany({
      where: { id, userId: req.user.id },
      data,
    });
    if (count === 0) return res.status(404).json({ error: 'Holding not found' });

    res.json(await prisma.holding.findUnique({ where: { id } }));
  } catch (error) {
    console.error('Update holding error:', error);
    res.status(500).json({ error: 'Failed to update holding' });
  }
});

router.delete('/holdings/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { count } = await prisma.holding.deleteMany({
      where: { id, userId: req.user.id },
    });
    if (count === 0) return res.status(404).json({ error: 'Holding not found' });

    res.json({ message: 'Holding deleted' });
  } catch (error) {
    console.error('Delete holding error:', error);
    res.status(500).json({ error: 'Failed to delete holding' });
  }
});

router.get('/nfts', async (req, res) => {
  try {
    const nfts = await prisma.nftHolding.findMany({
      where: { userId: req.user.id },
      orderBy: { boughtAt: 'desc' },
    });
    res.json(nfts);
  } catch (error) {
    console.error('List NFT holdings error:', error);
    res.status(500).json({ error: 'Failed to load NFTs' });
  }
});

router.delete('/nfts/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { count } = await prisma.nftHolding.deleteMany({
      where: { id, userId: req.user.id },
    });
    if (count === 0) return res.status(404).json({ error: 'NFT not found' });

    res.json({ message: 'NFT removed' });
  } catch (error) {
    console.error('Delete NFT holding error:', error);
    res.status(500).json({ error: 'Failed to remove NFT' });
  }
});

module.exports = router;
