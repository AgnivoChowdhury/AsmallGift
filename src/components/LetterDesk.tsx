import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { SCENE_ASSETS, type LetterPage } from '../config/letterPages';
import { LetterLightbox } from './LetterLightbox';

interface LetterDeskProps {
  pages: LetterPage[];
  onAddFiles: (files: File[]) => Promise<void>;
  onRemovePage: (page: LetterPage) => Promise<void>;
  onMovePage: (fromIndex: number, toIndex: number) => Promise<void>;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.75;
const ZOOM_STEP = 0.25;
const EASE_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function LetterDesk({
  pages,
  onAddFiles,
  onRemovePage,
  onMovePage,
}: LetterDeskProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isManagingPages, setIsManagingPages] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [imageErrorId, setImageErrorId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragState = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    if (pages.length === 0) {
      setCurrentIndex(0);
    } else if (currentIndex >= pages.length) {
      setCurrentIndex(pages.length - 1);
    }
  }, [pages.length, currentIndex]);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [currentIndex]);

  const currentPage = pages[currentIndex] ?? null;

  const processSelectedFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
    if (incoming.length === 0) {
      setUploadError('Please choose an image file (JPG, PNG, or WebP) of your handwritten letter.');
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    try {
      const previousCount = pages.length;
      await onAddFiles(incoming);
      if (previousCount === 0) {
        setCurrentIndex(0);
      } else {
        setCurrentIndex(previousCount);
      }
    } catch {
      setUploadError('Could not save that image locally. Please try choosing it again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      void processSelectedFiles(event.target.files);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingFile(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      void processSelectedFiles(event.dataTransfer.files);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDraggingFile) {
      setIsDraggingFile(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setIsDraggingFile(false);
    }
  };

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

  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!currentPage || zoom <= 1) {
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
    if (!currentPage) {
      return;
    }
    if (zoom > 1) {
      handleResetZoom();
    } else {
      setZoom(1.75);
    }
  };

  return (
    <section
      id="the-letter"
      className="relative w-full overflow-hidden py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
      aria-labelledby="letter-heading"
    >
      {/* Hidden file input for adding handwritten letter scans/photos */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload handwritten letter image files"
      />

      {/* Full-bleed warm wooden writing desk backdrop */}
      <div className="absolute inset-0 z-0 select-none" aria-hidden="true">
        <img
          src={SCENE_ASSETS.woodenDesk}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        {/* Gentle warm atmospheric vignette preserving wood grain while framing the letter */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(58,38,30,0.42) 0%, rgba(58,38,30,0.22) 18%, rgba(44,29,23,0.16) 50%, rgba(48,31,24,0.34) 84%, rgba(58,38,30,0.52) 100%)',
          }}
        />
      </div>

      <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center">
        {/* Heading above the letter */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE_SOFT }}
          className="mb-8 sm:mb-10 text-center"
        >
          <h2
            id="letter-heading"
            className="font-serif font-balance italic font-medium text-[clamp(1.85rem,4vw,2.75rem)] leading-tight text-ivory drop-shadow-[0_2px_12px_rgba(48,30,24,0.65)]"
          >
            A few words from my heart...
          </h2>
          <div className="mx-auto mt-3 h-px w-16 bg-ivory/65 shadow-sm" aria-hidden="true" />
        </motion.div>

        {/* Stationery Paper Sheet Resting on the Desk */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.05, delay: 0.28, ease: EASE_SOFT }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`relative w-full max-w-[780px] rounded-[4px] bg-cream p-3 sm:p-5 md:p-7 letter-sheet-shadow transition-transform duration-300 ${
            isDraggingFile ? 'ring-2 ring-burgundy ring-offset-4 ring-offset-ivory/70 scale-[1.01]' : ''
          }`}
          style={{
            transformOrigin: 'center center',
          }}
        >
          {/* Real cotton-rag vintage paper texture layer */}
          <img
            src={SCENE_ASSETS.vintagePaper}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full rounded-[4px] object-cover opacity-90"
          />

          {/* Subtle inner aged paper hairline margin */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 sm:inset-3 rounded-[2px] border border-soft-brown/18"
          />

          {/* Centerpiece Letter Display */}
          <div className="relative z-10 flex flex-col items-center">
            <AnimatePresence mode="wait">
              {currentPage ? (
                <motion.div
                  key={currentPage.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.42, ease: EASE_SOFT }}
                  className="w-full"
                >
                  {/* Zoom & pan viewport preserving original aspect ratio and image quality */}
                  <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onDoubleClick={handleDoubleClick}
                    className={`relative w-full overflow-hidden rounded-[2px] flex items-center justify-center bg-[#F6EBDC]/60 select-none ${
                      zoom > 1 ? 'cursor-grab active:cursor-grabbing touch-none' : 'cursor-zoom-in'
                    }`}
                    style={{
                      minHeight: '300px',
                    }}
                  >
                    {imageErrorId === currentPage.id ? (
                      <div className="flex flex-col items-center justify-center px-6 py-20 text-center text-soft-brown">
                        <p className="font-serif text-xl text-burgundy mb-2">
                          This page could not be displayed
                        </p>
                        <p className="text-sm max-w-sm">
                          Try uploading the image again in JPG, PNG, or WebP format.
                        </p>
                      </div>
                    ) : (
                      <img
                        src={currentPage.src}
                        alt={`Handwritten letter page ${currentIndex + 1}`}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onError={() => setImageErrorId(currentPage.id)}
                        className="block w-auto max-w-full h-auto max-h-[82vh] object-contain transition-transform duration-200 ease-out"
                        style={{
                          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                          transformOrigin: 'center center',
                        }}
                      />
                    )}
                  </div>

                  {/* Subtle unboxed caption for multi-page navigation or zoomed hint */}
                  {zoom > 1 && (
                    <p className="mt-2.5 text-center text-xs text-soft-brown/85 font-body">
                      Drag gently to read every word · Double-click to reset
                    </p>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty-stationery"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="flex w-full min-h-[430px] sm:min-h-[540px] flex-col items-center justify-center px-6 sm:px-12 py-16 text-center"
                >
                  {/* Quiet ornamental rose-stem divider */}
                  <svg
                    viewBox="0 0 80 18"
                    className="w-20 h-4 text-dusty-rose mb-7"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line x1="2" y1="9" x2="31" y2="9" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
                    <path
                      d="M40 13.5C38.5 11.8 35.5 9.8 35.5 7.4C35.5 5.8 36.8 4.6 38.2 4.6C39 4.6 39.6 5 40 5.6C40.4 5 41 4.6 41.8 4.6C43.2 4.6 44.5 5.8 44.5 7.4C44.5 9.8 41.5 11.8 40 13.5Z"
                      fill="currentColor"
                      fillOpacity="0.7"
                    />
                    <line x1="49" y1="9" x2="78" y2="9" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
                  </svg>

                  <p className="font-script text-[30px] sm:text-[36px] text-burgundy/85 leading-none mb-4">
                    Waiting for your words
                  </p>

                  <p className="font-serif text-[20px] sm:text-[23px] text-ink/90 max-w-md leading-relaxed font-balance">
                    This sheet of vintage paper is reserved for your actual handwritten letter.
                  </p>

                  <p className="mt-3 font-body text-sm text-soft-brown max-w-sm leading-relaxed">
                    Add one photo or multiple pages. Your original handwriting stays completely untouched and in full resolution.
                  </p>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-burgundy px-7 py-3 font-serif text-[18px] tracking-wide text-ivory transition-all duration-200 hover:bg-burgundy-deep hover:-translate-y-0.5 shadow-[0_8px_24px_-10px_rgba(112,67,75,0.5)] cursor-pointer disabled:opacity-60 min-h-[46px] whitespace-nowrap"
                  >
                    <Upload className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                    <span>{isUploading ? 'Placing letter...' : 'Upload your letter'}</span>
                  </button>

                  <p className="mt-4 text-xs text-soft-brown/75">
                    Or drag and drop image files onto this paper
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {uploadError && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-ivory/95 px-4 py-2 text-sm text-burgundy border border-dusty-rose/50 shadow-sm"
          >
            {uploadError}
          </p>
        )}

        {/* Quiet Reading Controls Strip below the paper */}
        {currentPage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.4, ease: EASE_SOFT }}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 rounded-full bg-ivory/92 px-4 py-2 text-burgundy backdrop-blur-md border border-dusty-rose/40 shadow-[0_10px_30px_-14px_rgba(48,30,24,0.45)]"
          >
            {pages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  aria-label="Previous page"
                  className="inline-flex items-center justify-center rounded-full p-2 hover:bg-blush/60 disabled:opacity-30 cursor-pointer disabled:cursor-default min-w-[40px] min-h-[40px]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-serif text-sm sm:text-[15px] text-ink tabular-nums whitespace-nowrap px-1">
                  Page {currentIndex + 1} of {pages.length}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(pages.length - 1, i + 1))}
                  disabled={currentIndex === pages.length - 1}
                  aria-label="Next page"
                  className="inline-flex items-center justify-center rounded-full p-2 hover:bg-blush/60 disabled:opacity-30 cursor-pointer disabled:cursor-default min-w-[40px] min-h-[40px]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <span aria-hidden="true" className="h-4 w-px bg-dusty-rose/45 mx-1" />
              </>
            )}

            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out of letter"
              className="inline-flex items-center justify-center rounded-full p-2 hover:bg-blush/60 disabled:opacity-30 cursor-pointer disabled:cursor-default min-w-[40px] min-h-[40px]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>

            <span className="min-w-[46px] text-center font-serif text-sm sm:text-[15px] text-ink tabular-nums">
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in to letter"
              className="inline-flex items-center justify-center rounded-full p-2 hover:bg-blush/60 disabled:opacity-30 cursor-pointer disabled:cursor-default min-w-[40px] min-h-[40px]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            {zoom > 1 && (
              <button
                type="button"
                onClick={handleResetZoom}
                aria-label="Reset zoom level"
                className="inline-flex items-center justify-center rounded-full p-2 hover:bg-blush/60 cursor-pointer min-w-[40px] min-h-[40px]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}

            <span aria-hidden="true" className="h-4 w-px bg-dusty-rose/45 mx-1" />

            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              aria-label="View letter full screen"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-serif hover:bg-blush/60 cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Full screen</span>
            </button>

            <span aria-hidden="true" className="h-4 w-px bg-dusty-rose/45 mx-1 hidden sm:block" />

            <button
              type="button"
              onClick={() => setIsManagingPages((open) => !open)}
              aria-expanded={isManagingPages}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-serif hover:bg-blush/60 cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isManagingPages ? 'Done' : 'Pages'}</span>
            </button>
          </motion.div>
        )}

        {/* Quiet Multi-page Thumbnail Strip */}
        {pages.length > 1 && !isManagingPages && (
          <div className="mt-5 flex items-center justify-center gap-2.5 flex-wrap" role="tablist" aria-label="Letter pages">
            {pages.map((page, index) => {
              const isSelected = index === currentIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Read page ${index + 1}`}
                  onClick={() => setCurrentIndex(index)}
                  className={`relative overflow-hidden rounded-[3px] p-0.5 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-ivory ring-2 ring-burgundy shadow-md -translate-y-0.5'
                      : 'bg-ivory/80 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={page.src}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-14 w-11 object-cover rounded-[2px]"
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Discreet Page Management Drawer (add, reorder, remove pages) */}
        <AnimatePresence>
          {isManagingPages && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.25 }}
              className="mt-4 w-full max-w-[780px] rounded-xl bg-ivory/95 p-4 sm:p-5 backdrop-blur-md border border-dusty-rose/40 shadow-[0_12px_36px_-16px_rgba(48,30,24,0.4)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <p className="font-serif text-lg text-burgundy">
                  Manage letter pages
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-sm font-serif text-ivory hover:bg-burgundy-deep transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{isUploading ? 'Adding...' : 'Add page'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {pages.map((page, index) => (
                  <div
                    key={page.id}
                    className="flex flex-col rounded-lg bg-cream/65 p-2 border border-soft-brown/15"
                  >
                    <button
                      type="button"
                      onClick={() => setCurrentIndex(index)}
                      className="overflow-hidden rounded-[3px] bg-ivory mb-2 cursor-pointer aspect-[3/4]"
                    >
                      <img
                        src={page.src}
                        alt={`Letter page ${index + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </button>
                    <div className="flex items-center justify-between gap-1 text-xs text-soft-brown">
                      <span className="tabular-nums truncate">Page {index + 1}</span>
                      {page.source === 'uploaded' && (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void onMovePage(index, index - 1)}
                            disabled={index === 0}
                            aria-label={`Move page ${index + 1} earlier`}
                            className="p-1 rounded hover:bg-blush/70 disabled:opacity-25 cursor-pointer disabled:cursor-default"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onMovePage(index, index + 1)}
                            disabled={index === pages.length - 1}
                            aria-label={`Move page ${index + 1} later`}
                            className="p-1 rounded hover:bg-blush/70 disabled:opacity-25 cursor-pointer disabled:cursor-default"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onRemovePage(page)}
                            aria-label={`Remove page ${index + 1}`}
                            className="p-1 rounded text-burgundy/80 hover:bg-blush/70 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Exact line below the letter */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: EASE_SOFT }}
          className="mt-10 sm:mt-12 text-center font-serif italic text-[clamp(1.25rem,2.6vw,1.65rem)] text-ivory drop-shadow-[0_2px_10px_rgba(44,28,22,0.72)] font-balance"
        >
          Some feelings are too special to leave unsaid.
        </motion.p>
      </div>

      <LetterLightbox
        isOpen={isLightboxOpen}
        pages={pages}
        currentIndex={currentIndex}
        onSelectIndex={setCurrentIndex}
        onClose={() => setIsLightboxOpen(false)}
      />
    </section>
  );
}
