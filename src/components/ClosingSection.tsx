import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { FloralCorners } from './FloralCorners';

interface ClosingSectionProps {
  onReplay: () => void;
}

const EASE_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ClosingSection({ onReplay }: ClosingSectionProps) {
  return (
    <footer className="relative w-full overflow-hidden bg-dreamy-ivory px-6 py-24 sm:py-32">
      <FloralCorners variant="bottom" opacityClass="opacity-70" />

      <div className="relative z-20 mx-auto flex max-w-xl flex-col items-center text-center">
        <div
          className="mb-9 h-px w-20 bg-dusty-rose/65"
          aria-hidden="true"
        />

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: EASE_SOFT }}
          className="font-serif text-[clamp(1.5rem,3.4vw,2.15rem)] leading-[1.45] text-ink font-balance"
        >
          Some things are difficult to say out loud, so I wrote them down instead.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, delay: 0.18, ease: EASE_SOFT }}
          className="mt-7 font-script text-[clamp(2.25rem,5vw,3.2rem)] leading-tight text-burgundy"
        >
          With all my love, always. ♡
        </motion.p>

        {/* Delicate softly beating heart emblem */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, delay: 0.32, ease: EASE_SOFT }}
          className="mt-9 mb-11 text-dusty-rose"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 32 32"
            className="h-7 w-7 animate-heartbeat-soft fill-current"
          >
            <path d="M16 27.6l-1.55-1.42C7.8 20.12 3.5 16.2 3.5 11.4 3.5 7.5 6.56 4.5 10.4 4.5c2.2 0 4.32 1.03 5.6 2.66C17.28 5.53 19.4 4.5 21.6 4.5c3.84 0 6.9 3 6.9 6.9 0 4.8-4.3 8.72-10.95 14.78L16 27.6z" />
          </svg>
        </motion.div>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 rounded-full border border-dusty-rose/60 bg-ivory/85 px-6 py-2.5 font-serif text-[16px] tracking-wide text-burgundy transition-all duration-200 hover:bg-blush/55 hover:border-burgundy/40 cursor-pointer whitespace-nowrap min-h-[44px]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>Replay the envelope</span>
        </button>
      </div>
    </footer>
  );
}
