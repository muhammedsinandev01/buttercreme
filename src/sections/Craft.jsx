import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger, setTone, still } from '../lib/motion'
import { Photo } from '../components/ui'
import { site } from '../data/site'

const SHOTS = [
  { name: 'g-donuts', w: 684, r: 3 / 4, cap: 'Donuts, dipped and striped while they’re still in the tin.', alt: 'Six chocolate and white chocolate donuts in a baking tin' },
  { name: 'g-milkcake', w: 476, r: 476 / 636, cap: 'Milk cake, iced to the edge and finished with almonds.', alt: 'Milk cake in its tin, piped with cream and topped with almonds' },
  { name: 'g-box9', w: 693, r: 693 / 910, cap: 'Brownies, piped a line at a time, then dotted with pearls.', alt: 'Nine brownies piped with chocolate in a white box' },
]

/* Scene two, the craft. */
export function Craft() {
  const root = useRef(null)
  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.shot').forEach((s) => {
        gsap.fromTo(s.querySelector('img,video'), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: s, scrub: true } })
      })
      ScrollTrigger.create({ trigger: root.current, start: 'top 40px', end: 'bottom 40px', onToggle: (s) => s.isActive && setTone('light') })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="craft" ref={root}>
      <h2>Dipped, iced and piped by hand.</h2>
      <p className="craft-lead">Everything is finished in the same home kitchen it was baked in, with a piping bag and a lot of patience.</p>
      {SHOTS.map((s, i) => (
        <figure className={'shot shot-' + (i + 1)} key={s.name}>
          <div className="shot-frame" style={{ aspectRatio: s.r }}>
            {i === 0 && site.craftVideo
              ? <video src={import.meta.env.BASE_URL + site.craftVideo} muted loop playsInline autoPlay={!still} controls={still} preload="none" aria-label="Baking at Buttercreme" />
              : <Photo name={s.name} w={s.w} small={s.name === 'g-milkcake' ? 9999 : 420} ratio={s.r} alt={s.alt} sizes="(max-width:760px) 80vw, 40vw" />}
          </div>
          <figcaption>{s.cap}</figcaption>
        </figure>
      ))}
    </section>
  )
}

/* The drizzle. Scrolling pipes the chocolate across the screen until it covers it. */
export function Drizzle() {
  const root = useRef(null), canvas = useRef(null)
  useLayoutEffect(() => {
    if (still) return
    const el = root.current, c = canvas.current, g = c.getContext('2d')
    const back = document.createElement('canvas'), bg = back.getContext('2d')
    let w, h, passes, W, dpr, done = 0, prog = 0
    const rnd = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
    // A thread of chocolate, shaded from its dark edge to its lit crown.
    const EDGE = [34, 15, 9], BODY = [84, 41, 24], CROWN = [143, 86, 54], N = 9
    const coats = Array.from({ length: N }, (_, k) => {
      const t = k / (N - 1)
      return { wide: 1 - t * 0.86, up: t * t * 0.2, ink: `rgb(${(t < 0.6 ? mix(EDGE, BODY, Math.sqrt(t / 0.6)) : mix(BODY, CROWN, (t - 0.6) / 0.4)).join()})` }
    })
    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5)
      w = c.clientWidth; h = c.clientHeight
      back.width = c.width = w * dpr; back.height = c.height = h * dpr
      W = Math.max(26, Math.min(w, h) * 0.056)
      const gap = W * 0.8, tilt = h * 0.2, n = Math.ceil((h + tilt * 1.4) / gap) + 1
      passes = []; done = 0
      let end = null
      for (let i = 0; i < n; i++) {
        const dir = i % 2 ? -1 : 1
        const l = w * (rnd(i) * 0.06 - 0.01), r = w * (1.01 - rnd(i + 50) * 0.06)
        const a = end ? end[0] : l, z = dir > 0 ? r : l
        const y = -tilt * 1.1 + i * gap
        const lean = tilt * (0.82 + rnd(i + 20) * 0.36)
        const at = (x) => y + lean * (1 - x / w)
        const pts = []
        const y0 = end ? end[1] : at(a)
        for (let k = 0; k <= 34; k++) {
          const f = k / 34, x = a + (z - a) * f, ease = Math.min(1, f * 5)
          const wob = (Math.sin(k * 0.55 + i * 2.1) * 0.16 + Math.sin(k * 0.23 + i * 5.3) * 0.3) * W * Math.min(1, (1 - f) * 6)
          pts.push([x, y0 + (at(x) - y0) * ease * ease * (3 - 2 * ease) + wob * ease])
        }
        const ny = y + gap + lean * (1 - z / w), y1 = pts[34][1], loop = W * (0.55 + rnd(i + 70) * 0.5)
        for (let k = 1; k <= 9; k++) {
          const an = (k / 9) * Math.PI
          pts.push([z + dir * Math.sin(an) * loop, y1 + (ny - y1) * (1 - Math.cos(an)) / 2])
        }
        end = pts[pts.length - 1]
        const seg = []
        for (let k = 0; k < 9; k++) if (rnd(i * 9 + k) > 0.3) { const f = (k + rnd(i * 7 + k) * 0.8) / 9; seg.push([f, f + 0.018 + rnd(i * 5 + k) * 0.075]) }
        passes.push({ pts, seg, fat: 0.82 + rnd(i + 31) * 0.36 })
      }
    }
    const trace = (g, pts, from, to, dy) => {
      const L = pts.length - 1, at = (u) => { const m = Math.min(L, u * L), n = Math.min(L - 1, Math.floor(m)), f = m - n; return [pts[n][0] + (pts[n + 1][0] - pts[n][0]) * f, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * f + dy] }
      g.beginPath()
      g.moveTo(...at(from))
      for (let k = Math.floor(from * L) + 1; k < to * L; k++) g.lineTo(pts[k][0], pts[k][1] + dy)
      g.lineTo(...at(to))
      g.stroke()
    }
    const thread = (g, p, u) => {
      const T = W * p.fat
      g.lineCap = g.lineJoin = 'round'
      g.strokeStyle = 'rgba(28,12,6,.16)'
      for (const k of [1.34, 1.2, 1.08]) { g.lineWidth = T * k; trace(g, p.pts, 0, u, T * 0.15) }
      for (const q of coats) { g.strokeStyle = q.ink; g.lineWidth = T * q.wide; trace(g, p.pts, 0, u, -T * q.up) }
      for (const [a, z] of p.seg) {
        if (a >= u) continue
        g.strokeStyle = 'rgba(255,214,170,.2)'; g.lineWidth = T * 0.2; trace(g, p.pts, a, Math.min(u, z), -T * 0.24)
        g.strokeStyle = 'rgba(255,238,216,.74)'; g.lineWidth = Math.max(1, T * 0.06); trace(g, p.pts, a + 0.006, Math.max(a + 0.007, Math.min(u, z - 0.006)), -T * 0.26)
      }
    }
    const draw = () => {
      const pipe = Math.min(1, prog / 0.7) * passes.length, full = Math.min(passes.length, Math.floor(pipe))
      // Finished threads are kept on a second canvas, so each frame only draws the moving one.
      if (full < done) { bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, back.width, back.height); done = 0 }
      bg.setTransform(dpr, 0, 0, dpr, 0, 0)
      for (; done < full; done++) thread(bg, passes[done], 1)
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, c.width, c.height)
      g.drawImage(back, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (full < passes.length && pipe > 0) thread(g, passes[full], Math.max(0.002, pipe - full))
      const melt = Math.max(0, Math.min(1, (prog - 0.7) / 0.13))
      if (melt > 0) { g.globalAlpha = melt; g.fillStyle = '#3a1c10'; g.fillRect(0, 0, w, h); g.globalAlpha = 1 }
    }
    const size = () => { build(); draw() }
    size()
    addEventListener('resize', size)
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', scrub: true,
        onUpdate: (s) => { prog = s.progress; draw(); setTone(prog > 0.08 ? 'dark' : 'light') } })
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
        .to({}, { duration: 1 })
        .fromTo('.drizzle-after .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 0.14, stagger: 0.04, ease: 'power3.out' }, 0.78)
    }, el)
    return () => { ctx.revert(); removeEventListener('resize', size) }
  }, [])
  return (
    <section className="drizzle" ref={root}>
      <div className="drizzle-view">
        <p className="drizzle-before">Then, the drizzle.</p>
        <canvas ref={canvas} aria-hidden="true" />
        <p className="drizzle-after"><span className="ln"><span>One bite is</span></span>{' '}<span className="ln"><span>never enough.</span></span></p>
      </div>
    </section>
  )
}
