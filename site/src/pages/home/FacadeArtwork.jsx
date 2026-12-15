import { useEffect, useRef, useState } from 'react'
import facadeSmall from '../../assets/images/hero-architecture-480.webp'
import facadeMedium from '../../assets/images/hero-architecture-960.webp'
import facadeLarge from '../../assets/images/hero-architecture-1440.webp'

// A fixed sequence keeps the facade reproducible across visits and capture sizes.
const cells = Array.from({ length: 24 * 24 }, (_, index) => {
  const column = index % 24
  const row = Math.floor(index / 24)
  const size = 1000 / 24
  const distance = Math.hypot((column / 24 - 0.62) * 0.8, row / 24 - 0.28)
  const stagger = ((column * 17 + row * 31) % 23) / 23
  return {
    x: column * size, y: row * size, size: size + 0.5,
    delay: Math.round(distance * 380 + stagger * 80),
    loop: (column * 7 + row * 11) % 5 === 0,
    cycleDelay: 900 + ((column * 13 + row * 17) % 19) * 220,
  }
})

export default function FacadeArtwork() {
  const container = useRef(null)
  const played = useRef(false)
  const [imageReady, setImageReady] = useState(false)
  const [active, setActive] = useState(false)
  const [entering, setEntering] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let wasActive = false
    const sync = () => {
      const next = imageReady && visible && !document.hidden && !preference.matches
      if (next && !wasActive) {
        setEntering(!played.current)
        played.current = true
      }
      wasActive = next
      setActive(next)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }, { threshold: 0.1 })
    observer.observe(container.current)
    document.addEventListener('visibilitychange', sync)
    preference.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      preference.removeEventListener('change', sync)
    }
  }, [imageReady])

  return (
    <div ref={container} className="home-plate-architecture" data-animating={active} data-paused={paused} onPointerEnter={event => { if (event.pointerType === 'mouse') setPaused(true) }} onPointerLeave={() => setPaused(false)}>
      <img
        className="facade-image"
        src={facadeMedium}
        srcSet={`${facadeSmall} 480w, ${facadeMedium} 960w, ${facadeLarge} 1440w`}
        sizes="(min-width: 1237px) 544px, (min-width: 900px) 44vw, (min-width: 640px) 66vw, 80vw"
        width={2552}
        height={2466}
        decoding="async"
        fetchPriority="high"
        onLoad={() => setImageReady(true)}
        alt="Fasad arsip bergaya Romawi yang tersusun dari piksel biru dan aksen kuning."
      />
      {active && <svg className="facade-pixels" data-entering={entering} viewBox="0 0 1000 966" preserveAspectRatio="none" aria-hidden="true">
        {cells.map((cell, index) => <rect key={index} x={cell.x} y={cell.y} width={cell.size} height={cell.size} data-loop={cell.loop} style={{ '--pixel-delay': `${cell.delay}ms`, '--pixel-cycle-delay': `${cell.cycleDelay}ms` }} />)}
      </svg>}
    </div>
  )
}
