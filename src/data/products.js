/*
 * Names, prices and sizes come from the two Buttercreme menu posters.
 * Descriptions marked (menu) are the client's wording. The others describe what is
 * visible in the client's photographs and should be confirmed.
 * photo: 'real' is a photograph, 'menu' is the client's own menu artwork.
 */
const s = (...pairs) => pairs.map(([label, price]) => ({ label, price }))

export const products = [
  { id: 'nutella', name: 'Nutella', kind: 'Brownie tub', img: 'nutella', w: 1000, photo: 'real',
    text: 'Fudgy brownie layered with creamy Nutella and drizzle.', // (menu)
    sizes: s(['250 g', 279]) },
  { id: 'nutella-ferrero', name: 'Nutella Ferrero', kind: 'Brownie tub', img: 'ferrero', w: 720, photo: 'real',
    text: 'Nutella, Ferrero Rocher, hazelnuts and chocolate drizzle.', // (menu)
    sizes: s(['250 g', 319]) },
  { id: 'choco-truffle', name: 'Choco Truffle', kind: 'Brownie tub', img: 'truffle', w: 800, photo: 'real',
    text: 'Chocolate ganache topped with chocolate balls.', // (menu)
    sizes: s(['250 g', 259]) },
  { id: 'kinder', name: 'Kinder', kind: 'Brownie tub', img: 'kinder', w: 900, photo: 'real',
    text: 'Rich, fudgy brownie under white and milk chocolate, loaded with Kinder.',
    sizes: s(['150 g', 169], ['250 g', 269], ['500 g', 499]) },
  { id: 'kinder-bueno', name: 'Kinder Bueno', kind: 'Brownie tub', img: 'bueno', w: 900, photo: 'real',
    text: 'White chocolate piped over brownie, with broken pieces of Kinder Bueno.',
    sizes: s(['150 g', 179], ['250 g', 279], ['500 g', 529]) },
  { id: 'classic', name: 'Classic Brownie', kind: 'Brownie tub', img: 'classic', w: 820, photo: 'real',
    text: 'Rich fudgy brownie with silky chocolate ganache.', // (menu)
    sizes: s(['250 g', 249]) },
  { id: 'pistachio-kunafa', name: 'Pistachio Kunafa', kind: 'Brownie tub', img: 'kunafa', w: 560, photo: 'menu',
    text: 'Pistachio cream and crisp kunafa strands over brownie.',
    sizes: s(['150 g', 199], ['250 g', 319], ['500 g', 599]) },
  { id: 'kitkat-truffle', name: 'KitKat Truffle', kind: 'Brownie tub', img: 'kitkat', w: 560, photo: 'menu',
    text: 'Chocolate brownie, ganache and crunchy KitKat pieces.', // (menu)
    sizes: s(['250 g', 289]) },
  { id: 'oreo', name: 'Oreo', kind: 'Brownie tub', img: 'oreo', w: 560, photo: 'menu',
    text: 'Chocolate brownie buried in whole and crushed Oreo.',
    sizes: s(['150 g', 149], ['250 g', 239], ['500 g', 449]) },
]

/* em: how wide the name sets, in ems, so each one can be sized to fill the screen. */
export const signatures = [
  { id: 'nutella', em: 3.2, bg: '#5a2c18', tone: 'dark', line: 'The most-loved tub we make.' },
  { id: 'nutella-ferrero', em: 6.5, bg: '#c08438', tone: 'light', line: 'Split Ferrero Rocher, hazelnut side up.' },
  { id: 'choco-truffle', em: 6.1, bg: '#26120b', tone: 'dark', line: 'Ganache poured until it pools.' },
  { id: 'kinder', em: 3.1, bg: '#eddcb6', tone: 'light', line: 'White and milk chocolate, feathered together.' },
  { id: 'kinder-bueno', em: 5.75, bg: '#d3aa6c', tone: 'light', line: 'Broken Bueno on piped white chocolate.' },
]

/* Made to order, seen on the client's Instagram. No price supplied, so each one is
 * added to the order as an enquiry and priced on WhatsApp. */
export const occasions = [
  { id: 'hamper', name: 'Dessert hamper', img: 'g-hamper', text: 'Six mini boxes: Nutella, crunchy, KitKat and Biscoff brownies, brookies and cookie pie. Swap in your favourites.' },
  { id: 'box-6', name: 'Brownie box of 6', img: 'g-box6', text: 'Six pieces, customised for birthdays and anniversaries.' },
  { id: 'box-9', name: 'Brownie box of 9', img: 'g-box9', text: 'Nine fudgy brownies, made for sharing.' },
  { id: 'tower', name: 'Brownie tower', img: 'g-tower', text: 'Stacked brownies, for birthdays that don’t need cake.' },
  { id: 'red-velvet', name: 'Red velvet cake', img: 'g-redvelvet', text: 'Covered in red velvet crumb, with a topper if you want one.' },
  { id: 'truffle-cake', name: 'Choco truffle cake', img: 'g-chococake', text: 'Chocolate cake, piped all over and edged with chocolate chips.' },
  { id: 'pearl-cake', name: 'Vanilla pearl cake', img: 'g-pearl', text: 'Vanilla cake in whipped cream, scattered with pearls.' },
  { id: 'milk-cake', name: 'Milk cake', img: 'g-milkcake', text: 'Tres leches under cream and slivered almonds.' },
  { id: 'donuts', name: 'Donuts', img: 'g-donuts', text: 'Soft, fluffy and chocolate-dipped.' },
  { id: 'cookie-pie', name: 'Cookie pie', img: 'g-hand-cookiepie', text: 'A whole tub of scoopable cookie: crisp edges, soft centre.' },
  { id: 'biscoff', name: 'Biscoff brownie tub', img: 'g-hand-biscoff', text: 'Biscoff spread, biscuit crumb and fudgy brownie.' },
  { id: 'cookies', name: 'Choco chip cookies', img: 'g-hand-cookies', price: 199, text: 'Soft, buttery and loaded with choco chips.' },
]

export const gallery = [
  { img: 'g-hand-nutella', w: 684, r: 3 / 4, p: 'p/DgPwtRhEtAw', alt: 'A hand holding a Nutella brownie tub' },
  { img: 'g-redvelvet', w: 913, r: 1, p: 'p/DhDb0ASko4D', alt: 'Red velvet cake with a gold birthday topper' },
  { img: 'g-donuts', w: 684, r: 3 / 4, p: 'p/DgfHtP0EsvK', alt: 'Chocolate-dipped donuts in a baking tin' },
  { img: 'g-hand-kinder', w: 684, r: 3 / 4, p: 'p/DcsJIjZk89X', alt: 'A hand holding a Kinder brownie tub' },
  { img: 'g-hamper', w: 783, r: 783 / 910, p: 'p/DhIOXMTkjh2', alt: 'Dessert hamper with six mini boxes' },
  { img: 'g-chococake', w: 684, r: 3 / 4, p: 'p/Dg2M2QUkjpk', alt: 'Choco truffle cake with gold birthday lettering' },
  { img: 'g-hand-biscoff', w: 684, r: 3 / 4, p: 'p/DdjAe5yk2Wa', alt: 'A hand holding a Biscoff brownie tub' },
  { img: 'g-pearl', w: 913, r: 1, p: 'p/Df7FeMXkoCx', alt: 'White vanilla cake with pearls' },
  { img: 'g-tower', w: 684, r: 3 / 4, p: 'p/DfeygFBk0BF', alt: 'Birthday brownie tower' },
  { img: 'g-hand-cookies', w: 684, r: 3 / 4, p: 'p/Dd3p-LlE5DO', alt: 'A tub of choco chip cookies' },
]

export const byId = Object.fromEntries([...products, ...occasions].map((p) => [p.id, p]))
