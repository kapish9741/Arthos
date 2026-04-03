import { useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCurrency } from '@/context/CurrencyContext'
import { useTheme } from '@/context/ThemeContext'
import { authApi } from '@/lib/api'
import type { CurrencyCode } from '@/types/coingecko'
import { CURRENCIES } from '@/utils/format'
import CoinSearch from '../CoinSearch'
import Icon from '../Icon'

const navLinkClass = ({ isActive }: { isActive: boolean }) => `nav-link ${isActive ? 'active' : ''}`

const Navbar = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { currency, setCurrency } = useCurrency()
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  const logout = () => {
    authApi.logout()
    // Drop the signed-in user's cached portfolio so the next user can't see it.
    queryClient.clear()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="nav-left">
          <Link to="/markets" className="brand" aria-label="Arthos Home">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3.5a8.5 8.5 0 1 0 8.2 10.7" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M12 7.5a4.5 4.5 0 1 1-4.2 6" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            <span>Arthos</span>
          </Link>
          <nav className="nav-links" aria-label="Primary">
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
          </nav>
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
