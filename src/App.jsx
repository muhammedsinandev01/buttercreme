import { useEffect } from 'react'
import { ScrollTrigger, startSmoothScroll, still, watchDirection, watchTones } from './lib/motion'
import { CartDrawer, CartProvider } from './components/cart'
import { Nav } from './components/Nav'
import { Hero } from './sections/Hero'
import { Craft, Drizzle } from './sections/Craft'
import { Indulgence } from './sections/Indulgence'
import { Collection } from './sections/Collection'
import { Menu, Occasions } from './sections/Menu'
import { Gallery, Packing, Reviews, Story, Why } from './sections/Brand'
import { Footer, Order } from './sections/Order'

export default function App() {
  useEffect(() => {
    const stop = startSmoothScroll(), unwatch = watchDirection()
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    const tones = still && watchTones({ '.hero': 'dark', '.craft': 'light', '.indulge': 'dark', '.collect': 'dark', '.menu': 'light', '.occ': 'light',
      '.story': 'dark', '.why': 'light', '.reviews': 'light', '.gallery': 'dark', '.pack': 'light', '.order': 'dark', '.foot': 'dark' })
    return () => { stop(); unwatch(); tones && tones() }
  }, [])
  return (
    <CartProvider>
      <a className="skip" href="#menu">Skip to the menu</a>
      <Nav />
      <main>
        <Hero />
        <Craft />
        <Drizzle />
        <Indulgence />
        <Collection />
        <Menu />
        <Occasions />
        <Story />
        <Why />
        <Reviews />
        <Gallery />
        <Packing />
        <Order />
      </main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  )
}
