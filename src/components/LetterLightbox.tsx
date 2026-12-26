import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import type { LetterPage } from '../config/letterPages';

interface LetterLightboxProps {
  isOpen: boolean;
  pages: LetterPage[];
  currentIndex: number;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;
const ZOOM_STEP = 0.25;

export function LetterLightbox({
  isOpen,
  pages,
  currentIndex,
  onSelectIndex,
  onClose,
}: LetterLightboxProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragState = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const currentPage = pages[currentIndex];

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [currentIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && currentIndex < pages.length - 1) {
        onSelectIndex(currentIndex + 1);
      } else if (event.key === 'ArrowLeft' && currentIndex > 0) {
        onSelectIndex(currentIndex - 1);
      } else if (event.key === '+' || event.key === '=') {
        setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
      } else if (event.key === '-') {
        setZoom((z) => {
          const next = Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2)));
          if (next === 1) {
            setPan({ x: 0, y: 0 });
          }
          return next;
        });
      } else if (event.key === '0') {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, currentIndex, pages.length, onClose, onSelectIndex]);

  const handleZoomIn = () => {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2)));
      if (next === 1) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) {
      return;
    }
    dragState.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) {
      return;
    }
    const dx = event.clientX - dragState.current.startX;
    const dy = event.clientY - dragState.current.startY;
    setPan({ x: dragState.current.origX + dx, y: dragState.current.origY + dy });
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  const handleDoubleClick = () => {
    if (zoom > 1) {
      handleReset();
    } else {
      setZoom(1.75);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && currentPage && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen letter viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#241917]/95 backdrop-blur-md text-ivory"
        >
          {/* Minimal top bar */}
          <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 border-b border-ivory/10">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-serif text-lg sm:text-xl text-ivory/95 truncate">
                A few words from my heart...
              </span>
              {pages.length > 1 && (
                <>
                  <span aria-hidden="true" className="text-ivory/35">·</span>
                  <span className="text-xs sm:text-sm text-ivory/75 tabular-nums whitespace-nowrap shrink-0">
                    Page {currentIndex + 1} of {pages.length}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close full-screen letter viewer"
              className="inline-flex items-center justify-center rounded-full p-2.5 text-ivory/85 hover:bg-ivory/10 hover:text-ivory transition-colors cursor-pointer shrink-0 min-w-[40px] min-h-[40px]"
            >
              <X className="h-5 w-5" strokeWidth={1.7} />
            </button>
          </div>

          {/* Main high-resolution image viewport */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            className={`relative flex-1 flex items-center justify-center overflow-hidden p-4 sm:p-8 select-none ${
              zoom > 1 ? 'cursor-grab active:cursor-grabbing touch-none' : 'cursor-zoom-in'
            }`}
          >
            {pages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectIndex(Math.max(0, currentIndex - 1));
                }}
                disabled={currentIndex === 0}
                aria-label="Previous letter page"
                className="absolute left-3 sm:left-6 z-20 inline-flex items-center justify-center rounded-full bg-ivory/12 p-3 text-ivory transition-colors hover:bg-ivory/22 disabled:opacity-25 disabled:cursor-default cursor-pointer min-w-[44px] min-h-[44px]"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
              </button>
            )}

            <motion.img
              key={currentPage.id}
              src={currentPage.src}
              alt={`Handwritten letter page ${currentIndex + 1}`}
              referrerPolicy="no-referrer"
              draggable={false}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{
                opacity: 1,
                scale: zoom,
                x: pan.x,
                y: pan.y,
              }}
              transition={{ duration: dragState.current.active ? 0 : 0.22 }}
              className="max-h-full max-w-full w-auto h-auto object-contain rounded-[3px] shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
            />

            {pages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectIndex(Math.min(pages.length - 1, currentIndex + 1));
                }}
                disabled={currentIndex === pages.length - 1}
                aria-label="Next letter page"
                className="absolute right-3 sm:right-6 z-20 inline-flex items-center justify-center rounded-full bg-ivory/12 p-3 text-ivory transition-colors hover:bg-ivory/22 disabled:opacity-25 disabled:cursor-default cursor-pointer min-w-[44px] min-h-[44px]"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
              </button>
            )}
          </div>

          {/* Bottom zoom controls */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 px-4 py-3.5 border-t border-ivory/10">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              className="inline-flex items-center justify-center rounded-full p-2.5 text-ivory/85 hover:bg-ivory/10 disabled:opacity-30 cursor-pointer disabled:cursor-default min-w-[40px] min-h-[40px]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>

            <span className="min-w-[54px] text-center text-sm font-serif tabular-nums text-ivory/90">
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              className="inline-flex items-center justify-center rounded-full p-2.5 text-ivory/85 hover:bg-ivory/10 disabled:opacity-30 cursor-pointer disabled:cursor-default min-w-[40px] min-h-[40px]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <span aria-hidden="true" className="h-4 w-px bg-ivory/20 mx-1" />

            <button
              type="button"
              onClick={handleReset}
              disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
              aria-label="Reset zoom"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm text-ivory/85 hover:bg-ivory/10 disabled:opacity-35 cursor-pointer disabled:cursor-default whitespace-nowrap min-h-[40px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
