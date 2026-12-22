import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, setTone, still } from '../lib/motion'
import { gallery } from '../data/products'
import { site } from '../data/site'
import { Photo } from '../components/ui'
import { useTone } from './Menu'

export function Story() {
  const root = useRef(null)
  useTone(root, 'dark')
  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.story-pic', { clipPath: 'circle(26% at 50% 50%)' }, { clipPath: 'circle(72% at 50% 50%)', ease: 'none',
        scrollTrigger: { trigger: '.story-pic', start: 'top 85%', end: 'center 52%', scrub: 0.4 } })
      gsap.fromTo('.story-pic img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.story-pic', start: 'top 85%', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="story" id="story" ref={root}>
      <div className="story-pic"><Photo name="g-hand-cookies" w={684} ratio={3 / 4} sizes="(max-width:760px) 92vw, 44vw" alt="A hand holding a tub of homemade choco chip cookies" /></div>
      <div className="story-txt">
        <h2>It starts in a home kitchen.</h2>
        <p>Buttercreme bakes in Taliparamba, in Kannur. Nothing waits on a shelf here. You choose, we bake, and it leaves the kitchen fresh, for delivery or for you to pick up.</p>
        <p>Some of it goes to birthdays and anniversaries. Some of it goes to ordinary evenings that needed chocolate.</p>
        <blockquote>
          <p>“Every repeat order means so much more than you know.”</p>
          <cite>Buttercreme, on Instagram</cite>
        </blockquote>
      </div>
    </section>
  )
}

const REASONS = ['Real chocolate and cocoa.', 'Pure butter goodness.', 'No preservatives added.', 'Made fresh to order.', 'Made with love.']

export function Why() {
  const root = useRef(null)
  useTone(root, 'light')
  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.why li').forEach((li) => {
        gsap.fromTo(li, { '--fill': '0%' }, { '--fill': '100%', ease: 'none', scrollTrigger: { trigger: li, start: 'top 82%', end: 'top 44%', scrub: 0.3 } })
      })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="why" ref={root}>
      <h2>Why Buttercreme</h2>
      <ul>{REASONS.map((r) => <li key={r}>{r}</li>)}</ul>
    </section>
  )
}

export function Reviews() {
  const root = useRef(null)
  const [i, setI] = useState(0)
  const list = site.reviews
  useTone(root, 'light')
  return (
    <section className="reviews" id="reviews" ref={root}>
      <div className="reviews-pic"><Photo name="g-birthday" w={684} ratio={3 / 4} sizes="(max-width:760px) 60vw, 30vw" alt="Two tubs topped with gold Happy Birthday discs" /></div>
      {list.length ? (
        <div className="reviews-txt">
          <h2 className="sr">Customer reviews</h2>
          <blockquote key={i}><p>{list[i].quote}</p><cite>{list[i].name}</cite></blockquote>
          {list.length > 1 && (
            <div className="btns">
              <button type="button" className="btn line-btn" onClick={() => setI((i + list.length - 1) % list.length)}>Previous</button>
              <button type="button" className="btn line-btn" onClick={() => setI((i + 1) % list.length)}>Next</button>
            </div>
          )}
        </div>
      ) : (
        <div className="reviews-txt">
          <h2>Our customers say it better.</h2>
          <p>We keep what people tell us in the reviews highlight on our Instagram page.</p>
          <a className="btn" href={site.instagram.reviews} target="_blank" rel="noopener">Read the reviews</a>
        </div>
      )}
    </section>
  )
}

export function Gallery() {
  const root = useRef(null), strip = useRef(null)
  useTone(root, 'dark')
  const step = (d) => strip.current.scrollBy({ left: d * strip.current.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' })
  return (
    <section className="gallery" id="gallery" ref={root}>
      <header>
        <h2>Fresh from Instagram</h2>
        <div className="btns">
          <button type="button" className="round" onClick={() => step(-1)} aria-label="Previous photos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 8 12l6.5 7" /></svg></button>
          <button type="button" className="round" onClick={() => step(1)} aria-label="Next photos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 5 16 12l-6.500 7" /></svg></button>
        </div>
      </header>
      <ul className="strip" ref={strip} tabIndex={0} aria-label="Photos from Instagram"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) } }}>
        {gallery.map((g) => (
          <li key={g.img} style={{ '--r': g.r }}>
            <a href={`https://www.instagram.com/buttercreme.co/${g.p}/`} target="_blank" rel="noopener" aria-label={`${g.alt}. Opens the post on Instagram`}>
              <Photo name={g.img} w={g.w} ratio={g.r} sizes="(max-width:760px) 74vw, 30vw" alt="" />
            </a>
          </li>
        ))}
      </ul>
      <a className="text-link" href={site.instagram.url} target="_blank" rel="noopener">Follow @{site.instagram.handle}</a>
    </section>
  )
}

/* Scene five, the experience: the lid goes on, the fork goes with it. */
export function Packing() {
  const root = useRef(null)
  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5,
        onToggle: (s) => s.isActive && setTone('light') } })
        .fromTo('.pack-open', { rotate: -30, scale: 0.86 }, { rotate: 0, scale: 1, duration: 0.5, ease: 'power1.out' }, 0)
        .fromTo('.pack-lid', { scale: 1.5, autoAlpha: 0, yPercent: -34, rotate: 24 }, { autoAlpha: 1, duration: 0.14 }, 0.2)
        .to('.pack-lid', { scale: 1, yPercent: 0, rotate: 0, duration: 0.32, ease: 'power3.in' }, 0.2)
        .to('.pack-tub', { scale: 0.972, duration: 0.025, ease: 'power2.out' }, 0.52)
        .to('.pack-tub', { scale: 1, duration: 0.06, ease: 'power2.out' }, 0.545)
        .to('.pack-a', { autoAlpha: 0, duration: 0.06 }, 0.46)
        .fromTo('.pack-b .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 0.12, stagger: 0.03, ease: 'power3.out' }, 0.54)
        .to('.pack-tub', { x: () => (innerWidth > innerHeight * 0.95 ? innerWidth * 0.03 : 0), y: () => innerHeight * (innerWidth > innerHeight * 0.95 ? -0.065 : 0.02), duration: 0.2, ease: 'power2.inOut' }, 0.6)
        .fromTo('.pack-box', { yPercent: 130, rotate: 9 }, { yPercent: 0, rotate: -5, duration: 0.24, ease: 'power3.out' }, 0.68)
        .to({}, { duration: 0.08 })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="pack" ref={root} aria-label="Packed for you">
      <div className="pack-view">
        <p className="pack-a">Baked. Topped. Ready.</p>
        <p className="pack-b"><span className="ln"><span>Lid on, fork in,</span></span>{' '}<span className="ln"><span>out the door.</span></span></p>
        <div className="pack-tub">
          <Photo className="pack-open" name="tub-nut9" w={840} small={360} sizes="60vmin" alt="An open Nutella brownie tub" />
          <Photo className="pack-lid" name="tub-lid" w={860} small={360} sizes="60vmin" alt="The same size tub with its clear lid on and a wooden fork on top" />
        </div>
        <Photo className="pack-box" name="g-box6" w={684} ratio={684 / 840} sizes="26vw" alt="Six brownies in a white Buttercreme gift box" />
      </div>
    </section>
  )
}
