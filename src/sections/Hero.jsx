import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger, setTone, still } from '../lib/motion'
import { createHeroGL } from '../lib/heroGL'
import { Jump } from '../components/ui'

/* Scene one, the craving. One photograph: we begin inside the chocolate and pull back
   until we can see the tub, then the hand that is holding it out. */
const SIZE = [2288, 3051]
const RATIO = SIZE[1] / SIZE[0]
const FOCUS = [0.4745, 0.455]
const BG = [58, 28, 16]
const base = import.meta.env.BASE_URL

function place(t, vw, vh) {
  const wide = vw > vh * 0.95
  const w0 = Math.max(vw / 0.5, vh / 0.46)
  const w1 = wide ? Math.min(vh * 1.04, vw * 0.6) : Math.min(vw * 1.16, vh * 0.62)
  const c0 = [vw * 0.5, vh * 0.5]
  const c1 = wide ? [FOCUS[0] * w1, vh * 0.52] : [FOCUS[0] * w1 - vw * 0.02, vh * 0.67]
  const e = t * t * (3 - 2 * t)
  const w = Math.exp(Math.log(w0) + (Math.log(w1) - Math.log(w0)) * e)
  const x = c0[0] + (c1[0] - c0[0]) * e - FOCUS[0] * w
  const y = c0[1] + (c1[1] - c0[1]) * e - FOCUS[1] * w * RATIO
  return { x, y, w }
}

export function Hero() {
  const root = useRef(null), canvas = useRef(null), img = useRef(null)

  useLayoutEffect(() => {
    const el = root.current
    let t = 0, gl = null, visible = true, dead = false
    let vw = el.clientWidth, vh = el.querySelector('.hero-view').clientHeight
    const lamp = { x: vw * 0.3, y: vh * 0.35 }
    const hand = { x: 0, y: 0, on: 0 }

    const paint = () => {
      const p = place(t, vw, vh)
      if (gl) {
        const now = performance.now() / 1000
        const ix = vw * (0.5 + 0.42 * Math.sin(now * 0.34)), iy = vh * (0.46 + 0.3 * Math.cos(now * 0.23))
        const tx = ix + (hand.x - ix) * hand.on, ty = iy + (hand.y - iy) * hand.on
        lamp.x += (tx - lamp.x) * 0.06
        lamp.y += (ty - lamp.y) * 0.06
        gl.draw({ photo: p, lamp: still ? { x: vw * 0.62, y: vh * 0.34 } : lamp, relight: 1 - 0.62 * t, bg: BG, shade: Math.max(0, 1 - t * 2.6) })
      } else {
        img.current.style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${p.w / 1100})`
      }
    }
    const size = () => {
      vw = el.clientWidth
      vh = el.querySelector('.hero-view').clientHeight
      el.style.setProperty('--clear', `${Math.round(place(1, vw, vh).w * 0.845)}px`) // right edge of the tub
      gl?.resize(vw, vh)
      paint()
    }
    size()

    createHeroGL(canvas.current, `${base}img/hero-2288.webp`, SIZE).then((g) => {
      if (!g || dead) return g?.destroy()
      gl = g
      size()
      el.classList.add('lit')
    }).catch(() => { /* the plain photograph stays in place */ })

    const loop = () => visible && gl && paint()
    if (!still) gsap.ticker.add(loop)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)
    addEventListener('resize', size)
    const move = (e) => { if (e.pointerType !== 'touch') { hand.x = e.clientX; hand.y = e.clientY; gsap.to(hand, { on: 1, duration: 0.8, overwrite: true }) } }
    const out = () => gsap.to(hand, { on: 0, duration: 2, overwrite: true })
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', out)

    const ctx = gsap.context(() => {
      if (still) return
      gsap.from('.hero h1 .ln > span', { yPercent: 110, duration: 1.25, ease: 'expo.out', stagger: 0.09, delay: 0.1 })
      gsap.from('.hero-foot > *', { opacity: 0, duration: 0.9, stagger: 0.12, delay: 0.75 })
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6,
          onUpdate: () => setTone('dark') },
      })
        .to({}, { duration: 1 })
        .to('.hero h1 .ln:nth-child(1)', { xPercent: -32, opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.04)
        .to('.hero h1 .ln:nth-child(2)', { xPercent: 32, opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.04)
        .to('.hero-foot', { autoAlpha: 0, duration: 0.14 }, 0.02)
        .fromTo('.hero-intro h2 .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 0.2, stagger: 0.04, ease: 'power3.out' }, 0.62)
        .fromTo('.hero-intro p', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.78)
      ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom',
        onUpdate: (s) => { t = Math.min(1, s.progress / 0.74); if (!gl) paint() } })
    }, el)

    return () => {
      dead = true
      ctx.revert(); io.disconnect()
      gsap.ticker.remove(loop)
      removeEventListener('resize', size)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', out)
      gl?.destroy()
    }
  }, [])

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero-view">
        <div className="hero-media" role="img" aria-label="Close-up of a Buttercreme Nutella brownie tub, held in one hand">
          <img ref={img} src={`${base}img/hero-1100.webp`} width="1100" height="1467" alt="" fetchPriority="high" />
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <div className="hero-copy">
          <h1 aria-label="Happiness is homemade.">
            <span className="ln" aria-hidden="true"><span>HAPPINESS IS</span></span>
            <span className="ln" aria-hidden="true"><span>HOMEMADE.</span></span>
          </h1>
          <div className="hero-foot">
            <p>Little moments. Rich flavours. Handmade indulgence.</p>
            <div className="btns">
              <Jump to="menu" className="btn">Discover our menu</Jump>
              <Jump to="order" className="btn line-btn">Order now</Jump>
            </div>
          </div>
        </div>
        <div className="hero-intro">
          <h2>
            <span className="ln"><span>A tub of brownies,</span></span>{' '}
            <span className="ln"><span>held out to you.</span></span>
          </h2>
          <p>Buttercreme is a home bakery in Taliparamba, Kannur. We make brownies, cakes, cookies and donuts by hand, and we start yours once you’ve ordered it.</p>
        </div>
      </div>
    </section>
  )
}
