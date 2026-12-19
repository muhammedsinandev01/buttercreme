import { useCart } from './cart'
import { Jump, Wordmark } from './ui'
import { rupees } from '../lib/order'

export function Nav() {
  const { count, total, setOpen } = useCart()
  return (
    <>
      <header className="nav">
        <Jump to="top" className="nav-logo" aria-label="Buttercreme, back to top"><Wordmark /></Jump>
        <nav aria-label="Main">
          <Jump to="menu">Menu</Jump>
          <Jump to="occasions">Cakes and boxes</Jump>
          <Jump to="story">Our story</Jump>
        </nav>
        <button type="button" id="cart-button" className="cart-btn" onClick={() => setOpen(true)}
          aria-label={count ? `Your order, ${count} ${count === 1 ? 'item' : 'items'}` : 'Your order, empty'}>
          <span>{count}</span>
        </button>
      </header>
      {count > 0 && (
        <button type="button" className="dock" onClick={() => setOpen(true)}>
          <span>{count} {count === 1 ? 'item' : 'items'}{total ? `, ${rupees(total)}` : ''}</span><b>View order</b>
        </button>
      )}
    </>
  )
}
