import { useLayoutEffect, useRef } from 'react'
import { gsap, setTone, still } from '../lib/motion'
import { Photo } from '../components/ui'

const LOOKS = [
  { name: 'macro-truffle', word: 'Glossy', of: 'Choco Truffle', ink: 'light' },
  { name: 'macro-kinder', word: 'Feathered', of: 'Kinder', ink: 'dark' },
  { name: 'macro-biscoff', word: 'Crumbly', of: 'Biscoff', ink: 'light' },
  { name: 'macro-box9', word: 'Fudgy', of: 'Brownie box of 9', ink: 'light' },
]

/* Scene three, the indulgence. Each texture opens out of the middle of the last,
   through a circle the shape of the tub. */
export function Indulgence() {
  const root = useRef(null)
  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      const looks = gsap.utils.toArray('.look')
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5,
        onUpdate: (s) => setTone(s.progress > 0.3 && s.progress < 0.5 ? 'light' : 'dark') } })
      looks.forEach((l, i) => {
        const o = { r: 0 }
        const ring = l.querySelector('.ring'), clip = l.querySelector('.look-clip')
        const set = () => {
          const full = Math.hypot(innerWidth, innerHeight) / 2 + 40
          const r = o.r * full
          clip.style.clipPath = `circle(${r}px at 50% 50%)`
          ring.style.width = ring.style.height = r * 2 + 'px'
          ring.style.opacity = r > 2 ? 1 : 0
        }
        set()
        tl.to(o, { r: 1, duration: 1, ease: 'power2.in', onUpdate: set }, i * 1.45)
          .fromTo(l.querySelector('img'), { scale: 1.5, rotate: -7 }, { scale: 1.04, rotate: 0, duration: 2.1, ease: 'power1.out' }, i * 1.45)
          .fromTo(l.querySelector('.look-word'), { scale: 0.45 }, { scale: 1, duration: 1.5, ease: 'power2.out' }, i * 1.45)
          .fromTo(l.querySelector('.look-of'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, i * 1.45 + 0.95)
      })
      tl.to({}, { duration: 0.35 })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="indulge" ref={root} aria-label="Textures, up close">
      <div className="indulge-view">
        {LOOKS.map((l) => (
          <div className={'look ink-' + l.ink} key={l.name}>
            <div className="look-clip">
              <Photo name={l.name} w={1200} small={700} ratio={1.314} sizes="130vw" alt={`${l.of}, close up`} />
              <p className="look-word">{l.word}</p>
              <p className="look-of">{l.of}</p>
            </div>
            <i className="ring" aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  )
}
