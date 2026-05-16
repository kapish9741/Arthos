import { motion, useReducedMotion } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1] as const

// The landing page's red laser as a horizontal ray: it draws out from the centre on load,
// then a spark runs along it every few seconds.
export default function LaserRay({ delay = 0.15, className = '' }: { delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <div className={`laser-ray ${className}`} aria-hidden="true">
      <motion.div
        className="laser-ray-line"
        initial={reduce ? false : { scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 1.1, delay, ease: EASE }}
      />
      {!reduce && (
        <motion.span
          className="laser-ray-spark"
          initial={{ left: '0%', opacity: 0 }}
          animate={{ left: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.2, delay: delay + 1.3, repeat: Infinity, repeatDelay: 4.5, ease: 'easeInOut' }}
        />
      )}
    </div>
  )
}
