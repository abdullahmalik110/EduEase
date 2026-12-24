import { motion } from "framer-motion";

/** The companion's face: a glass bead with slow colour inside. It bobs, blinks and spins faster while working. */
export function Orb({ size = 64, busy = false }: { size?: number; busy?: boolean }) {
  const eye = { width: size * 0.09, height: size * 0.17 };
  return (
    <motion.span aria-hidden className="relative block shrink-0" style={{ width: size, height: size }}
      animate={{ y: [0, -size * 0.05, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}>
      <span className="absolute inset-0 overflow-hidden rounded-full shadow-[0_14px_28px_-10px_rgb(11_122_91/0.55)]">
        <span className={`orb-swirl absolute -inset-1/4 ${busy ? "orb-swirl-fast" : ""}`} style={{ background: "conic-gradient(from 40deg, #7fe0bd, #6fb8f4, #b3a6f5, #8fe3d0, #4fc39d, #7fe0bd)", filter: `blur(${size * 0.09}px)` }} />
        <span className="absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 ${size * 0.04}px ${size * 0.06}px rgb(255 255 255 / 0.85), inset 0 -${size * 0.09}px ${size * 0.16}px rgb(10 90 80 / 0.35)` }} />
        <span className="absolute top-[7%] left-[18%] h-[26%] w-[46%] -rotate-12 rounded-full bg-white/70" style={{ filter: `blur(${size * 0.035}px)` }} />
      </span>
      <span className="absolute inset-x-0 top-[42%] flex justify-center" style={{ gap: size * 0.17 }}>
        <span className="orb-eye rounded-full bg-ink" style={eye} /><span className="orb-eye rounded-full bg-ink" style={eye} />
      </span>
    </motion.span>
  );
}
