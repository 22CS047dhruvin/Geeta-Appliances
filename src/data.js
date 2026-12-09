// All product details live here. Sizes come from the Geeta Appliances size chart.
// To add capacity, fill the `capacity` array (same order as `sizes`), e.g. ['1.5 L', '2 L', ...]

// ---- PRODUCT PHOTOS: loaded automatically from src/assets/products/<product-id>/ ----
// Folder name = product id below (kadai, tasara, tope, sauce-pan, fry-pan, multi-kadai, pressure-cooker).
// Put photos there named 01-..., 02-... : 01 is the cover, all of them show in the viewer.
const found = import.meta.glob('./assets/products/*/*.{jpg,jpeg,png,webp,avif,svg,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' })
const holders = import.meta.glob('./assets/placeholders/*.svg', { eager: true, import: 'default' })
const IMAGES = {}
Object.entries(found).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).forEach(([path, url]) => {
  const id = path.split('/')[3]
  ;(IMAGES[id] ||= []).push(url)
})
const holder = (id) => holders[`./assets/placeholders/${id}.svg`] || holders['./assets/placeholders/sauce-pan.svg']

export const COMPANY = {
  name: 'Geeta Appliances',
  email: 'geetaappliances5@gmail.com',
  insta: 'geeta_appliances',
  people: [
    ['Mr. Nilaykumar Vaidya', 'Director'],
    ['Miss Dhruti Vaidya', 'Managing Director'],
    ['Mr. Vatsal Vairagi', 'Managing Director'],
  ],
}

export const COMMON = ['Triply construction for even heat', 'Works on gas and induction', 'Easy to clean stainless steel']

export const PRODUCTS = [
  { id: 'pressure-cooker', name: 'Pressure Cooker', tag: 'Safe, fast, even cooking',
    fx: 'steam', move: 'shake', label: 'Building pressure...', sizes: [], capacity: [],
    lead: 'Cooks food quickly under pressure, with safety features built into the lid and body.',
    uses: ['Dal, rice and curries in minutes', 'Steaming vegetables and idli', 'Cooking on gas and induction'] },
  { id: 'kadai', name: 'Kadai', tag: 'Deep frying and rich curries',
    fx: 'flame', move: 'toss', label: 'On the flame', sizes: ['18 cm', '20 cm', '22 cm', '24 cm', '26 cm', '28 cm'], capacity: [],
    lead: 'A deep, round-bottom kadai with riveted handles and a fitted lid.',
    uses: ['Deep frying pakoras and puri', 'Sabzi and curries', 'Tossing and stir frying'] },
  { id: 'tasara', name: 'Tasara', tag: 'Slow cooking, simmering and serving',
    fx: 'ring', move: 'spin', label: 'Heating evenly', sizes: ['18 cm', '20 cm', '22 cm', '24 cm', '26 cm', '28 cm'], capacity: [],
    lead: 'A wide, handle-free tasara with a brushed steel inside and a polished rim.',
    uses: ['Slow cooking and simmering', 'Serving hot food', 'Boiling and reducing'] },
  { id: 'sauce-pan', name: 'Sauce Pan', tag: 'Tea, milk and quick sauces',
    fx: 'bubble', move: 'wobble', label: 'Simmering', sizes: ['14 cm', '16 cm', '18 cm'], capacity: [],
    lead: 'A compact pan with a long handle for small-batch cooking.',
    uses: ['Tea and milk', 'Sauces and soups', 'Reheating'] },
  { id: 'tope', name: 'Tope', tag: 'Boiling, dal and everyday cooking',
    fx: 'steam', move: 'lift', label: 'Coming to a boil', sizes: ['14 cm', '16 cm', '18 cm', '20 cm'], capacity: [],
    lead: 'A deep, straight-sided pot with a wide polished rim.',
    uses: ['Boiling and blanching', 'Dal and kadhi', 'Storing and serving'] },
  { id: 'fry-pan', name: 'Fry Pan', tag: 'Quick frying and searing',
    fx: 'spark', move: 'flip', label: 'Sizzling', sizes: ['20 cm', '22 cm', '24 cm'], capacity: [],
    lead: 'A flat-base pan with a long handle that heats fast and evenly.',
    uses: ['Shallow frying and searing', 'Omelettes and parathas', 'Sauteing vegetables'] },
  { id: 'multi-kadai', name: 'Multi Kadai', tag: 'Appe, snacks and small portions',
    fx: 'pop', move: 'spin', label: 'Many dishes, one vessel', sizes: ['26 cm'], capacity: [],
    lead: 'One kadai with multiple cooking plates for snacks and small portions.',
    uses: ['Paniyaram and appe', 'Mini snacks', 'Cooking several portions at once'] },
]

const isSvg = (u) => /svg/i.test(u)
PRODUCTS.forEach((p) => {
  const all = IMAGES[p.id] || []
  p.cover = all.find(isSvg) || holder(p.id)        // animated drawing: used on the home page, cards and cooking animation
  const photos = all.filter((u) => !isSvg(u))       // real photos: shown only when a product is opened
  p.hasPhotos = photos.length > 0
  p.images = p.hasPhotos ? photos : [p.cover]
})

// Bold colour per product: c = background, i = readable text colour on it
export const THEME = {
  'pressure-cooker': { c: '#FF4B2B', i: '#ffffff' },
  kadai: { c: '#FFC400', i: '#14103A' },
  tasara: { c: '#2E5BFF', i: '#ffffff' },
  'sauce-pan': { c: '#00C2A8', i: '#14103A' },
  tope: { c: '#FF3D81', i: '#ffffff' },
  'fry-pan': { c: '#8B3DFF', i: '#ffffff' },
  'multi-kadai': { c: '#FF8A00', i: '#14103A' },
}
