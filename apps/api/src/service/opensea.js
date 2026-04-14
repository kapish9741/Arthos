const axios = require('axios');

const BASE_URL = 'https://api.opensea.io/api/v2';
const CACHE_TTL = 60 * 1000;
const MAX_CACHE_ENTRIES = 500;

class OpenSeaError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = 'OpenSeaError';
    this.status = status;
    this.code = code;
  }
}

// Short-lived cache keyed by URL: OpenSea's rate limits are tight and the
// same collection pages get requested by every visitor.
const cache = new Map();

function cacheKey(path, params) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== '')
  ).toString();
  return query ? `${path}?${query}` : path;
}

async function request(path, params = {}) {
  const apiKey = process.env.OPENSEA_API_KEY;
  if (!apiKey) {
    throw new OpenSeaError(
      'OpenSea API key is not configured. Set OPENSEA_API_KEY in the backend .env.',
      503,
      'OPENSEA_KEY_MISSING'
    );
  }

  const key = cacheKey(path, params);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.time < CACHE_TTL) return hit.data;

  try {
    const response = await axios.get(BASE_URL + path, {
      params,
      headers: { 'X-API-KEY': apiKey, accept: 'application/json' },
      timeout: 15000,
    });

    if (cache.size >= MAX_CACHE_ENTRIES) cache.delete(cache.keys().next().value);
    cache.set(key, { data: response.data, time: Date.now() });
    return response.data;
  } catch (error) {
    const status = error.response?.status;
    if (status === 429) {
      throw new OpenSeaError('OpenSea rate limit reached. Try again shortly.', 429, 'RATE_LIMITED');
    }
    if (status === 404) {
      throw new OpenSeaError('Not found on OpenSea.', 404, 'NOT_FOUND');
    }
    if (status === 401 || status === 403) {
      throw new OpenSeaError('OpenSea rejected the API key.', 502, 'OPENSEA_KEY_INVALID');
    }
    console.error('OpenSea request failed:', path, status, error.message);
    throw new OpenSeaError('Could not reach OpenSea.', 502, 'OPENSEA_UNAVAILABLE');
  }
}

function getCollections({ chain, orderBy, limit, next }) {
  return request('/collections', {
    chain,
    order_by: orderBy,
    limit,
    next,
    include_hidden: false,
  });
}

function getCollection(slug) {
  return request(`/collections/${encodeURIComponent(slug)}`);
}

function getCollectionStats(slug) {
  return request(`/collections/${encodeURIComponent(slug)}/stats`);
}

function getCollectionNfts(slug, { limit, next }) {
  return request(`/collection/${encodeURIComponent(slug)}/nfts`, { limit, next });
}

function getCollectionEvents(slug, { eventType, limit, next }) {
  return request(`/events/collection/${encodeURIComponent(slug)}`, {
    event_type: eventType,
    limit,
    next,
  });
}

function getNft(chain, contract, tokenId) {
  return request(
    `/chain/${encodeURIComponent(chain)}/contract/${encodeURIComponent(contract)}/nfts/${encodeURIComponent(tokenId)}`
  );
}

function getBestListing(slug, tokenId) {
  return request(
    `/listings/collection/${encodeURIComponent(slug)}/nfts/${encodeURIComponent(tokenId)}/best`
  );
}

// OpenSea prices are integer strings in the currency's smallest unit (wei for ETH).
function listingPrice(listing) {
  const price = listing?.price?.current;
  if (!price?.value) return null;
  const amount = Number(price.value) / 10 ** (price.decimals ?? 18);
  return Number.isFinite(amount) ? { amount, currency: price.currency } : null;
}

module.exports = {
  OpenSeaError,
  getCollections,
  getCollection,
  getCollectionStats,
  getCollectionNfts,
  getCollectionEvents,
  getNft,
  getBestListing,
  listingPrice,
};
