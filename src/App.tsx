import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AtmosphereLayer } from './components/AtmosphereLayer';
import { ClosingSection } from './components/ClosingSection';
import { LetterDesk } from './components/LetterDesk';
import { MusicToggle } from './components/MusicToggle';
import { OpeningEnvelope } from './components/OpeningEnvelope';
import { DEFAULT_LETTER_PAGES, type LetterPage } from './config/letterPages';
import {
  deleteStoredLetterPage,
  loadStoredLetterPages,
  reorderStoredLetterPages,
  saveUploadedLetterFiles,
} from './utils/letterStorage';
import { RomanticPianoPlayer } from './utils/pianoAudio';

type AppStage = 'opening' | 'reading';

export default function App() {
  const [stage, setStage] = useState<AppStage>('opening');
  const [openingKey, setOpeningKey] = useState(0);
  const [uploadedPages, setUploadedPages] = useState<LetterPage[]>([]);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(false);

  const pianoRef = useRef<RomanticPianoPlayer | null>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());

  const allPages = [...DEFAULT_LETTER_PAGES, ...uploadedPages];

  // Hydrate previously uploaded handwritten letter pages from IndexedDB
  useEffect(() => {
    let active = true;

    loadStoredLetterPages()
      .then((pages) => {
        if (!active) {
          pages.forEach((p) => URL.revokeObjectURL(p.src));
          return;
        }
        pages.forEach((p) => objectUrlsRef.current.add(p.src));
        setUploadedPages(pages);
      })
      .catch(() => {
        // Silently keep empty state if IndexedDB is unavailable in private browsing
      });

    return () => {
      active = false;
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current.clear();
    };
  }, []);

  useEffect(() => {
    pianoRef.current = new RomanticPianoPlayer();
    return () => {
      pianoRef.current?.dispose();
      pianoRef.current = null;
    };
  }, []);

  const handleToggleMusic = useCallback(async () => {
    const player = pianoRef.current;
    if (!player) {
      return;
    }

    const current = player.getState();
    if (!current.isPlaying) {
      await player.start();
      setIsMusicPlaying(true);
      setIsMusicMuted(false);
    } else {
      const nextMuted = !current.isMuted;
      player.setMuted(nextMuted);
      setIsMusicMuted(nextMuted);
    }
  }, []);

  const handleEnvelopeOpened = useCallback(() => {
    setStage('reading');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setOpeningKey((k) => k + 1);
    setStage('opening');
  }, []);

  const handleAddFiles = useCallback(async (files: File[]) => {
    const saved = await saveUploadedLetterFiles(files, uploadedPages.length);
    saved.forEach((p) => objectUrlsRef.current.add(p.src));
    setUploadedPages((prev) => [...prev, ...saved]);
  }, [uploadedPages.length]);

  const handleRemovePage = useCallback(async (page: LetterPage) => {
    if (page.source !== 'uploaded') {
      return;
    }
    await deleteStoredLetterPage(page.id);
    if (objectUrlsRef.current.has(page.src)) {
      URL.revokeObjectURL(page.src);
      objectUrlsRef.current.delete(page.src);
    }
    setUploadedPages((prev) => prev.filter((p) => p.id !== page.id));
  }, []);

  const handleMovePage = useCallback(async (fromAllIndex: number, toAllIndex: number) => {
    const offset = DEFAULT_LETTER_PAGES.length;
    const fromIdx = fromAllIndex - offset;
    const toIdx = toAllIndex - offset;
    if (
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= uploadedPages.length ||
      toIdx >= uploadedPages.length
    ) {
      return;
    }

    const next = [...uploadedPages];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setUploadedPages(next);
    await reorderStoredLetterPages(next.map((p) => p.id));
  }, [uploadedPages]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full bg-ivory text-ink">
        {/* Gentle ambient petals and occasional drifting hearts */}
        <AtmosphereLayer
          showHearts={stage === 'opening'}
          density={stage === 'opening' ? 'full' : 'subtle'}
        />

        {/* Quiet corner music toggle (starts only when explicitly clicked) */}
        <MusicToggle
          isPlaying={isMusicPlaying}
          isMuted={isMusicMuted}
          onToggle={() => void handleToggleMusic()}
        />

        {/* Subtle replay button while reading the letter */}
        {stage === 'reading' && (
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay the envelope opening animation"
            className="fixed top-4 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-ivory/85 px-4 py-2 text-sm font-serif text-burgundy backdrop-blur-md transition-all duration-200 hover:bg-ivory hover:text-burgundy-deep border border-dusty-rose/45 shadow-[0_6px_22px_-8px_rgba(112,67,75,0.22)] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
            <span className="text-[15px] tracking-wide">Replay envelope</span>
          </button>
        )}

        <main className="relative z-20">
          <AnimatePresence mode="wait">
            {stage === 'opening' ? (
              <OpeningEnvelope
                key={`envelope-${openingKey}`}
                onOpened={handleEnvelopeOpened}
                hasUploadedLetter={allPages.length > 0}
              />
            ) : (
              <motion.div
                key="reading-experience"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              >
                <LetterDesk
                  pages={allPages}
                  onAddFiles={handleAddFiles}
                  onRemovePage={handleRemovePage}
                  onMovePage={handleMovePage}
                />
                <ClosingSection onReplay={handleReplay} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
