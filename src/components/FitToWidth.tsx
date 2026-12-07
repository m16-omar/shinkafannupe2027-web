import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/** Scales fixed-size content (e.g. the 520×328 ID card) down to fit its container. */
export function FitToWidth({
  children,
  width,
  height,
  className = '',
}: {
  children: ReactNode
  width: number
  height: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    // Size before first paint so the card never flashes at full width
    if (el.clientWidth) setScale(Math.min(1, el.clientWidth / width))
    const ro = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / width))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])

  return (
    <div ref={ref} className={`w-full min-w-0 ${className}`}>
      <div className="mx-auto" style={{ width: width * scale, height: height * scale }}>
        <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
      </div>
    </div>
  )
}
