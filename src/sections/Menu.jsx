import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, setTone, still } from '../lib/motion'
import { occasions, products } from '../data/products'
import { rupees } from '../lib/order'
import { useCart } from '../components/cart'
import { Photo, Qty, Tub } from '../components/ui'

const toneOn = (ref, tone) => {
  if (still) return
  const st = ScrollTrigger.create({ trigger: ref.current, start: 'top 40px', end: 'bottom 40px', onToggle: (s) => s.isActive && setTone(tone) })
  return () => st.kill()
}
export const useTone = (ref, tone) => useLayoutEffect(() => toneOn(ref, tone), [ref, tone])

function Product({ p }) {
  const { add } = useCart()
  const mid = p.sizes.findIndex((s) => s.label === '250 g')
  const [size, setSize] = useState(Math.max(0, mid))
  const [qty, setQty] = useState(1)
  const [done, setDone] = useState(false)
  const img = useRef(null), timer = useRef(0)
  const s = p.sizes[size]
  const put = () => {
    add(p.id, size, qty, img.current)
    setQty(1); setDone(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setDone(false), 1600)
  }
  return (
    <li className="product">
      <div className="product-tub"><Tub product={p} ref={img} sizes="(max-width:620px) 60vw, (max-width:1000px) 38vw, 24vw" /></div>
      <div className="product-txt">
        <h3>{p.name}</h3>
        <p>{p.text}</p>
        <fieldset className="sizes">
          <legend className="sr">Size of {p.name} tub</legend>
          {p.sizes.map((o, i) => (
            <label key={o.label}>
              <input type="radio" name={'size-' + p.id} checked={i === size} onChange={() => setSize(i)} />
              <span>{o.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="buy">
          <b className="price">{rupees(s.price * qty)}</b>
          <Qty value={qty} onChange={setQty} label={p.name} />
          <button type="button" className="btn" onClick={put} aria-label={`Add ${qty} ${p.name} brownie tub, ${s.label}, to cart`}>{done ? 'Added' : 'Add to cart'}</button>
        </div>
      </div>
    </li>
  )
}

export function Menu() {
  const root = useRef(null)
  useTone(root, 'light')
  return (
    <section className="menu" id="menu" ref={root}>
      <header>
        <h2>Brownie tubs</h2>
        <p>Nine flavours, made fresh to order. A 250 g tub is made for sharing, though nobody will check.</p>
      </header>
      <ul className="products">{products.map((p) => <Product key={p.id} p={p} />)}</ul>
    </section>
  )
}

export function Occasions() {
  const root = useRef(null)
  const [on, setOn] = useState(0)
  const { add, items } = useCart()
  const has = new Set(items.map((i) => i.id))
  useTone(root, 'light')

  // The round photo follows the row being read, and the row being pointed at.
  useLayoutEffect(() => {
    if (still) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.occ-list li').forEach((li, i) => {
        ScrollTrigger.create({ trigger: li, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && setOn(i) })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="occ" id="occasions" ref={root}>
      <header>
        <h2>Cakes, boxes and everything else</h2>
        <p>Made to order and easy to customise. Add what you like, tell us the occasion, and we’ll confirm the price on WhatsApp.</p>
      </header>
      <div className="occ-body">
        <div className="occ-lens" aria-hidden="true">
          {occasions.map((o, i) => (
            <Photo key={o.id} className={i === on ? 'on' : ''} name={o.img} w={o.img === 'g-milkcake' ? 476 : 420} small={9999} />
          ))}
        </div>
        <ul className="occ-list">
          {occasions.map((o, i) => (
            <li key={o.id} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} className={i === on ? 'on' : ''}>
              <Photo className="occ-thumb" name={o.img} w={o.img === 'g-milkcake' ? 476 : 420} small={9999} alt={o.name} />
              <div>
                <h3>{o.name}</h3>
                <p>{o.text}</p>
              </div>
              <button type="button" className="btn small" onClick={() => add(o.id)} aria-label={`Add ${o.name} to your order`}>
                {has.has(o.id) ? 'Add another' : o.price ? `Add, ${rupees(o.price)}` : 'Add to order'}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
