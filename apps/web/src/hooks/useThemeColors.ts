import { useMemo } from 'react'
import { useTheme } from '@/context/ThemeContext'

// The design tokens live on the .tk wrapper, which may not be in the DOM yet when a chart
// first renders, so read them from a hidden probe element that mirrors the theme choice.
let probe: HTMLDivElement | null = null

function themeProbe(choice: string | null) {
  if (!probe) {
    probe = document.createElement('div')
    probe.className = 'tk'
    probe.setAttribute('aria-hidden', 'true')
    probe.style.display = 'none'
    document.body.appendChild(probe)
  }
  if (choice) probe.dataset.theme = choice
  else delete probe.dataset.theme
  return probe
}

// Charts take colors as props, not CSS, so read the theme's custom properties
// and re-read them whenever the active theme changes.
export function useThemeColors() {
  const { theme, choice } = useTheme()
  return useMemo(() => {
    const style = getComputedStyle(themeProbe(choice))
    const read = (name: string) => style.getPropertyValue(name).trim()
    return {
      theme,
      bg: read('--bg'),
      accent: read('--accent'),
      rule: read('--rule'),
      border: read('--border-input'),
      muted: read('--muted-cell'),
      gain: read('--gain'),
      loss: read('--loss'),
    }
  }, [theme, choice])
}
