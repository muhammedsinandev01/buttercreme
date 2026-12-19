/*
 * Build-time SEO, read from src/data/site.js and src/data/products.js so there is
 * only one place to edit. Adds the link-preview image, canonical link and Google's
 * business details (with the full menu and prices) to index.html, and writes
 * robots.txt and sitemap.xml into the finished site.
 */
import { site } from './src/data/site.js'
import { occasions, products } from './src/data/products.js'

export function seo() {
  const url = site.url.trim() ? site.url.trim().replace(/\/*$/, '/') : ''
  const abs = (path) => (url ? new URL(path, url).href : './' + path)
  const phone = site.whatsappNumber.replace(/\D/g, '')
  const prices = [...products.flatMap((p) => p.sizes.map((s) => s.price)), ...occasions.map((o) => o.price).filter(Boolean)]
  const offer = (price, name) => ({ '@type': 'Offer', price, priceCurrency: 'INR', ...(name && { name }) })

  const business = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: site.name,
    description: 'Homemade brownie tubs, cakes, cookies and donuts, made to order in Taliparamba, Kannur.',
    ...(url && { url, image: abs('img/og.jpg'), logo: abs('img/apple-touch-icon.png') }),
    ...(phone && { telephone: '+' + phone }),
    address: { '@type': 'PostalAddress', addressLocality: 'Taliparamba', addressRegion: 'Kerala', addressCountry: 'IN' },
    areaServed: 'Kannur, Kerala',
    servesCuisine: ['Desserts', 'Brownies', 'Cakes'],
    priceRange: `₹${Math.min(...prices)}–₹${Math.max(...prices)}`,
    sameAs: [site.instagram.url],
    hasMenu: {
      '@type': 'Menu',
      name: `${site.name} menu`,
      hasMenuSection: [
        { '@type': 'MenuSection', name: 'Brownie tubs', hasMenuItem: products.map((p) => ({
          '@type': 'MenuItem', name: `${p.name} brownie tub`, description: p.text, offers: p.sizes.map((s) => offer(s.price, s.label)),
        })) },
        { '@type': 'MenuSection', name: 'Cakes, boxes and more', hasMenuItem: occasions.map((o) => ({
          '@type': 'MenuItem', name: o.name, description: o.text, ...(o.price && { offers: offer(o.price) }),
        })) },
      ],
    },
  }

  const meta = (property, content) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' })

  return {
    name: 'buttercreme-seo',
    transformIndexHtml() {
      return [
        meta('og:image', abs('img/og.jpg')),
        meta('og:image:width', '1200'),
        meta('og:image:height', '630'),
        meta('og:image:alt', 'Buttercreme brownie tubs'),
        ...(url ? [meta('og:url', url), { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' }] : []),
        // '<' is escaped so nothing in the menu text can close the script early.
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(business).replace(/</g, '\\u003c'), injectTo: 'head' },
      ]
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}sitemap.xml\n` : ''}` })
      if (!url) {
        this.warn('site.url is empty in src/data/site.js: link previews will not show the photo, and sitemap.xml is skipped until it is set.')
        return
      }
      const day = new Date().toISOString().slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source:
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}</loc><lastmod>${day}</lastmod></url>\n</urlset>\n` })
    },
  }
}
