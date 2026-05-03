import { useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCurrency } from '@/context/CurrencyContext'
import { authApi } from '@/lib/api'
import type { CurrencyCode } from '@/types/coingecko'
import { CURRENCIES } from '@/utils/format'
import CoinSearch from '../CoinSearch'
import Icon from '../Icon'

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
          <Link to="/markets" className="j-wordmark" aria-label="Arthos Home">
            ARTHOS<span className="j-wordmark-dot" aria-hidden="true" />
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

        <div className="nav-right">
          <CoinSearch onSelect={(coin) => navigate(`/coin/${coin.id}`)} />
          <div className="currency-switch" role="group" aria-label="Currency">
            {(Object.entries(CURRENCIES) as [CurrencyCode, { label: string }][]).map(([code, { label }]) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                aria-pressed={currency === code}
                className={`currency-btn ${currency === code ? 'active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle"
            aria-label={`Switch to ${nextTheme} theme`}
            title={`Switch to ${nextTheme} theme`}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <NavLink to="/profile" className="theme-toggle" aria-label="Profile" title="Profile">
            <Icon name="user" />
          </NavLink>
          <button type="button" onClick={logout} className="theme-toggle" aria-label="Log out" title="Log out">
            <Icon name="logOut" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
