import { site } from '../data/site'
import { byId } from '../data/products'

export const rupees = (n) => '₹' + n.toLocaleString('en-IN')

/* The first day an order can be ready, as YYYY-MM-DD in the visitor's own time. */
export const leadDays = Math.max(0, Math.floor(Number(site.leadDays) || 0))
export function earliestDate() {
  const d = new Date()
  d.setDate(d.getDate() + leadDays)
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
}

export function describe(line) {
  const p = byId[line.id]
  const size = p.sizes?.[line.size]
  const price = size ? size.price : p.price ?? null
  return {
    ...line,
    key: line.id + ':' + (line.size ?? 0),
    product: p,
    title: p.kind === 'Brownie tub' ? `${p.name} brownie tub` : p.name,
    sizeLabel: size?.label ?? '',
    price,
    total: price == null ? null : price * line.qty,
  }
}

export function totals(lines) {
  const items = lines.map(describe)
  return {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + (i.total ?? 0), 0),
    unpriced: items.filter((i) => i.total == null),
  }
}

const niceDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' })
}

export function orderMessage(lines, f) {
  const { items, total, unpriced } = totals(lines)
  const priced = items.filter((i) => i.total != null)
  const row = (i) => `${i.qty} x ${i.title}${i.sizeLabel ? `, ${i.sizeLabel}` : ''}`
  const out = ['Hello Buttercreme, I would like to order:', '']
  priced.forEach((i) => out.push(`${row(i)}: ${rupees(i.total)}`))
  if (priced.length) out.push(`Total: ${rupees(total)}` + (f.mode === 'delivery' ? ' (before delivery)' : ''))
  if (unpriced.length) {
    if (priced.length) out.push('')
    out.push('Please share the price for:')
    unpriced.forEach((i) => out.push(row(i)))
  }
  out.push('')
  if (f.name) out.push(`Name: ${f.name.trim()}`)
  out.push(f.mode === 'delivery' ? `Deliver to: ${(f.address || '').trim()}` : 'I will pick it up')
  if (f.mode === 'delivery' && f.landmark) out.push(`Landmark: ${f.landmark.trim()}`)
  if (f.date) out.push(`Needed on: ${niceDate(f.date)}`)
  if (f.note) out.push(`Note: ${f.note.trim()}`)
  return out.join('\n')
}

export const whatsappHref = (text) =>
  `https://wa.me/${site.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
