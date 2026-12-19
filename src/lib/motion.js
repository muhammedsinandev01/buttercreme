import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

export const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
document.documentElement.classList.add(still ? 'still' : 'moving')

let lenis = null
export function startSmoothScroll() {
  if (still) return () => {}
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: false })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t) => lenis?.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

/* The header links step aside while reading down and return on the way up. */
export function watchDirection() {
  let last = scrollY
  const on = () => {
    const y = scrollY
    if (Math.abs(y - last) < 8) return
    document.documentElement.dataset.dir = y > last && y > innerHeight * 0.5 ? 'down' : 'up'
    last = y
  }
  addEventListener('scroll', on, { passive: true })
  return () => removeEventListener('scroll', on)
}

export const lockScroll = (on) => {
  on ? lenis?.stop() : lenis?.start()
  document.documentElement.classList.toggle('locked', on)
}

export function goTo(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView()
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

/* Header colour: 'dark' means the section behind it is dark. */
export const setTone = (t) => {
  if (document.documentElement.dataset.tone !== t) document.documentElement.dataset.tone = t
}

export { gsap, ScrollTrigger }

/* With reduced motion nothing is pinned, so one plain observer sets the header colour. */
export function watchTones(map) {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setTone(e.target.dataset.on)), { rootMargin: '-40px 0px -94% 0px' })
  for (const [sel, tone] of Object.entries(map)) {
    const el = document.querySelector(sel)
    if (el) { el.dataset.on = tone; io.observe(el) }
  }
  return () => io.disconnect()
}
