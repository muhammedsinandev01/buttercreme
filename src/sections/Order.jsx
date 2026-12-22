import { useEffect, useMemo, useRef, useState } from 'react'
import { useCart, CartLines, CartTotal } from '../components/cart'
import { Jump, Wordmark } from '../components/ui'
import { earliestDate, leadDays, orderMessage, whatsappHref } from '../lib/order'
import { site } from '../data/site'
import { useTone } from './Menu'

/* Indian mobile numbers read as +91 95679 01925; anything else is shown as given. */
const phone = (n) => {
  const d = n.replace(/\D/g, '')
  return d.length === 12 && d.startsWith('91') ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : '+' + d
}

const ahead = leadDays === 0 ? '' : leadDays === 1 ? 'Everything is baked to order, so the earliest day is tomorrow.'
  : `Everything is baked to order, so please give us ${leadDays} days.`

export function Order() {
  const root = useRef(null)
  const { lines, items, form, setForm, clear } = useCart()
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)
  useTone(root, 'dark')
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => document.documentElement.classList.toggle('at-order', e.isIntersecting), { rootMargin: '-30% 0px -10%' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  const set = (k) => (e) => { setSent(false); setForm((f) => ({ ...f, [k]: e.target.value })) }
  const first = earliestDate()
  const errors = {
    name: form.name.trim() ? '' : 'Tell us who the order is for.',
    address: form.mode === 'pickup' || form.address.trim().length > 7 ? '' : 'Add the address we should deliver to.',
    date: !form.date || form.date >= first ? '' : leadDays ? 'Choose a later day. ' + ahead : 'Choose today or a later day.',
  }
  const ok = !errors.name && !errors.address && !errors.date
  const text = useMemo(() => orderMessage(lines, form), [lines, form])

  const send = (e) => {
    if (ok) { setSent(true); return }
    e.preventDefault()
    setTried(true)
    document.getElementById('f-' + ['name', 'address', 'date'].find((k) => errors[k]))?.focus()
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(text) } catch {
      const t = document.createElement('textarea')
      t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove()
    }
    setCopied(true); setTimeout(() => setCopied(false), 2200)
  }
  const bad = (k) => tried && errors[k]

  return (
    <section className="order" id="order" ref={root}>
      <header>
        <h2>Order on WhatsApp</h2>
        <p>Fill this in and we’ll write the message for you. You can read it before it goes.</p>
      </header>

      {!items.length ? (
        <div className="order-empty">
          <p>Your order is empty. Choose a tub, a box or a cake and it will show up here.</p>
          <Jump to="menu" className="btn">See the menu</Jump>
        </div>
      ) : (
        <div className="order-grid">
          <form onSubmit={(e) => e.preventDefault()} noValidate>
            <h3>Your order</h3>
            <CartLines />
            <CartTotal />

            <h3>Your details</h3>
            <div className="field">
              <label htmlFor="f-name">Name</label>
              <input id="f-name" autoComplete="name" value={form.name} onChange={set('name')} aria-invalid={!!bad('name')} aria-describedby="e-name" />
              <p className="err" id="e-name">{bad('name')}</p>
            </div>
            <fieldset className="modes">
              <legend>How should it reach you?</legend>
              {[['delivery', 'Deliver it'], ['pickup', 'I’ll pick it up']].map(([v, l]) => (
                <label key={v}><input type="radio" name="mode" value={v} checked={form.mode === v} onChange={set('mode')} /><span>{l}</span></label>
              ))}
            </fieldset>
            {form.mode === 'delivery' && (
              <>
                <div className="field">
                  <label htmlFor="f-address">Delivery address</label>
                  <textarea id="f-address" rows="3" autoComplete="street-address" value={form.address} onChange={set('address')} aria-invalid={!!bad('address')} aria-describedby="e-address" />
                  <p className="err" id="e-address">{bad('address')}</p>
                </div>
                <div className="field">
                  <label htmlFor="f-landmark">Landmark <i>optional</i></label>
                  <input id="f-landmark" value={form.landmark} onChange={set('landmark')} />
                </div>
                <p className="hint">{site.deliveryNote || 'We deliver locally around Kannur. We’ll confirm your area and the delivery charge on WhatsApp.'}</p>
              </>
            )}
            <div className="field">
              <label htmlFor="f-date">Needed on <i>optional</i></label>
              <input id="f-date" type="date" min={first} value={form.date} onChange={set('date')} aria-invalid={!!bad('date')} aria-describedby={ahead ? 'e-date h-date' : 'e-date'} />
              <p className="err" id="e-date">{bad('date')}</p>
              {ahead && <p className="field-hint" id="h-date">{ahead}</p>}
            </div>
            <div className="field">
              <label htmlFor="f-note">Anything else? <i>optional</i></label>
              <textarea id="f-note" rows="2" placeholder="The occasion, a message for the topper, allergies" value={form.note} onChange={set('note')} />
            </div>
          </form>

          <aside className="slip" aria-label="Your message">
            <Wordmark />
            <pre>{text}</pre>
            <a className="btn" href={whatsappHref(text)} target="_blank" rel="noopener" onClick={send}>Send on WhatsApp</a>
            <button type="button" className="text-btn" onClick={copy}>{copied ? 'Message copied' : 'Copy the message instead'}</button>
            <p className="slip-note" role="status">
              {sent ? <>WhatsApp has your order ready. Press send there to finish. <button type="button" className="text-btn" onClick={() => { clear(); setSent(false) }}>Clear this order</button></>
                : site.whatsappNumber ? 'Opens our chat with this message written out. Nothing is paid here.'
                  : 'Opens WhatsApp with this message written out, so you can choose our chat and press send. Nothing is paid here.'}
            </p>
          </aside>
        </div>
      )}
    </section>
  )
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-grid">
        <div>
          <h2>Say hello</h2>
          <a className="foot-big" href={site.instagram.dm} target="_blank" rel="noopener">Message @{site.instagram.handle}</a>
          {site.whatsappNumber && <a className="foot-big" href={whatsappHref('Hello Buttercreme!')} target="_blank" rel="noopener">WhatsApp {phone(site.whatsappNumber)}</a>}
        </div>
        <address>{site.place}<br />Local delivery and pickup{site.fssai && <><br />FSSAI no. {site.fssai}</>}</address>
        <nav aria-label="Footer">
          <Jump to="menu">Menu</Jump>
          <Jump to="occasions">Cakes and boxes</Jump>
          <Jump to="story">Our story</Jump>
          <Jump to="gallery">Gallery</Jump>
          <Jump to="order">Order</Jump>
        </nav>
      </div>
      <Wordmark className="foot-mark" />
      <p className="foot-end">© {new Date().getFullYear()} Buttercreme. Homemade desserts from Kannur.</p>
    </footer>
  )
}
