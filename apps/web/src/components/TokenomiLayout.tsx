import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import { PortfolioProvider } from '@/context/PortfolioContext'
import LaserRay from './LaserRay'
import Navbar from './navbar/Navbar'

// Shell for every signed-in page. The `.tk` wrapper scopes the app's design system
// (src/styles/tokenomi.css + markets.css) so it doesn't touch the Tailwind landing and auth pages.
export default function TokenomiLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="tk">
      <PortfolioProvider>
        <div className="j-laser-backdrop">
          <div className="j-laser-glow-clip" aria-hidden="true">
            <div className="j-laser-glow" />
          </div>
          <Navbar />
          <LaserRay delay={0.1} />
        </div>
        <main>
          {/* Keyed by route so every page (and every refresh) fades and rises in. */}
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
        <footer className="j-container j-footer">
          Powered by{' '}
          <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">
            CoinGecko
          </a>{' '}
          and{' '}
          <a href="https://opensea.io/" target="_blank" rel="noreferrer">
            OpenSea
          </a>
          {' '}· NFT purchases are simulated · Not financial advice
        </footer>
      </PortfolioProvider>
    </div>
  )
}
