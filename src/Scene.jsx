import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Fx from './Fx.jsx'
import { COMMON, COMPANY, THEME } from './data.js'

const MOVES = {
  shake: { x: [-3, 3, -3], y: [2, -2, 2], transition: { duration: 0.12, repeat: Infinity } },
  toss: { y: [0, -36, 0], rotate: [0, -6, 0], transition: { duration: 1, repeat: Infinity } },
  spin: { rotate: 360, transition: { duration: 2.4, ease: 'easeInOut' } },
  wobble: { scaleX: [1, 1.04, 1], scaleY: [1, 0.97, 1], transition: { duration: 0.5, repeat: Infinity } },
  lift: { y: [0, -18, -18, 0], transition: { duration: 1.2, repeat: Infinity } },
  flip: { y: [0, -28, 0], rotate: [0, 14, 0], transition: { duration: 1.1, repeat: Infinity } },
}

export default function Scene({ product: p, origin, onClose, onEnquire }) {
  const [details, setDetails] = useState(false)
  const [idx, setIdx] = useState(0)
  const t = THEME[p.id]
  const imgs = p.images.length ? p.images : [p.cover]
  // Frame follows each photo's shape: measure the free area and every photo's width/height ratio
  const areaRef = useRef(null)
  const [area, setArea] = useState({ w: 0, h: 0 })
  const [ratios, setRatios] = useState({})
  useEffect(() => { imgs.forEach((src) => { const im = new Image(); im.onload = () => setRatios((r) => ({ ...r, [src]: im.naturalWidth / im.naturalHeight })); im.src = src }) }, [])
  useEffect(() => {
    if (!details || !areaRef.current) return
    const ro = new ResizeObserver(([e]) => setArea({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(areaRef.current)
    return () => ro.disconnect()
  }, [details])
  const ratio = ratios[imgs[idx]] || 1
  const fw = Math.max(0, Math.min(area.w - 8, (area.h - 8) * ratio))
  const fh = fw / ratio
  useEffect(() => {
    const timer = setTimeout(() => setDetails(true), 2600)
    const esc = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc)
    return () => { clearTimeout(timer); removeEventListener('keydown', esc) }
  }, [])

  return (
    <motion.div className="fixed inset-0 z-50 flex flex-col md:flex-row"
      style={{ color: t.i, background: `radial-gradient(circle at 50% 55%, ${t.c}, color-mix(in srgb, ${t.c} 40%, #000))` }}
      initial={{ clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }}
      animate={{ clipPath: `circle(150vmax at ${origin.x}px ${origin.y}px)` }}
      exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}>
      <button onClick={onClose} aria-label="Close"
        className="absolute right-5 top-4 z-10 grid h-12 w-12 place-items-center rounded-full bg-ink text-3xl leading-none text-white focus-visible:outline-4 focus-visible:outline-white">&times;</button>

      <div className={`relative flex shrink-0 flex-col items-center justify-center transition-all duration-700 ${details ? 'h-[46vh] w-full md:h-full md:w-1/2' : 'h-full w-full'}`}>
        {!details ? (<>
          <Fx type={p.fx} />
          <motion.div className="relative z-10 aspect-square w-[min(44vh,72vw)] md:w-[min(48vh,38vw)]" animate={MOVES[p.move]}>
            <img src={p.cover} alt={p.name} className="h-full w-full rounded-full border-[10px] border-ink object-cover shadow-2xl" />
            <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-5 py-1.5 text-sm font-bold text-white">{p.label}</span>
          </motion.div>
        </>) : (
          <motion.div initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} className="flex h-full w-full flex-col gap-3 p-4 pt-16 md:p-10 md:pt-20">
            <div ref={areaRef} className="relative flex min-h-0 flex-1 items-center justify-center">
              <motion.div initial={false} animate={{ width: fw, height: fh }} transition={{ type: 'spring', stiffness: 150, damping: 22 }}
                className="relative box-content overflow-hidden rounded-3xl border-4 border-ink bg-black/25">
                <AnimatePresence mode="wait">
                  <motion.img key={idx} src={imgs[idx]} alt={`${p.name} photo ${idx + 1}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }} className="absolute inset-0 h-full w-full object-contain" />
                </AnimatePresence>
                {!p.hasPhotos && <span className="absolute bottom-3 left-3 rounded-full bg-ink px-4 py-1 text-sm font-bold text-white">Product photo coming soon</span>}
              </motion.div>
            </div>
            {imgs.length > 1 && (
              <div className="flex justify-center gap-2.5 overflow-x-auto pb-1">
                {imgs.map((src, k) => (
                  <button key={src} onClick={() => setIdx(k)} aria-label={`Photo ${k + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-4 transition md:h-20 md:w-20 ${k === idx ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                    <img src={src} alt="" className="h-full w-full object-cover" /></button>))}
              </div>)}
          </motion.div>)}
      </div>

      <motion.aside className="thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain bg-ink px-[6vw] pb-12 pt-8 text-white md:w-1/2 md:px-[4vw] md:pt-24"
        initial={{ opacity: 0, x: 60 }} animate={details ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.6 }}>
        <h2 className="font-display text-5xl font-extrabold leading-none md:text-7xl" style={{ color: t.c }}>{p.name}</h2>
        <p className="mb-7 mt-4 max-w-prose text-lg text-slate-300">{p.lead}</p>
        <h4 className="mb-3 font-display text-xl font-bold">Available sizes</h4>
        {p.sizes.length ? (
          <div className="flex flex-wrap gap-2.5">
            {p.sizes.map((s, i) => (
              <span key={s} className="rounded-full px-5 py-2 text-lg font-extrabold" style={{ background: t.c, color: t.i }}>{s}{p.capacity[i] ? ` · ${p.capacity[i]}` : ''}</span>))}
          </div>
        ) : <p className="text-slate-300">Message us for available sizes.</p>}
        <h4 className="mb-3 mt-8 font-display text-xl font-bold">Best for</h4>
        <ul className="list-disc space-y-1 pl-5 text-slate-200">{p.uses.map((u) => <li key={u}>{u}</li>)}</ul>
        <h4 className="mb-3 mt-8 font-display text-xl font-bold">Every Geeta vessel</h4>
        <ul className="list-disc space-y-1 pl-5 text-slate-200">{COMMON.map((u) => <li key={u}>{u}</li>)}</ul>
        <button onClick={() => onEnquire(p)}
          className="mt-10 inline-block rounded-full px-8 py-4 text-lg font-extrabold transition hover:-translate-y-1" style={{ background: t.c, color: t.i }}>Enquire about {p.name}</button>
      </motion.aside>
    </motion.div>
  )
}
