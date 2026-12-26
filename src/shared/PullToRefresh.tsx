import { useEffect, useRef, useState, type ReactNode } from 'react'
import { RefreshCw } from 'lucide-react'

const PULL_THRESHOLD = 64
const MAX_PULL = 96
const RESISTANCE = 0.45

interface PullToRefreshProps {
  onRefresh: () => Promise<void>
  variant?: 'light' | 'dark'
  children: ReactNode
}

export function PullToRefresh({
  onRefresh,
  variant = 'light',
  children,
}: PullToRefreshProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onRefreshRef = useRef(onRefresh)
  onRefreshRef.current = onRefresh

  const [pullDistance, setPullDistance] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  const stateRef = useRef({
    startY: 0,
    pulling: false,
    pullDistance: 0,
    refreshing: false,
  })

  stateRef.current.refreshing = refreshing

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    function handleTouchStart(e: TouchEvent) {
      if (stateRef.current.refreshing) return
      if (e.touches.length !== 1) return
      if (window.scrollY > 0) return

      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [role="dialog"]')) return

      stateRef.current.startY = e.touches[0].clientY
      stateRef.current.pulling = true
      stateRef.current.pullDistance = 0
    }

    function handleTouchMove(e: TouchEvent) {
      if (!stateRef.current.pulling || stateRef.current.refreshing) return
      if (window.scrollY > 0) {
        stateRef.current.pulling = false
        stateRef.current.pullDistance = 0
        setPullDistance(0)
        return
      }

      const deltaY = e.touches[0].clientY - stateRef.current.startY
      if (deltaY <= 0) {
        if (stateRef.current.pullDistance > 0) {
          stateRef.current.pullDistance = 0
          setPullDistance(0)
        }
        return
      }

      e.preventDefault()
      const dampened = Math.min(MAX_PULL, deltaY * RESISTANCE)
      stateRef.current.pullDistance = dampened
      setPullDistance(dampened)
    }

    async function handleTouchEnd() {
      if (!stateRef.current.pulling) return
      stateRef.current.pulling = false

      const shouldRefresh = stateRef.current.pullDistance >= PULL_THRESHOLD
      stateRef.current.pullDistance = 0
      setPullDistance(0)

      if (!shouldRefresh || stateRef.current.refreshing) return

      stateRef.current.refreshing = true
      setRefreshing(true)
      try {
        await onRefreshRef.current()
      } finally {
        stateRef.current.refreshing = false
        setRefreshing(false)
      }
    }

    el.addEventListener('touchstart', handleTouchStart, { passive: true })
    el.addEventListener('touchmove', handleTouchMove, { passive: false })
    el.addEventListener('touchend', handleTouchEnd, { passive: true })
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true })

    return () => {
      el.removeEventListener('touchstart', handleTouchStart)
      el.removeEventListener('touchmove', handleTouchMove)
      el.removeEventListener('touchend', handleTouchEnd)
      el.removeEventListener('touchcancel', handleTouchEnd)
    }
  }, [])

  const isReady = pullDistance >= PULL_THRESHOLD
  const indicatorHeight = refreshing ? 48 : pullDistance
  const isActive = indicatorHeight > 0
  const rotation = Math.min(180, (pullDistance / PULL_THRESHOLD) * 180)

  return (
    <div ref={containerRef}>
      <div
        className={`flex items-center justify-center overflow-hidden ${
          variant === 'dark' ? 'bg-france-blue' : ''
        } ${
          pullDistance === 0 ? 'transition-[height] duration-200 ease-out' : ''
        }`}
        style={{ height: `${indicatorHeight}px` }}
        aria-live="polite"
      >
        {isActive && (
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              variant === 'dark'
                ? refreshing || isReady
                  ? 'bg-white/20 text-white'
                  : 'text-white/80'
                : refreshing || isReady
                  ? 'bg-france-blue-soft text-france-blue'
                  : 'text-slate-500'
            }`}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
              style={
                refreshing ? undefined : { transform: `rotate(${rotation}deg)` }
              }
            />
            <span>
              {refreshing
                ? 'Atualizando...'
                : isReady
                  ? 'Solte para atualizar'
                  : 'Puxe para atualizar'}
            </span>
          </div>
        )}
      </div>
      {children}
    </div>
  )
}
