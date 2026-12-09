import { useMemo } from 'react'
import { motion } from 'framer-motion'

const r = (a, b) => a + Math.random() * (b - a)

// How each particle type looks and moves
const KINDS = {
  steam: { n: 26, cls: 'h-12 w-12 rounded-full bg-white/60 blur-md',
    make: () => ({ x: r(-90, 90), s: [0.4, 2.2], y: [0, -340], o: [0, 0.8, 0], d: 2.2 }) },
  flame: { n: 22, cls: 'h-14 w-8 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-gradient-to-t from-red-600 via-orange-500 to-yellow-300 blur-[1px]',
    make: () => ({ x: r(-70, 70), s: [0.5, 1.4], y: [230, 130], o: [0, 1, 0], d: 1.1 }) },
  bubble: { n: 20, cls: 'h-5 w-5 rounded-full border-2 border-white/80 bg-white/20',
    make: () => ({ x: r(-80, 80), s: [0.6, 1.4], y: [20, -280], o: [0, 1, 0], d: 1.7 }) },
  spark: { n: 36, cls: 'h-1.5 w-1.5 rounded-full bg-orange-300 shadow-[0_0_10px_3px_#ff8a1f]',
    make: () => ({ x: r(-240, 240), s: [1, 1], y: r(-230, 30), o: [1, 0], d: 0.9, burst: true }) },
  ring: { n: 5, cls: 'absolute h-32 w-32 rounded-full border-[3px] border-white/60',
    make: (i) => ({ x: 0, s: [0.4, 5], y: 0, o: [0.9, 0], d: 2, delay: i * 0.45 }) },
  pop: { n: 28, cls: 'h-7 w-7 rounded-full bg-gradient-to-br from-white to-[#c39b52]',
    make: () => ({ x: r(-250, 250), s: [1, 1.3], y: r(-250, -50), o: [1, 0], d: 1, burst: true }) },
}

export default function Fx({ type }) {
  const k = KINDS[type]
  const items = useMemo(() => Array.from({ length: k.n }, (_, i) => ({ ...k.make(i), delay: i * (type === 'ring' ? 0.45 : r(0.05, 0.12)) })), [type])
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden">
      {items.map((p, i) => (
        <motion.i key={i} className={`absolute ${k.cls}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: p.o, scale: p.s, x: p.burst ? [0, p.x] : p.x, y: p.burst ? [0, p.y] : p.y }}
          transition={{ duration: p.d, delay: p.delay ?? i * 0.09, repeat: Infinity, ease: 'easeOut' }} />
      ))}
    </div>
  )
}
