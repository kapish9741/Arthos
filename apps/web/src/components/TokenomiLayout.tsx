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
    <div className="tk" data-theme={choice ?? undefined}>
      <PortfolioProvider>
        <Navbar />
        <main>
          <Outlet />
        </main>
        <footer className="app-footer">
          <div className="container">
            <p className="footer-text">
              Market data from{' '}
              <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">
                CoinGecko
              </a>
              , NFT data from{' '}
              <a href="https://opensea.io/" target="_blank" rel="noreferrer">
                OpenSea
              </a>
              . NFT purchases are simulated. Not financial advice.
            </p>
          </div>
        </footer>
      </PortfolioProvider>
    </div>
  )
}
