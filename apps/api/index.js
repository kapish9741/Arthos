require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./src/routes/auth');
const portfolioRoutes = require('./src/routes/portfolio');
const watchlistRoutes = require('./src/routes/watchlist');
const nftRoutes = require('./src/routes/nfts');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://artshos.vercel.app',
    'https://arsthos.vercel.app',
    // Extra allowed origins, comma-separated (e.g. a custom frontend domain).
    ...(process.env.CORS_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean),
  ],
  credentials: true
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/nfts', nftRoutes);

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server running',
    timestamp: new Date().toISOString()
  });
});

// On Vercel the app runs as a serverless function, so only listen when started directly.
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;