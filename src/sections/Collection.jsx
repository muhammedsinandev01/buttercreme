import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, setTone, still } from '../lib/motion'
import { byId, signatures } from '../data/products'
import { rupees } from '../lib/order'
import { useCart } from '../components/cart'
import { Tub } from '../components/ui'

const STEP = 46 // degrees between tubs on the wheel
const SET = signatures.map((s) => ({ ...s, p: byId[s.id] }))

const cheapest = (p) => p.sizes.reduce((a, s) => (s.price < a.price ? s : a))
const defaultSize = (p) => Math.max(0, p.sizes.findIndex((s) => s.label === '250 g'))

/* Scene four, the collection. Five tubs on a turntable. */
export function Collection() {
  const root = useRef(null), imgs = useRef([])
  const [at, setAt] = useState(0)
  const { add } = useCart()

  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      const wheel = root.current.querySelector('.wheel')
      const spin = gsap.quickSetter(wheel, 'rotation', 'deg')
      let last = -1
      gsap.to({}, { scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5,
        onUpdate: (s) => {
          const x = s.progress * (SET.length - 1 + 0.5) - 0.25
          const v = Math.max(0, Math.min(SET.length - 1, x)), k = Math.floor(v), f = v - k
          const e = f * f * f * (f * (6 * f - 15) + 10) // rests on each tub, then turns
          spin(-(k + e) * STEP)
          const now = Math.round(k + e)
          if (now !== last) { last = now; setAt(now) }
          setTone(SET[now].tone)
        } } })
    }, root)
    return () => ctx.revert()
  }, [])

  const cur = SET[at]
  return (
    <section className={'collect tone-' + (still ? 'dark' : cur.tone)} id="signature" ref={root} style={{ '--field': still ? '#5a2c18' : cur.bg }}>
      <div className="collect-view">
        <h2>The signature tubs</h2>
        <div className="collect-names" aria-hidden="true">
          {SET.map((s, i) => <span key={s.id} style={{ '--em': s.em }} className={i === at ? 'on' : i < at ? 'was' : ''}>{s.p.name}</span>)}
        </div>
        <div className="wheel">
          {SET.map((s, i) => (
            <div className="spoke" key={s.id} style={{ '--a': i * STEP + 'deg' }}>
              <Tub product={s.p} sizes="(max-width:760px) 78vw, 60vh" ref={(n) => { imgs.current[i] = n }} />
            </div>
          ))}
        </div>
        <div className="collect-info">
          {SET.map((s, i) => {
            const size = s.p.sizes[defaultSize(s.p)], low = cheapest(s.p)
            return (
              <div key={s.id} className={'info' + (i === at ? ' on' : '')} inert={!still && i !== at}>
                {/* Without the turntable, each tub sits on its own card, above its name. */}
                {still && <Tub product={s.p} sizes="(max-width:760px) 45vw, 20vw" />}
                <h3>{s.p.name}</h3>
                <p>{s.line}</p>
                <button type="button" className="btn" onClick={() => add(s.id, defaultSize(s.p), 1, imgs.current[i])}>
                  Add {size.label}, {rupees(size.price)}
                </button>
                {low !== size && <small>From {rupees(low.price)} for {low.label}</small>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
