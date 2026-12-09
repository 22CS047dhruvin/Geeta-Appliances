# Geeta Appliances website (React + Vite + Tailwind + Framer Motion)

RUN
  npm install        (once)
  npm run dev        (open http://localhost:5173)
  npm run build      (production build into dist/)
  npm run deploy     (publish to GitHub Pages)

PHOTOS  (src/assets/products/<product>/)
  Folders: pressure-cooker  kadai  tasara  sauce-pan  tope  fry-pan  multi-kadai
  00-animated.svg  = the animated image used on the HOME PAGE (keep it)
  01-..., 02-...   = your REAL photos, shown when a visitor opens the product (JPG, PNG or WEBP)
  The viewer frame resizes to every photo by itself. No code change needed.

TEXT AND SIZES   src/data.js
THE PAGES        src/App.jsx   (hero, collection, triply, dish finder, about, contact)
PRODUCT SCREEN   src/Scene.jsx (cooking animation, photo viewer, sizes, enquire button)
