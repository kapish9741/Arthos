import { useEffect } from 'react'
import { animate, inView } from 'framer-motion'
import { initHomeDemo } from './homeDemo'

const EASE = [0.16, 1, 0.3, 1] as const

// Starts the preview's demo script and the scroll-triggered reveals for the home sections.
export function useHomeMotion() {
  useEffect(() => {
    const preview = document.querySelector<HTMLElement>('.home-j #markets')
    // The markup persists across React's development double-mount, so bind the demo once.
    if (preview && !preview.dataset.demoReady) {
      preview.dataset.demoReady = 'true'
      initHomeDemo()
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stops: (() => void)[] = []

    // A laser ray along the top edge of each section, drawn in as it scrolls into view.
    for (const band of document.querySelectorAll<HTMLElement>('.home-j .feature-band, .home-j .cta-section')) {
      if (band.querySelector(':scope > .home-ray')) continue
      const ray = document.createElement('div')
      ray.className = 'home-ray'
      ray.setAttribute('aria-hidden', 'true')
      band.prepend(ray)
      if (reduceMotion) {
        ray.classList.add('is-lit')
        continue
      }
      ray.style.transform = 'scaleX(0)'
      stops.push(
        inView(band, () => {
          animate(ray, { scaleX: [0, 1], opacity: [0, 1] }, { duration: 1.2, ease: EASE })
          ray.classList.add('is-lit')
        }, { amount: 0.15 }),
      )
    }

    if (reduceMotion) return () => stops.forEach((stop) => stop())

    // Content rises in as each section enters the viewport; NFT cards cascade.
    const groups: [string, number][] = [
      ['.home-j .split-grid > *', 0.12],
      ['.home-j .nft-header > *', 0.1],
      ['.home-j .nft-card', 0.08],
      ['.home-j .cta-box', 0],
      ['.home-j .site-footer', 0],
    ]
    for (const [selector, step] of groups) {
      const elements = [...document.querySelectorAll<HTMLElement>(selector)]
      elements.forEach((el, i) => {
        if (el.dataset.revealed) return
        el.style.opacity = '0'
        el.style.transform = 'translateY(28px)'
        stops.push(
          inView(el, () => {
            el.dataset.revealed = 'true'
            animate(el, { opacity: 1, y: [28, 0] }, { duration: 0.8, delay: (i % 4) * step, ease: EASE })
          }, { amount: 0.2 }),
        )
      })
    }

    return () => stops.forEach((stop) => stop())
  }, [])
}
