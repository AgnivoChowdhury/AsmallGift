import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { SCENE_ASSETS } from '../config/letterPages';
import { FloralCorners } from './FloralCorners';

type EnvelopePhase = 'sealed' | 'breaking' | 'opening' | 'emerging' | 'leaving';

interface OpeningEnvelopeProps {
  onOpened: () => void;
  hasUploadedLetter: boolean;
}

const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function OpeningEnvelope({ onOpened, hasUploadedLetter }: OpeningEnvelopeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');

  useEffect(() => {
    if (phase === 'sealed') {
      return;
    }

    const timers: number[] = [];

    if (prefersReducedMotion) {
      timers.push(window.setTimeout(() => onOpened(), 220));
      return () => timers.forEach((t) => window.clearTimeout(t));
    }

    if (phase === 'breaking') {
      timers.push(window.setTimeout(() => setPhase('opening'), 520));
    } else if (phase === 'opening') {
      timers.push(window.setTimeout(() => setPhase('emerging'), 880));
    } else if (phase === 'emerging') {
      timers.push(window.setTimeout(() => setPhase('leaving'), 1350));
    } else if (phase === 'leaving') {
      timers.push(window.setTimeout(() => onOpened(), 780));
    }

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [phase, onOpened, prefersReducedMotion]);

  const handleOpenClick = () => {
    if (phase !== 'sealed') {
      return;
    }
    setPhase('breaking');
  };

  const isSealBroken = phase !== 'sealed';
  const isFlapOpen = phase === 'opening' || phase === 'emerging' || phase === 'leaving';
  const isLetterEmerging = phase === 'emerging' || phase === 'leaving';
  const isLeaving = phase === 'leaving';

  return (
    <motion.section
      key="opening-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: isLeaving ? 0.78 : 0.9, ease: EASE_CINEMATIC }}
      className="relative min-h-screen w-full bg-dreamy-ivory flex flex-col items-center justify-center px-5 py-16 sm:py-20 overflow-hidden"
    >
      {/* Subtle botanical watercolor framing */}
      <FloralCorners variant="all" opacityClass="opacity-80" />

      {/* Warm atmospheric candlelight glow behind the envelope */}
      <div
        aria-hidden="true"
        className="animate-gentle-glow pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(245, 221, 224, 0.65) 0%, rgba(255, 248, 239, 0.3) 48%, transparent 74%)',
        }}
      />

      <div className="relative z-20 flex flex-col items-center w-full max-w-2xl">
        {/* Quiet title whisper */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: isLeaving ? 0 : 0.85, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: EASE_CINEMATIC }}
          className="font-script text-[26px] sm:text-[32px] text-soft-brown mb-2 select-none"
        >
          A Little Piece of My Heart
        </motion.p>

        {/* Exact required question */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: isLeaving ? 0 : 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: EASE_CINEMATIC }}
          className="font-serif font-balance text-center font-normal text-burgundy tracking-[-0.01em] text-[clamp(2rem,5.2vw,3.4rem)] leading-[1.18] mb-10 sm:mb-14"
        >
          Do you have a little time for me?
        </motion.h1>

        {/* Vintage Envelope Stage */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{
            opacity: isLeaving ? 0 : 1,
            y: isLeaving ? -18 : isLetterEmerging ? 44 : 0,
            scale: isLeaving ? 1.04 : 1,
          }}
          transition={{
            duration: phase === 'sealed' ? 1.05 : 1.05,
            delay: phase === 'sealed' ? 0.42 : 0,
            ease: EASE_CINEMATIC,
          }}
          className="relative w-full max-w-[340px] sm:max-w-[430px] aspect-[1.48/1] select-none"
          style={{ perspective: '1300px' }}
        >
          {/* Soft floating ambient shadow underneath envelope */}
          <div
            aria-hidden="true"
            className="absolute -bottom-5 left-[8%] right-[8%] h-8 rounded-full blur-xl opacity-55"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(112, 67, 75, 0.35) 0%, rgba(139, 111, 97, 0.14) 55%, transparent 80%)',
            }}
          />

          {/* Envelope Outer Container */}
          <div className="relative w-full h-full preserve-3d">
            {/* 1. Back wall of the envelope */}
            <div
              className="absolute inset-0 rounded-[6px] envelope-shadow overflow-hidden"
              style={{
                backgroundColor: '#EBD9C4',
                backgroundImage: `linear-gradient(160deg, #F3E5D3 0%, #E7D2B9 100%)`,
                zIndex: 1,
              }}
            >
              {/* Soft vintage cotton texture */}
              <img
                src={SCENE_ASSETS.vintagePaper}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-55 mix-blend-multiply"
              />
              {/* Delicate dusty rose inner envelope liner pattern */}
              <div
                aria-hidden="true"
                className="absolute inset-x-[6%] top-[6%] bottom-[22%] opacity-60 rounded-sm"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 20% 25%, rgba(216,165,165,0.45) 0, transparent 36%), radial-gradient(circle at 80% 30%, rgba(245,221,224,0.8) 0, transparent 42%), repeating-linear-gradient(45deg, rgba(216,165,165,0.16) 0px, rgba(216,165,165,0.16) 1px, transparent 1px, transparent 14px)',
                }}
              />
            </div>

            {/* 2. The Handwritten Letter Emerging From Inside */}
            <motion.div
              aria-hidden="true"
              initial={{ y: '8%', opacity: 0.98, scale: 0.94 }}
              animate={{
                y: isLetterEmerging ? '-56%' : isFlapOpen ? '-14%' : '6%',
                scale: isLetterEmerging ? 1.0 : 0.94,
                opacity: 1,
              }}
              transition={{
                duration: isLetterEmerging ? 1.25 : 0.65,
                ease: EASE_CINEMATIC,
              }}
              className="absolute inset-x-[5%] top-[8%] h-[88%] rounded-[3px] overflow-hidden"
              style={{
                zIndex: isLetterEmerging ? 25 : 4,
                boxShadow:
                  '0 -2px 14px rgba(112,67,75,0.16), 0 10px 26px rgba(74,55,49,0.22)',
                backgroundColor: '#FAF1E4',
              }}
            >
              <img
                src={SCENE_ASSETS.vintagePaper}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Subtle inner cream border on the emerging stationery */}
              <div className="absolute inset-[10px] border border-dusty-rose/35 rounded-[2px] flex flex-col items-center justify-center px-5 text-center">
                <p className="font-script text-[22px] sm:text-[26px] text-burgundy/85 leading-none mb-2">
                  My dearest,
                </p>
                <p className="font-serif italic text-[14px] sm:text-[15px] text-soft-brown leading-snug max-w-[200px]">
                  {hasUploadedLetter
                    ? 'A few words from my heart...'
                    : 'Written just for you, to keep close.'}
                </p>
                <div className="mt-3 w-10 h-px bg-dusty-rose/50" />
              </div>
            </motion.div>

            {/* 3. Front Envelope Pocket (Left, Right & Bottom Folded Triangles) */}
            <svg
              viewBox="0 0 430 290"
              className="absolute inset-0 w-full h-full rounded-[6px] pointer-events-none"
              style={{ zIndex: 10 }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="envLeftGrad" x1="0%" y1="0%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#F4E8D9" />
                  <stop offset="100%" stopColor="#EAD7C0" />
                </linearGradient>
                <linearGradient id="envRightGrad" x1="100%" y1="0%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="#F1E3D2" />
                  <stop offset="100%" stopColor="#E6D2BA" />
                </linearGradient>
                <linearGradient id="envBottomGrad" x1="50%" y1="100%" x2="50%" y2="0%">
                  <stop offset="0%" stopColor="#EFE0CE" />
                  <stop offset="68%" stopColor="#F7EDE0" />
                  <stop offset="100%" stopColor="#FBF3E8" />
                </linearGradient>
                <filter id="creaseShadow" x="-5%" y="-5%" width="110%" height="110%">
                  <feDropShadow dx="0" dy="-2" stdDeviation="2.5" floodColor="#70434B" floodOpacity="0.1" />
                </filter>
              </defs>

              {/* Left flap */}
              <polygon points="0,0 222,148 0,290" fill="url(#envLeftGrad)" />
              <line x1="0" y1="0" x2="215" y2="145" stroke="#D7C0A7" strokeWidth="1" strokeOpacity="0.6" />

              {/* Right flap */}
              <polygon points="430,0 208,148 430,290" fill="url(#envRightGrad)" />
              <line x1="430" y1="0" x2="215" y2="145" stroke="#D7C0A7" strokeWidth="1" strokeOpacity="0.6" />

              {/* Bottom flap */}
              <polygon
                points="0,290 215,134 430,290"
                fill="url(#envBottomGrad)"
                filter="url(#creaseShadow)"
              />
              <polyline
                points="0,290 215,134 430,290"
                fill="none"
                stroke="#CFB49A"
                strokeWidth="0.9"
                strokeOpacity="0.55"
              />

              {/* Subtle vintage outer hairline frame */}
              <rect
                x="0.5"
                y="0.5"
                width="429"
                height="289"
                rx="5.5"
                fill="none"
                stroke="#D4BDA6"
                strokeWidth="1"
                strokeOpacity="0.55"
              />
            </svg>

            {/* 4. Top Triangular Flap with 3D Fold */}
            <motion.div
              className="absolute inset-x-0 top-0 h-[58%] preserve-3d origin-top pointer-events-none"
              style={{
                zIndex: isFlapOpen ? 2 : 20,
              }}
              animate={{
                rotateX: isFlapOpen ? 180 : 0,
              }}
              transition={{
                duration: 0.92,
                ease: EASE_CINEMATIC,
              }}
            >
              {/* Outer face of top flap */}
              <svg
                viewBox="0 0 430 170"
                className="w-full h-full backface-hidden"
                style={{ overflow: 'visible' }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="topFlapGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#F8EFE3" />
                    <stop offset="72%" stopColor="#EFE0CE" />
                    <stop offset="100%" stopColor="#E7D3BC" />
                  </linearGradient>
                  <filter id="flapDropShadow" x="-8%" y="-5%" width="116%" height="125%">
                    <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#70434B" floodOpacity="0.16" />
                  </filter>
                </defs>
                <path
                  d="M0,4 C0,1.8 1.8,0 4,0 L426,0 C428.2,0 430,1.8 430,4 L224,158 C218.5,162.2 211.5,162.2 206,158 Z"
                  fill="url(#topFlapGrad)"
                  filter="url(#flapDropShadow)"
                />
                <path
                  d="M2,2 L206,157 C211.5,161.2 218.5,161.2 224,157 L428,2"
                  fill="none"
                  stroke="#D1B79E"
                  strokeWidth="0.9"
                  strokeOpacity="0.65"
                />
              </svg>

              {/* Inner face of top flap (dusty blush silk lining revealed when open) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 backface-hidden"
                style={{
                  transform: 'rotateX(180deg)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 96%)',
                  background:
                    'linear-gradient(180deg, #F5DDE0 0%, #EBCFD2 55%, #E1BCC0 100%)',
                }}
              />
            </motion.div>

            {/* 5. Realistic Dusty Rose Wax Seal (splits gracefully when clicked) */}
            <button
              type="button"
              onClick={handleOpenClick}
              disabled={phase !== 'sealed'}
              aria-label="Break the wax seal and open the letter"
              className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[92px] h-[92px] sm:w-[114px] sm:h-[114px] rounded-full cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy transition-transform duration-300 hover:scale-[1.04]"
              style={{ zIndex: 30 }}
            >
              {/* Soft wax shadow */}
              <motion.span
                aria-hidden="true"
                animate={{
                  opacity: isSealBroken ? 0 : 0.45,
                  scale: isSealBroken ? 1.15 : 1,
                }}
                transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
                className="absolute inset-[16%] rounded-full blur-md bg-burgundy/40"
              />

              {/* Unsplit wax seal while intact (zero sub-pixel seam on any screen) */}
              {!isSealBroken && (
                <img
                  src={SCENE_ASSETS.waxSeal}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="relative w-full h-full object-contain mix-blend-multiply brightness-[1.05] contrast-[1.03] pointer-events-none"
                />
              )}

              {/* Split halves rendered the instant the wax seal breaks */}
              {isSealBroken && (
                <>
                  <motion.img
                    src={SCENE_ASSETS.waxSeal}
                    alt=""
                    referrerPolicy="no-referrer"
                    initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
                    animate={{ x: -24, y: -8, rotate: -18, opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.62, ease: EASE_CINEMATIC }}
                    className="w-full h-full object-contain mix-blend-multiply brightness-[1.05] contrast-[1.03] pointer-events-none"
                    style={{
                      clipPath: 'polygon(0 0, 52% 0, 48% 36%, 54% 58%, 47% 100%, 0 100%)',
                    }}
                  />
                  <motion.img
                    src={SCENE_ASSETS.waxSeal}
                    alt=""
                    referrerPolicy="no-referrer"
                    initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
                    animate={{ x: 26, y: 6, rotate: 20, opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.62, ease: EASE_CINEMATIC }}
                    className="absolute inset-0 w-full h-full object-contain mix-blend-multiply brightness-[1.05] contrast-[1.03] pointer-events-none"
                    style={{
                      clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 47% 100%, 54% 58%, 48% 36%)',
                    }}
                  />
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Primary Emotional Button */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{
            opacity: isSealBroken ? 0 : 1,
            y: isSealBroken ? 8 : 0,
            pointerEvents: isSealBroken ? 'none' : 'auto',
          }}
          transition={{ duration: 0.7, delay: phase === 'sealed' ? 0.58 : 0, ease: EASE_CINEMATIC }}
          className="mt-12 sm:mt-16 flex flex-col items-center gap-3"
        >
          <button
            type="button"
            onClick={handleOpenClick}
            className="group relative inline-flex items-center justify-center rounded-full bg-burgundy px-9 py-3.5 sm:px-11 sm:py-4 font-serif text-[19px] sm:text-[21px] tracking-[0.02em] text-ivory transition-all duration-300 hover:bg-burgundy-deep hover:-translate-y-0.5 active:translate-y-0 shadow-[0_10px_28px_-10px_rgba(112,67,75,0.55)] cursor-pointer whitespace-nowrap min-h-[48px]"
          >
            <span>For you, always. ♡</span>
          </button>
        </motion.div>
      </div>
    </motion.section>
  );
}
