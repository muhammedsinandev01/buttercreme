/*
 * Everything the client may need to change lives in this file and products.js.
 * Anything left as '' or [] has not been supplied yet. The site handles each gap
 * gracefully, so nothing here needs a placeholder.
 */
export const site = {
  name: 'Buttercreme',

  // The site's public address once it has one, e.g. 'https://buttercreme.in/'.
  // Used at build time for link previews (WhatsApp, Instagram, Facebook), the
  // canonical link, Google's business details and sitemap.xml.
  url: 'https://buttercreme.vercel.app/',

  // WhatsApp number in full international format, digits only. Example: 91XXXXXXXXXX
  // While empty, the order button opens WhatsApp with the message written and the
  // customer chooses the Buttercreme chat. Once filled, it opens that chat directly.
  whatsappNumber: '919567901925',

  instagram: {
    handle: 'buttercreme.co',
    url: 'https://www.instagram.com/buttercreme.co/',
    dm: 'https://ig.me/m/buttercreme.co',
    reviews: 'https://www.instagram.com/stories/highlights/17936434719097894/',
  },

  place: 'Taliparamba, Kannur, Kerala',

  // Shown in the order form. Leave '' until the client confirms areas and charges.
  deliveryNote: '',

  // How many days ahead an order must be placed. 1 means the earliest date is
  // tomorrow; 0 allows same-day orders.
  leadDays: 1,

  // FSSAI registration or licence number, shown in the footer once supplied.
  fssai: '',

  // Optional baking footage. Put an .mp4 in /public/video and set e.g. 'video/craft.mp4'.
  // It replaces the first photograph in the craft section.
  craftVideo: '',

  // Real customer reviews only: { quote: '', name: '' }. The section switches from
  // the Instagram link to the quotes as soon as there is one entry here.
  reviews: [],
}
