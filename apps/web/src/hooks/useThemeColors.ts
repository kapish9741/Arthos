import { useMemo } from 'react'

// The design tokens live on the .tk wrapper, which may not be in the DOM yet when a chart
// first renders, so read them from a hidden probe element with the same class.
let probe: HTMLDivElement | null = null

function themeProbe() {
  if (!probe) {
    probe = document.createElement('div')
    probe.className = 'tk'
    probe.setAttribute('aria-hidden', 'true')
    probe.style.display = 'none'
    document.body.appendChild(probe)
  }
  return probe
}

// Charts take colors as props, not CSS, so read the palette's custom properties once.
export function useThemeColors() {
  return useMemo(() => {
    const style = getComputedStyle(themeProbe())
    const read = (name: string) => style.getPropertyValue(name).trim()
    return {
      bg: read('--bg'),
      accent: read('--accent'),
      rule: read('--rule'),
      border: read('--border-input'),
      muted: read('--muted-cell'),
      gain: read('--gain'),
      loss: read('--loss'),
    }
  }, [])
}
