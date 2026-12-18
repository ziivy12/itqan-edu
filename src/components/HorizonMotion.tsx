import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

/**
 * Living architectural light-mode backdrop for Itqan Edu:
 * Academic blueprint grid, gentle curved horizon trajectories, geometric notebook rings,
 * and subtle parallax response to pointer movement.
 */
export function HorizonBackdrop() {
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) return
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 18
      const ny = (e.clientY / window.innerHeight - 0.5) * 12
      setOffset({ x: nx, y: ny })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden horizon-grid-bg no-print"
    >
      {/* Top Sapphire/Coral academic wave horizon */}
      <motion.svg
        viewBox="0 0 1440 520"
        fill="none"
        preserveAspectRatio="none"
        animate={{ x: offset.x * 0.45, y: offset.y * 0.45 }}
        transition={{ type: 'spring', stiffness: 40, damping: 24 }}
        className="absolute top-0 inset-x-0 w-full h-[470px] opacity-85"
      >
        <defs>
          <linearGradient id="itq-wave-a" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1d4e89" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#3576c8" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#e0632b" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id="itq-wave-b" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1d4e89" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#1d4e89" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 160C250 110 470 230 760 165C1050 100 1240 60 1440 130V0H0V160Z"
          fill="url(#itq-wave-b)"
        />
        <path
          d="M-40 265C260 190 480 315 800 225C1090 145 1260 235 1480 170"
          stroke="url(#itq-wave-a)"
          strokeWidth="2"
        />
        <path
          d="M-40 325C300 245 530 375 840 280C1120 195 1290 285 1480 225"
          stroke="url(#itq-wave-a)"
          strokeWidth="1.25"
          strokeDasharray="6 8"
        />
      </motion.svg>

      {/* Geometric academic diamond & compass rings */}
      <motion.svg
        viewBox="0 0 380 380"
        fill="none"
        animate={{ x: -offset.x * 0.7, y: -offset.y * 0.7 }}
        transition={{ type: 'spring', stiffness: 45, damping: 25 }}
        className="absolute -top-14 -end-16 w-[320px] sm:w-[440px] h-auto opacity-80 animate-drift-gentle"
      >
        <rect
          x="90"
          y="90"
          width="200"
          height="200"
          rx="28"
          transform="rotate(45 190 190)"
          stroke="#1d4e89"
          strokeOpacity="0.11"
          strokeWidth="1.25"
        />
        <rect
          x="120"
          y="120"
          width="140"
          height="140"
          rx="20"
          transform="rotate(45 190 190)"
          stroke="#e0632b"
          strokeOpacity="0.15"
          strokeWidth="1.25"
          strokeDasharray="5 7"
        />
        <circle cx="190" cy="190" r="150" stroke="#1d4e89" strokeOpacity="0.07" strokeWidth="1" />
        <circle cx="190" cy="40" r="4" fill="#1d4e89" fillOpacity="0.35" />
        <circle cx="340" cy="190" r="4" fill="#e0632b" fillOpacity="0.4" />
      </motion.svg>

      {/* Subtle layered book/sheet silhouettes at bottom start */}
      <svg
        viewBox="0 0 460 220"
        fill="none"
        className="absolute bottom-0 start-0 w-[300px] sm:w-[440px] h-auto opacity-60"
      >
        <rect
          x="26"
          y="78"
          width="145"
          height="160"
          rx="16"
          transform="rotate(-8 26 78)"
          fill="#1d4e89"
          fillOpacity="0.065"
          stroke="#1d4e89"
          strokeOpacity="0.1"
        />
        <rect
          x="110"
          y="100"
          width="145"
          height="150"
          rx="16"
          transform="rotate(5 110 100)"
          fill="#e0632b"
          fillOpacity="0.06"
          stroke="#e0632b"
          strokeOpacity="0.1"
        />
      </svg>
    </div>
  )
}

/**
 * Restrained Horizon 3D Tilt Card (<= 4.5deg ceiling, soft pointer sheen).
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 4,
}: {
  children: React.ReactNode
  className?: string
  maxTilt?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })
  const capped = Math.min(5, Math.max(0, maxTilt))

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * capped * 2,
      ry: (px - 0.5) * capped * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    })
  }

  function onLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(1.006, 1.006, 1)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
        transition: tilt.active ? 'transform 0.08s ease-out' : 'transform 0.28s ease-out',
      }}
      className={`relative overflow-hidden ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(29, 78, 137, 0.08), transparent 65%)`,
        }}
      />
    </div>
  )
}

/**
 * Smoothly animated numeric value for prices, quotes, and profit simulators.
 */
export function AnimatedNumber({
  value,
  decimals = 3,
  prefix = '',
  suffix = '',
  className = '',
}: {
  value: number
  decimals?: 0 | 1 | 2 | 3
  prefix?: string
  suffix?: string
  className?: string
}) {
  const [display, setDisplay] = useState(value)
  const prevRef = useRef(value)

  useEffect(() => {
    const startVal = prevRef.current
    const diff = value - startVal
    if (Math.abs(diff) < 0.0005) {
      setDisplay(value)
      prevRef.current = value
      return
    }
    const duration = 340
    const startTime = performance.now()
    let rafId = 0

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const current = startVal + diff * eased
      setDisplay(current)
      if (t < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        prevRef.current = value
      }
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [value])

  const formatted = display.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return (
    <span className={`font-latin ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}

/**
 * Crisp geometric celebration micro-burst on order confirmation or checklist completion.
 */
export function CelebrationBurst({ burstKey }: { burstKey: number }) {
  if (burstKey === 0) return null
  const particles = [
    { x: -75, y: -60, c: '#1d4e89', s: 8 },
    { x: 75, y: -55, c: '#e0632b', s: 8 },
    { x: -45, y: -90, c: '#3576c8', s: 6 },
    { x: 45, y: -88, c: '#f27c49', s: 7 },
    { x: 0, y: -102, c: '#1d4e89', s: 9 },
    { x: -95, y: -15, c: '#5c98dc', s: 6 },
    { x: 95, y: -15, c: '#fca37b', s: 6 },
  ]
  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center"
    >
      <div className="relative">
        {particles.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
            animate={{ x: p.x, y: p.y, scale: 1, opacity: 0, rotate: idx * 40 }}
            transition={{ duration: 0.72, ease: 'easeOut' }}
            style={{ width: p.s, height: p.s, backgroundColor: p.c }}
            className="absolute rounded-sm"
          />
        ))}
      </div>
    </div>
  )
}
