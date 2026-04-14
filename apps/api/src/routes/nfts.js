const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');
const opensea = require('../service/opensea');

router.use(authenticateToken);

const ETH_CURRENCIES = ['ETH', 'WETH'];

function clampLimit(value, fallback, max) {
  const limit = parseInt(value);
  return Number.isFinite(limit) && limit > 0 ? Math.min(limit, max) : fallback;
}

function sendError(res, error) {
  if (error instanceof opensea.OpenSeaError) {
    return res.status(error.status).json({ error: error.message, code: error.code });
  }
  console.error('NFT route error:', error);
  res.status(500).json({ error: 'Something went wrong' });
}

router.get('/collections', async (req, res) => {
  try {
    const { chain, order_by: orderBy = 'seven_day_volume', next } = req.query;
    const data = await opensea.getCollections({
      chain: chain || undefined,
      orderBy,
      limit: clampLimit(req.query.limit, 24, 100),
      next,
    });
    res.json(data);
  } catch (error) {
    sendError(res, error);
  }
});

router.get('/collections/:slug', async (req, res) => {
  try {
    res.json(await opensea.getCollection(req.params.slug));
  } catch (error) {
    sendError(res, error);
  }
});

router.get('/collections/:slug/stats', async (req, res) => {
  try {
    res.json(await opensea.getCollectionStats(req.params.slug));
  } catch (error) {
    sendError(res, error);
  }
});

router.get('/collections/:slug/nfts', async (req, res) => {
  try {
    const data = await opensea.getCollectionNfts(req.params.slug, {
      limit: clampLimit(req.query.limit, 24, 200),
      next: req.query.next,
    });
    res.json(data);
  } catch (error) {
    sendError(res, error);
  }
});

router.get('/collections/:slug/events', async (req, res) => {
  try {
    const data = await opensea.getCollectionEvents(req.params.slug, {
      eventType: req.query.event_type,
      limit: clampLimit(req.query.limit, 20, 50),
      next: req.query.next,
    });
    res.json(data);
  } catch (error) {
    sendError(res, error);
  }
});

router.get('/nft/:chain/:contract/:tokenId', async (req, res) => {
  try {
    const { chain, contract, tokenId } = req.params;
    res.json(await opensea.getNft(chain, contract, tokenId));
  } catch (error) {
    sendError(res, error);
  }
});

router.get('/nft/:chain/:contract/:tokenId/listing', async (req, res) => {
  try {
    const { chain, contract, tokenId } = req.params;
    const { nft } = await opensea.getNft(chain, contract, tokenId);

    let listing;
    try {
      listing = await opensea.getBestListing(nft.collection, tokenId);
    } catch (error) {
      // OpenSea answers 404 when nothing is listed — that's a normal state, not an error.
      if (error.code === 'NOT_FOUND') return res.json({ listing: null, price: null });
      throw error;
    }

    res.json({ listing, price: opensea.listingPrice(listing) });
  } catch (error) {
    sendError(res, error);
  }
});

// Simulated purchase: records the NFT in the user's portfolio at OpenSea's
// current best-listing price. Nothing happens on-chain.
router.post('/buy', async (req, res) => {
  try {
    const { chain, contract, tokenId } = req.body;
    if (![chain, contract, tokenId].every((value) => typeof value === 'string' && value)) {
      return res.status(400).json({ error: 'chain, contract and tokenId are required' });
    }

    const owned = await prisma.nftHolding.findUnique({
      where: { userId_chain_contract_tokenId: { userId: req.user.id, chain, contract, tokenId } },
    });
    if (owned) return res.status(409).json({ error: 'You already own this NFT' });

    // Look the price up here rather than trusting one sent by the browser.
    const { nft } = await opensea.getNft(chain, contract, tokenId);
    let listing;
    try {
      listing = await opensea.getBestListing(nft.collection, tokenId);
    } catch (error) {
      if (error.code === 'NOT_FOUND') {
        return res.status(404).json({ error: 'This NFT is not listed for sale' });
      }
      throw error;
    }

    const price = opensea.listingPrice(listing);
    if (!price) return res.status(404).json({ error: 'This NFT is not listed for sale' });
    if (!ETH_CURRENCIES.includes(price.currency)) {
      return res.status(400).json({ error: `Only ETH-priced listings can be bought (this one is in ${price.currency})` });
    }

    const holding = await prisma.nftHolding.create({
      data: {
        chain,
        contract,
        tokenId,
        collectionSlug: nft.collection,
        name: nft.name || `#${tokenId}`,
        imageUrl: nft.display_image_url || nft.image_url || null,
        buyPriceEth: price.amount,
        userId: req.user.id,
      },
    });
    res.status(201).json(holding);
  } catch (error) {
    sendError(res, error);
  }
});

module.exports = router;
