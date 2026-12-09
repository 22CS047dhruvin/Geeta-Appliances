import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import Scene from './Scene.jsx'
import logo from './assets/logo.png'
import { PRODUCTS, COMPANY, THEME } from './data.js'

const NAV = [['Collection', '#collection'], ['Why triply', '#triply'], ['Dish finder', '#finder'], ['About', '#about'], ['Contact', '#contact']]
const NEEDS = ['Dealership or bulk order', 'Price list for a product', 'Pressure cooker sizes', 'Something else']
// Which vessel suits which dish (taken from each product's "Best for" list in data.js)
const DISHES = [
  ['Curries and sabzi', ['kadai', 'pressure-cooker']], ['Pakoras and puri', ['kadai']], ['Dal and rice', ['pressure-cooker', 'tope']],
  ['Tea and milk', ['sauce-pan']], ['Parathas and omelettes', ['fry-pan']], ['Appe and snacks', ['multi-kadai']],
  ['Slow cooking and serving', ['tasara']], ['Boiling and blanching', ['tope']],
]
const byId = (id) => PRODUCTS.find((p) => p.id === id)
const openFrom = (onOpen, p) => (e) => { const b = e.currentTarget.getBoundingClientRect(); onOpen(p, { x: b.left + b.width / 2, y: b.top + b.height / 2 }) }

/* ---------- Loader ---------- */
function Loader({ done }) {
  const [n, setN] = useState(0)
  useEffect(() => { const id = setInterval(() => setN((v) => { if (v >= 100) { clearInterval(id); setTimeout(done, 300); return 100 } return v + 2 }), 28); return () => clearInterval(id) }, [])
  return (
    <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-ink text-white" initial={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: .9, ease: [.7, 0, .2, 1] }}>
      <div className="flex flex-col items-center gap-6">
        <motion.div initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl bg-white px-7 py-5"><img src={logo} alt="Geeta Appliances" className="h-24 w-auto" /></motion.div>
        <div className="h-1 w-64 overflow-hidden rounded bg-white/20"><div className="h-full bg-crimson" style={{ width: `${n}%` }} /></div>
        <p className="font-display text-xl font-bold tabular-nums">{n}% &nbsp;Lighting the stove</p>
      </div>
    </motion.div>
  )
}

/* ---------- Cursor label (desktop only) ---------- */
function Cursor() {
  const x = useMotionValue(-200), y = useMotionValue(-200)
  const sx = useSpring(x, { stiffness: 420, damping: 36 }), sy = useSpring(y, { stiffness: 420, damping: 36 })
  const [label, setLabel] = useState('')
  useEffect(() => {
    if (!matchMedia('(pointer:fine)').matches) return
    const mv = (e) => { x.set(e.clientX); y.set(e.clientY); setLabel(e.target.closest?.('[data-cursor]')?.dataset.cursor || '') }
    const clr = () => setLabel('')   // hide the label when a product opens or the page scrolls
    addEventListener('pointermove', mv); addEventListener('pointerdown', clr); addEventListener('scroll', clr, { passive: true })
    return () => { removeEventListener('pointermove', mv); removeEventListener('pointerdown', clr); removeEventListener('scroll', clr) }
  }, [])
  return (
    <motion.div style={{ x: sx, y: sy }} className="pointer-events-none fixed left-0 top-0 z-[90] hidden [@media(pointer:fine)]:block">
      <motion.div animate={{ scale: label ? 1 : 0 }} className="-ml-12 -mt-12 grid h-24 w-24 place-items-center rounded-full bg-crimson text-sm font-extrabold uppercase tracking-wider text-white">{label}</motion.div>
    </motion.div>
  )
}

/* ---------- Header ---------- */
function Header({ theme, setTheme, openMenu }) {
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setSolid(v > 40))
  return (
    <header className="fixed inset-x-0 top-0 z-40 transition-all" style={solid ? { background: 'color-mix(in srgb, var(--bg) 85%, transparent)', backdropFilter: 'blur(14px)', boxShadow: '0 1px 0 var(--line)' } : {}}>
      <div className="mx-auto flex max-w-[1500px] items-center justify-between px-[5vw] py-3">
        <a href="#top" className="flex items-center gap-3">
          <span className="rounded-xl bg-white px-2.5 py-1.5 shadow-lg"><img src={logo} alt="Geeta Appliances" className="h-9 w-auto" /></span>
          <span className="hidden font-display text-xl font-extrabold sm:inline">Geeta Appliances</span>
        </a>
        <nav className="hidden gap-8 text-[15px] font-bold lg:flex">{NAV.map(([n, h]) => <a key={h} href={h} className="transition hover:text-[var(--accent)]">{n}</a>)}</nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="grid h-11 w-11 place-items-center rounded-full border-2 border-[var(--line)] text-lg transition hover:border-[var(--fg)]">{theme === 'dark' ? '☀' : '☾'}</button>
          <a href="#contact" className="rounded-full bg-chilli px-5 py-2.5 font-bold text-white transition hover:-translate-y-0.5">Enquire</a>
          <button onClick={openMenu} className="rounded-full border-2 border-[var(--line)] px-4 py-2.5 font-bold lg:hidden">Menu</button>
        </div>
      </div>
    </header>
  )
}

/* ---------- Hero: the products take turns on a glowing stage (all animated images) ---------- */
function Hero({ onOpen }) {
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  useEffect(() => { if (hold) return; const id = setInterval(() => setI((v) => (v + 1) % PRODUCTS.length), 3600); return () => clearInterval(id) }, [hold])
  const p = PRODUCTS[i], t = THEME[p.id]
  const mx = useMotionValue(-500), my = useMotionValue(-500)
  const spot = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, color-mix(in srgb, var(--fg) 10%, transparent), transparent 65%)`
  return (
    <section id="top" onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - b.left); my.set(e.clientY - b.top) }}
      className="relative isolate overflow-hidden px-[5vw] pb-16 pt-28 md:min-h-screen">
      <motion.div style={{ background: spot }} className="pointer-events-none absolute inset-0 -z-10" />
      <AnimatePresence>
        <motion.div key={p.id} className="pointer-events-none absolute inset-0 -z-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }}
          style={{ background: `radial-gradient(55% 62% at 70% 52%, color-mix(in srgb, ${t.c} 40%, transparent), transparent 72%)` }} />
      </AnimatePresence>
      <div className="mx-auto grid max-w-[1500px] items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-7 flex items-center gap-3 text-sm font-extrabold uppercase tracking-[.22em] text-[var(--accent)]"><span className="h-px w-12 bg-current" />Triply &nbsp;·&nbsp; Induction ready</motion.p>
          <h1 className="font-display text-[clamp(3.3rem,8.2vw,8rem)] font-extrabold leading-[.92] tracking-tight">
            {['Cookware', 'built to take'].map((w, k) => <motion.span key={w} className="block" initial={{ opacity: 0, y: 70 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 + k * .12, duration: .8 }}>{w}</motion.span>)}
            <motion.span className="molten block" initial={{ opacity: 0, y: 70 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .34, duration: .8 }}>the heat.</motion.span>
          </h1>
          <p className="mt-8 max-w-xl text-xl leading-relaxed text-[var(--mut)]">Geeta Appliances manufactures triply and conduction-based cookware: kadai, tasara, tope, sauce pan, fry pan, multi kadai and pressure cooker.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#collection" className="rounded-full bg-chilli px-8 py-4 text-lg font-extrabold text-white shadow-[0_10px_40px_-8px_#FF4B2B] transition hover:-translate-y-1">Explore the collection</a>
            <a href="#contact" className="rounded-full border-2 border-[var(--fg)] px-8 py-4 text-lg font-extrabold transition hover:bg-[var(--fg)] hover:text-[var(--bg)]">Enquire now</a>
          </div>
          <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Choose a product to preview">
            {PRODUCTS.map((q, k) => <button key={q.id} role="tab" aria-selected={k === i} onClick={() => setI(k)} className="rounded-full border-2 px-4 py-1.5 text-sm font-bold transition"
              style={k === i ? { background: THEME[q.id].c, color: THEME[q.id].i, borderColor: THEME[q.id].c } : { borderColor: 'var(--line)' }}>{q.name}</button>)}
          </div>
        </div>
        <div onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} className="relative mx-auto grid aspect-square w-full max-w-[620px] place-items-center">
          <AnimatePresence mode="wait">
            <motion.span key={p.id + 'n'} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-display text-[clamp(4.5rem,14vw,11rem)] font-extrabold leading-none"
              style={{ color: 'transparent', WebkitTextStroke: '2px color-mix(in srgb, var(--fg) 20%, transparent)' }} initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -80 }} transition={{ duration: .5 }}>{p.name.split(' ')[0]}</motion.span>
          </AnimatePresence>
          <div className="relative z-10 aspect-square w-[74%]">
            {[0, 1.2].map((d) => <span key={d} className="ringp absolute inset-0 rounded-full border-2" style={{ borderColor: t.c, animationDelay: `${d}s` }} />)}
            <AnimatePresence mode="wait">
              <motion.button key={p.id} onClick={openFrom(onOpen, p)} data-cursor="Open" aria-label={`Open ${p.name}`} initial={{ opacity: 0, scale: .8, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: .9, rotate: 6 }} transition={{ duration: .55 }}
                className="absolute inset-0 overflow-hidden rounded-full border-[10px] border-[var(--card)] shadow-[0_30px_100px_rgba(0,0,0,.55)]"><img src={p.cover} alt={p.name} className="h-full w-full object-cover" /></motion.button>
            </AnimatePresence>
          </div>
          <div className="absolute bottom-0 left-1/2 z-20 w-[min(88%,380px)] -translate-x-1/2 rounded-2xl border border-[var(--line)] bg-[var(--card)]/90 px-5 py-3 backdrop-blur-md">
            <AnimatePresence mode="wait"><motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}>
              <p className="text-xs font-extrabold uppercase tracking-[.2em]" style={{ color: t.c }}>{String(i + 1).padStart(2, '0')} / {String(PRODUCTS.length).padStart(2, '0')}</p>
              <p className="font-display text-xl font-extrabold leading-tight">{p.name}</p><p className="text-sm text-[var(--mut)]">{p.tag}</p>
            </motion.div></AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Collection ---------- */
function Card({ p, i, onOpen }) {
  const t = THEME[p.id]
  return (
    <motion.button initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .6, delay: (i % 4) * .08 }} whileHover={{ y: -10 }}
      onClick={openFrom(onOpen, p)} data-cursor="Open" aria-label={`Open ${p.name}`}
      className="group relative overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--card)] p-5 text-left shadow-lg transition-shadow hover:shadow-2xl">
      <div className="relative grid aspect-square place-items-center rounded-[1.5rem]" style={{ background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${t.c} 42%, transparent), transparent 72%)` }}>
        <div className="aspect-square w-[78%] overflow-hidden rounded-full border-[6px] border-[var(--card)] shadow-xl transition duration-500 group-hover:rotate-[-4deg] group-hover:scale-105"><img src={p.cover} alt={p.name} className="h-full w-full object-cover" /></div>
        <span className="absolute left-3 top-2 font-display text-xl font-extrabold" style={{ color: t.c }}>{String(i + 1).padStart(2, '0')}</span>
      </div>
      <h3 className="mt-5 pr-14 font-display text-3xl font-extrabold leading-none">{p.name}</h3>
      <p className="mt-2 pr-14 text-[var(--mut)]">{p.tag}</p>
      <span className="absolute bottom-5 right-5 grid h-12 w-12 place-items-center rounded-full text-xl transition duration-300 group-hover:rotate-45" style={{ background: t.c, color: t.i }}>&#8599;</span>
    </motion.button>
  )
}
function Collection({ onOpen }) {
  return (
    <section id="collection" className="px-[5vw] py-28">
      <div className="mx-auto max-w-[1500px]">
        <p className="mb-5 text-sm font-extrabold uppercase tracking-[.22em] text-[var(--accent)]">The collection</p>
        <h2 className="max-w-4xl font-display text-5xl font-extrabold leading-[.95] md:text-8xl">Seven vessels. <span className="molten">One standard.</span></h2>
        <p className="mb-14 mt-6 max-w-lg text-lg text-[var(--mut)]">Pick any product to watch it cook, then see its real photos, sizes and details.</p>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {PRODUCTS.map((p, i) => <Card key={p.id} p={p} i={i} onOpen={onOpen} />)}
          <a href="#finder" className="grid place-items-center rounded-[2rem] border-2 border-dashed border-[var(--line)] p-8 text-center transition hover:border-[var(--accent)] hover:text-[var(--accent)]">
            <span className="font-display text-3xl font-extrabold leading-tight">Not sure which one?<br /><span className="text-[var(--mut)]">Try the dish finder &rarr;</span></span></a>
        </div>
      </div>
    </section>
  )
}

/* ---------- Dish finder ---------- */
function Finder({ onOpen }) {
  const [d, setD] = useState(0)
  const res = DISHES[d][1].map(byId)
  return (
    <section id="finder" className="bg-[var(--bg2)] px-[5vw] py-28">
      <div className="mx-auto max-w-[1500px]">
        <p className="mb-5 text-sm font-extrabold uppercase tracking-[.22em] text-[var(--accent)]">Dish finder</p>
        <h2 className="font-display text-5xl font-extrabold leading-[.95] md:text-8xl">What are you <span className="molten">cooking</span> today?</h2>
        <div className="mt-10 flex flex-wrap gap-3">
          {DISHES.map(([n], k) => <button key={n} onClick={() => setD(k)} aria-pressed={d === k} className={`rounded-full border-2 px-6 py-3 text-lg font-bold transition ${d === k ? 'border-chilli bg-chilli text-white' : 'border-[var(--line)] hover:border-[var(--fg)]'}`}>{n}</button>)}
        </div>
        <p className="mt-10 text-lg font-bold text-[var(--mut)]">Best vessel for {DISHES[d][0].toLowerCase()}:</p>
        <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {res.map((p) => (
              <motion.button layout key={d + p.id} initial={{ opacity: 0, y: 30, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .9 }} onClick={openFrom(onOpen, p)} data-cursor="Open"
                className="group flex items-center gap-5 overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--card)] p-4 text-left shadow-lg">
                <span className="aspect-square w-32 shrink-0 overflow-hidden rounded-full border-4 border-[var(--card)] shadow-lg" style={{ background: THEME[p.id].c }}><img src={p.cover} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /></span>
                <div><div className="text-xs font-extrabold uppercase tracking-[.2em] text-[var(--accent)]">Best match</div><h3 className="font-display text-3xl font-extrabold leading-tight">{p.name}</h3><p className="text-[var(--mut)]">{p.tag}</p></div>
              </motion.button>))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/* ---------- Triply: the three layers pull apart as you scroll ---------- */
const LAYERS = [['Stainless steel', 'Easy to clean', 'linear-gradient(#f7f9fb,#b6bfca)', '#0F0F12'], ['Aluminium core', 'Even heating', 'linear-gradient(#f1cf7a,#d29a2c)', '#0F0F12'], ['Stainless steel', 'Gas and induction', 'linear-gradient(#cdd4dc,#8a95a3)', '#0F0F12']]
function Triply() {
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const up = useTransform(p, [0, .7], [0, -165]), down = useTransform(p, [0, .7], [0, 165]), tilt = useTransform(p, [0, .7], [0, 46]), cap = useTransform(p, [.4, .75], [0, 1])
  const ys = [up, useTransform(p, [0, 1], [0, 0]), down]
  return (
    <section id="triply" ref={ref} className="relative h-[230vh] bg-ink text-white">
      <div className="sticky top-0 grid h-screen items-center gap-10 overflow-hidden px-[5vw] pt-16 lg:grid-cols-2">
        <div>
          <p className="mb-5 text-sm font-extrabold uppercase tracking-[.22em] text-[#FF5C6C]">Why triply</p>
          <h2 className="font-display text-5xl font-bold leading-none md:text-8xl">Three layers. <span className="molten">One even heat.</span></h2>
          <p className="mt-6 max-w-md text-lg text-slate-300">Scroll to pull the layers apart: steel outside, an aluminium core in the middle and steel inside.</p>
        </div>
        <div className="relative mx-auto h-[52vh] w-full max-w-xl [perspective:1200px]">
          <motion.div style={{ rotateX: tilt, transformStyle: 'preserve-3d' }} className="relative h-full w-full">
            {LAYERS.map(([n, c, bg, fg], i) => (
              <motion.div key={i} style={{ y: ys[i], background: bg, color: fg, top: `calc(50% - ${i === 1 ? '2.75rem' : '2.75rem'})` }} className="absolute inset-x-0 flex h-[5.5rem] items-center justify-between rounded-3xl px-7 shadow-2xl">
                <span className="font-display text-2xl font-bold md:text-3xl">{n}</span><motion.span style={{ opacity: cap }} className="text-sm font-extrabold uppercase tracking-wider">{c}</motion.span></motion.div>))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ---------- About ---------- */
function About() {
  return (
    <section id="about" className="px-[5vw] py-28">
      <div className="mx-auto grid max-w-[1500px] gap-14 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <div className="inline-block rounded-3xl bg-white p-6 shadow-2xl"><img src={logo} alt="Geeta Appliances" className="h-32 w-auto" /></div>
          <h2 className="mt-10 font-display text-5xl font-extrabold leading-[.95] md:text-7xl">Made with care, <span className="molten">tested by fire.</span></h2>
          <p className="mt-6 max-w-md text-lg text-[var(--mut)]">We manufacture cooking essentials in triply and conduction-based stainless steel, with safety built into every vessel.</p>
        </div>
        <div className="self-center">
          <p className="mb-2 text-sm font-extrabold uppercase tracking-[.22em] text-[var(--accent)]">The people behind Geeta</p>
          {COMPANY.people.map(([n, r]) => (
            <motion.div key={n} whileHover={{ x: 16 }} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] py-7">
              <span className="font-display text-3xl font-extrabold md:text-5xl">{n}</span><span className="font-bold text-[var(--mut)]">{r}</span></motion.div>))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Contact ---------- */
function Contact({ prefill }) {
  const [need, setNeed] = useState(NEEDS[0])
  const [f, setF] = useState({ name: '', city: '', msg: '' })
  const [copied, setCopied] = useState(false)
  useEffect(() => { if (prefill) { setNeed(prefill.need); setF((v) => ({ ...v, msg: prefill.msg })) } }, [prefill])
  const body = `Hello Geeta Appliances,\n\nI would like to talk about: ${need}.\n\nName: ${f.name}\nCity: ${f.city}\nDetails: ${f.msg}\n`
  const subject = `Enquiry: ${need}`
  const q = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const field = 'w-full rounded-2xl border-2 border-ink/20 bg-white px-4 py-3 text-lg font-semibold text-ink placeholder:text-slate-400 focus:border-crimson focus:outline-none'
  return (
    <section id="contact" className="scroll-mt-16 bg-ink px-[5vw] pb-10 pt-28 text-white">
      <div className="mx-auto grid max-w-[1500px] gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="mb-5 text-sm font-extrabold uppercase tracking-[.22em] text-[#FF5C6C]">Enquiries</p>
          <h2 className="font-display text-5xl font-bold leading-none md:text-8xl">Cookware for your store or kitchen? <span className="molten">Let's talk.</span></h2>
          <div className="mt-10 space-y-3 text-xl font-bold">
            <a href={`mailto:${COMPANY.email}`} className="block break-all underline decoration-2 underline-offset-8 hover:text-[#FF5C6C]">{COMPANY.email}</a>
            <a href={`https://instagram.com/${COMPANY.insta}`} target="_blank" rel="noopener" className="block underline decoration-2 underline-offset-8 hover:text-[#FF5C6C]">Instagram @{COMPANY.insta}</a>
          </div>
        </div>
        <div className="rounded-[2rem] bg-[#F4F1EB] p-6 text-ink md:p-9">
          <h3 className="font-display text-3xl font-bold">What do you need?</h3>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {NEEDS.map((n) => <button key={n} onClick={() => setNeed(n)} aria-pressed={need === n} className={`rounded-full border-2 px-4 py-2 font-bold transition ${need === n ? 'border-crimson bg-crimson text-white' : 'border-ink/25 hover:border-ink'}`}>{n}</button>)}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <input className={field} placeholder="Your name" value={f.name} onChange={set('name')} aria-label="Your name" />
            <input className={field} placeholder="City" value={f.city} onChange={set('city')} aria-label="City" />
          </div>
          <textarea className={`${field} mt-3 h-32 resize-none`} placeholder="Products, sizes and quantity you need" value={f.msg} onChange={set('msg')} aria-label="Details" />
          <div className="mt-5 flex flex-wrap gap-3">
            <a target="_blank" rel="noopener" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${COMPANY.email}&${q}`} className="rounded-full bg-crimson px-7 py-3.5 text-lg font-extrabold text-white transition hover:-translate-y-0.5">Send with Gmail</a>
            <a href={`mailto:${COMPANY.email}?${q}`} className="rounded-full border-2 border-ink px-7 py-3.5 text-lg font-extrabold transition hover:bg-ink hover:text-white">Open email app</a>
            <button onClick={() => { navigator.clipboard?.writeText(`To: ${COMPANY.email}\nSubject: ${subject}\n\n${body}`); setCopied(true); setTimeout(() => setCopied(false), 2000) }} className="rounded-full border-2 border-ink/25 px-7 py-3.5 text-lg font-extrabold hover:border-ink">{copied ? 'Copied' : 'Copy message'}</button>
          </div>
          <p className="mt-4 text-sm text-slate-600">This opens your own email with the message filled in. Press send there and we reply by email.</p>
        </div>
      </div>
      <p className="mx-auto mt-20 max-w-[1500px] text-sm text-slate-400">&copy; {new Date().getFullYear()} {COMPANY.name}</p>
    </section>
  )
}

/* ---------- App ---------- */
export default function App() {
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(null)
  const [menu, setMenu] = useState(false)
  const [prefill, setPrefill] = useState(null)
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('geeta-theme-v3') || 'dark' } catch { return 'dark' } })
  const { scrollYProgress } = useScroll()
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem('geeta-theme-v3', theme) } catch {} }, [theme])
  // Browser Back (and the phone back gesture) closes the product instead of leaving the page
  const openProduct = (prod, o) => { history.pushState({ p: prod.id }, '', '#' + prod.id); setOpen({ prod, o }) }
  const closeProduct = () => { if (history.state?.p) history.back(); else setOpen(null) }
  useEffect(() => { const pop = () => setOpen(null); addEventListener('popstate', pop); return () => removeEventListener('popstate', pop) }, [])
  // "Enquire about X" inside a product: close it, fill the enquiry form for that product and scroll to it
  const enquire = (p) => {
    setPrefill({ need: 'Price list for a product', msg: `I am interested in the ${p.name}. Sizes and quantity: ` })
    closeProduct()
    setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 900)
  }
  // Only one scrollbar at a time: lock the page while anything is on top of it
  useEffect(() => { document.documentElement.style.overflowY = (loading || open || menu) ? 'hidden' : ''; return () => { document.documentElement.style.overflowY = '' } }, [loading, open, menu])
  const words = ['Kadai', 'Tasara', 'Tope', 'Sauce pan', 'Fry pan', 'Multi kadai', 'Pressure cooker', 'Triply', 'Induction ready']

  return (
    <div className="font-sans">
      <AnimatePresence>{loading && <Loader done={() => setLoading(false)} />}</AnimatePresence>
      <motion.div style={{ scaleX: scrollYProgress }} className="fixed inset-x-0 top-0 z-[45] h-1 origin-left bg-chilli" />
      <Cursor />
      <Header theme={theme} setTheme={setTheme} openMenu={() => setMenu(true)} />
      <AnimatePresence>{menu && (
        <motion.nav className="fixed inset-0 z-[55] flex flex-col justify-center bg-ink px-[8vw] text-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button onClick={() => setMenu(false)} className="absolute right-5 top-5 rounded-full border-2 border-white/40 px-5 py-2.5 font-bold">Close</button>
          {NAV.map(([n, h]) => <a key={h} href={h} onClick={() => setMenu(false)} className="font-display text-6xl font-extrabold leading-[1.1] hover:text-[#FF7A5C]">{n}</a>)}
        </motion.nav>)}
      </AnimatePresence>

      <main>
        <Hero onOpen={openProduct} />
        <div className="overflow-hidden border-y border-[var(--line)] bg-[var(--bg2)] py-5" aria-hidden="true">
          <div className="marquee flex w-max font-display text-4xl font-extrabold">{[...words, ...words].map((w, i) => <span key={i} className="mr-10 flex items-center gap-10 whitespace-nowrap">{w}<span className="text-[var(--accent)]">✦</span></span>)}</div>
        </div>
        <Collection onOpen={openProduct} />
        <Triply />
        <Finder onOpen={openProduct} />
        <About />
      </main>
      <Contact prefill={prefill} />
      <AnimatePresence>{open && <Scene key={open.prod.id} product={open.prod} origin={open.o} onClose={closeProduct} onEnquire={enquire} />}</AnimatePresence>
    </div>
  )
}
