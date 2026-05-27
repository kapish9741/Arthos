import { useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCurrency } from '@/context/CurrencyContext'
import { authApi } from '@/lib/api'
import type { CurrencyCode } from '@/types/coingecko'
import { CURRENCIES } from '@/utils/format'
import CoinSearch from '../CoinSearch'
import Icon from '../Icon'
import LogoMark from '../LogoMark'

const navLinkClass = ({ isActive }: { isActive: boolean }) => `j-nav-link ${isActive ? 'active' : ''}`

const Navbar = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { currency, setCurrency } = useCurrency()

  const logout = () => {
    authApi.logout()
    // Drop the signed-in user's cached portfolio so the next user can't see it.
    queryClient.clear()
    navigate('/login')
  }

  return (
    <header className="j-container">
      <nav className="j-topbar" aria-label="Primary">
        <div className="j-topbar-left">
          <Link to="/markets" className="j-brand" aria-label="Arthos Home">
            <LogoMark size={22} />
            <span className="j-wordmark">
              ARTHOS<span className="j-wordmark-dot" aria-hidden="true" />
            </span>
          </Link>
          <div className="j-nav-links">
            <NavLink to="/markets" className={navLinkClass}>
              Markets
            </NavLink>
            <NavLink to="/nfts" className={navLinkClass}>
              NFTs
            </NavLink>
            <NavLink to="/watchlist" className={navLinkClass}>
              Watchlist
            </NavLink>
            <NavLink to="/portfolio" className={navLinkClass}>
              Portfolio
            </NavLink>
          </div>
        </div>

        <div className="j-topbar-right">
          <CoinSearch variant="pill" onSelect={(coin) => navigate(`/coin/${coin.id}`)} />
          <div className="j-currency-switch" role="group" aria-label="Display currency">
            {(Object.entries(CURRENCIES) as [CurrencyCode, { label: string }][]).map(([code, { label }]) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                aria-pressed={currency === code}
                className={`j-currency-pill ${currency === code ? 'active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
          <Link to="/portfolio?add=1" className="j-btn-pill-white">
            Add holding
          </Link>
          <NavLink
            to="/profile"
            className={({ isActive }) => `j-icon-btn ${isActive ? 'active' : ''}`}
            aria-label="Profile"
            title="Profile"
          >
            <Icon name="user" />
          </NavLink>
          <button type="button" onClick={logout} className="j-icon-btn" aria-label="Log out" title="Log out">
            <Icon name="logOut" />
          </button>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
