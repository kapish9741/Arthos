import { useId } from 'react'

// The Arthos mark: a white "A" whose crossbar is the landing page's laser — a beam drops
// through the apex and flares out sideways. Same artwork as public/favicon.svg, without the tile.
export default function LogoMark({ size = 24, className }: { size?: number; className?: string }) {
  const id = useId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}beam`} gradientUnits="userSpaceOnUse" x1="4" y1="0" x2="60" y2="0">
          <stop offset="0" stopColor="#FF4444" stopOpacity="0" />
          <stop offset="0.3" stopColor="#FF4444" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#FFFFFF" />
          <stop offset="0.7" stopColor="#FF4444" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FF4444" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}drop`} gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="0" y2="39">
          <stop offset="0" stopColor="#FF4444" stopOpacity="0" />
          <stop offset="1" stopColor="#FF4444" />
        </linearGradient>
        <filter id={`${id}glow`} x="-20%" y="-300%" width="140%" height="700%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <radialGradient id={`${id}flare`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FF4444" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FF4444" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="39" rx="20" ry="6" fill={`url(#${id}flare)`} />
      <path d="M15 52 32 12 49 52" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 3v36" stroke={`url(#${id}drop)`} strokeWidth="2" strokeLinecap="round" />
      <path d="M4 39h56" stroke={`url(#${id}beam)`} strokeWidth="4" strokeLinecap="round" filter={`url(#${id}glow)`} />
      <path d="M4 39h56" stroke={`url(#${id}beam)`} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}
