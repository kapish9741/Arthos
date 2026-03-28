import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { usePrefersDark } from '@/hooks/usePrefersDark'

type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  // null = follow the system setting; otherwise the user's manual choice
  choice: Theme | null
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const THEME_COLORS: Record<Theme, string> = { light: '#ffffff', dark: '#0b0b0b' }

// Keep the mobile browser toolbar in step with a manual choice.
function applyThemeColor(choice: Theme | null) {
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    const own = meta.media.includes('dark') ? THEME_COLORS.dark : THEME_COLORS.light
    meta.content = choice ? THEME_COLORS[choice] : own
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useLocalStorage<Theme | null>('arthos:theme', null)
  const choice = stored === 'light' || stored === 'dark' ? stored : null
  const prefersDark = usePrefersDark()
  const theme: Theme = choice ?? (prefersDark ? 'dark' : 'light')

  useEffect(() => {
    applyThemeColor(choice)
  }, [choice])

  const toggleTheme = () => setStored(theme === 'dark' ? 'light' : 'dark')

  return (
    <ThemeContext.Provider value={{ theme, choice, toggleTheme }}>{children}</ThemeContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}
