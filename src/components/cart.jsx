import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LazyMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { earliestDate, rupees, totals } from '../lib/order'
import { byId } from '../data/products'
import { goTo, gsap, lockScroll, still } from '../lib/motion'
import { Photo, Qty } from './ui'

const features = () => import('../lib/motionFeatures').then((f) => f.default)
const Ctx = createContext(null)
export const useCart = () => useContext(Ctx)

const KEY = 'buttercreme.order.v1'
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}
const blank = { name: '', mode: 'delivery', address: '', landmark: '', date: '', note: '' }

/* A saved order can be from an older menu. Keep only lines that still match a product
   and one of its sizes, so a renamed or removed item can never break the page. */
const savedLines = (ls) => (Array.isArray(ls) ? ls : []).flatMap((l) => {
  const p = byId[l?.id], size = l?.size ?? 0, qty = Math.min(50, Math.floor(Number(l?.qty)))
  if (!p || !(qty >= 1) || !Number.isInteger(size) || (p.sizes ? !p.sizes[size] : size !== 0)) return []
  return { id: l.id, size, qty }
})

/* Saved details keep their text, but never a date that has already gone by. */
const savedForm = (f) => {
  const out = { ...blank }
  for (const k in blank) if (typeof f?.[k] === 'string') out[k] = f[k]
  if (out.mode !== 'pickup') out.mode = 'delivery'
  if (out.date && out.date < earliestDate()) out.date = ''
  return out
}

export function CartProvider({ children }) {
  const [saved] = useState(load)
  const [lines, setLines] = useState(() => savedLines(saved.lines))
  const [form, setForm] = useState(() => savedForm(saved.form))
  const [open, setOpen] = useState(false)
  const [said, say] = useState('')

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ lines, form })) } catch { /* private mode */ }
  }, [lines, form])

  const add = useCallback((id, size = 0, qty = 1, from) => {
    setLines((ls) => {
      const i = ls.findIndex((l) => l.id === id && (l.size ?? 0) === size)
      if (i < 0) return [...ls, { id, size, qty }]
      return ls.map((l, k) => (k === i ? { ...l, qty: Math.min(50, l.qty + qty) } : l))
    })
    say(totals([{ id, size, qty }]).items[0].title + ' added to your order')
    if (from) dropIn(from)
  }, [])
  const setQty = useCallback((key, qty) => {
    setLines((ls) => ls.flatMap((l) => (l.id + ':' + (l.size ?? 0) !== key ? l : qty < 1 ? [] : { ...l, qty })))
  }, [])
  const sum = useMemo(() => totals(lines), [lines])
  const value = { lines, ...sum, add, setQty, clear: () => setLines([]), form, setForm, open, setOpen }
  return (
    <Ctx.Provider value={value}>
      <LazyMotion features={features}>{children}</LazyMotion>
      <p className="sr" role="status">{said}</p>
    </Ctx.Provider>
  )
}

/* The tub itself travels to the cart button. */
function dropIn(img) {
  const to = document.getElementById('cart-button')?.getBoundingClientRect()
  if (still || !to || !img) return
  const a = img.getBoundingClientRect()
  const c = img.cloneNode()
  c.removeAttribute('loading')
  Object.assign(c.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', zIndex: 90, pointerEvents: 'none', margin: 0, borderRadius: '50%', objectFit: 'cover' })
  document.body.append(c)
  const s = to.width / a.width
  gsap.timeline({ onComplete: () => c.remove() })
    .to(c, { x: to.left + to.width / 2 - a.left - a.width / 2, duration: 0.85, ease: 'power2.inOut' }, 0)
    .to(c, { y: to.top + to.height / 2 - a.top - a.height / 2, duration: 0.85, ease: 'back.in(1.1)' }, 0)
    .to(c, { scale: s, rotate: 200, duration: 0.85, ease: 'power2.in' }, 0)
    .fromTo('#cart-button', { scale: 1 }, { scale: 1.18, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.82)
}

export function CartLine({ item }) {
  const { setQty } = useCart()
  const p = item.product
  return (
    <m.li layout={!still} className="line" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ type: 'spring', stiffness: 420, damping: 40 }}>
      <Photo className="line-img" name={p.w ? 'tub-' + p.img : p.img} w={p.w ? 360 : p.img === 'g-milkcake' ? 476 : 420} small={9999} sizes="64px" />
      <div className="line-txt">
        <b>{item.title}</b>
        <span>{[item.sizeLabel, item.total == null ? 'Priced on WhatsApp' : rupees(item.price)].filter(Boolean).join(', ')}</span>
      </div>
      <Qty value={item.qty} min={0} onChange={(q) => setQty(item.key, q)} label={item.title} />
      <span className="line-sum">{item.total == null ? '' : rupees(item.total)}</span>
    </m.li>
  )
}

export function CartLines() {
  const { items } = useCart()
  return <ul className="lines"><AnimatePresence initial={false}>{items.map((i) => <CartLine key={i.key} item={i} />)}</AnimatePresence></ul>
}

export function CartTotal() {
  const { total, unpriced, items, form } = useCart()
  if (!items.length) return null
  return (
    <div className="total">
      <span>Total{form.mode === 'delivery' ? ' before delivery' : ''}</span>
      <b>{total ? rupees(total) : 'On WhatsApp'}</b>
      {unpriced.length > 0 && total > 0 && <small>Not counting {unpriced.length === 1 ? 'the item' : `${unpriced.length} items`} we’ll price on WhatsApp.</small>}
    </div>
  )
}

export function CartDrawer() {
  const { open, setOpen, items } = useCart()
  const panel = useRef(null)
  const back = useRef(null)

  useEffect(() => {
    if (!open) return
    back.current = document.activeElement
    lockScroll(true)
    panel.current?.focus()
    const key = (e) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key !== 'Tab') return
      const f = [...panel.current.querySelectorAll('a[href],button:not(:disabled)')]
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); lockScroll(false); back.current?.focus?.({ preventScroll: true }) }
  }, [open, setOpen])

  const leave = (id) => { setOpen(false); setTimeout(() => goTo(id), 60) }
  return (
    <AnimatePresence>
      {open && (
        <div className="drawer" key="drawer">
          <m.div className="drawer-shade" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <m.aside ref={panel} className="drawer-panel" role="dialog" aria-modal="true" aria-label="Your order" tabIndex={-1} data-lenis-prevent
            initial={still ? { opacity: 0 } : { x: '100%' }} animate={still ? { opacity: 1 } : { x: 0 }} exit={still ? { opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 34 }}>
            <header>
              <h2>Your order</h2>
              <button type="button" className="text-btn" onClick={() => setOpen(false)}>Close</button>
            </header>
            {items.length ? (
              <>
                <CartLines />
                <footer>
                  <CartTotal />
                  <button type="button" className="btn" onClick={() => leave('order')}>Add your details</button>
                </footer>
              </>
            ) : (
              <div className="empty">
                <p>Nothing here yet. Pick a tub and it will land in this list.</p>
                <button type="button" className="btn" onClick={() => leave('menu')}>See the menu</button>
              </div>
            )}
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
