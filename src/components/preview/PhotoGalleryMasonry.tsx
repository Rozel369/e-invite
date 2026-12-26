"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { DemoGalleryPhoto } from "@/data/preview-templates";

interface PhotoGalleryMasonryProps {
  photos: DemoGalleryPhoto[];
  isDemo?: boolean;
  accentColor: string;
  cardBg: string;
  borderColor: string;
  textColor: string;
  mutedColor: string;
}

export function PhotoGalleryMasonry({
  photos,
  isDemo = false,
  accentColor,
  cardBg,
  borderColor,
  textColor,
  mutedColor,
}: PhotoGalleryMasonryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, photos.length]);

  if (!photos || photos.length === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="columns-2 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
        {photos.map((photo, index) => (
          <motion.button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
            style={{ backgroundColor: cardBg, borderColor }}
            className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border text-left shadow-xs focus:outline-none focus:ring-2"
            aria-label={`Open photo: ${photo.captionEn}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                photo.aspect === "portrait"
                  ? "aspect-[3/4]"
                  : photo.aspect === "square"
                  ? "aspect-square"
                  : "aspect-[4/3]"
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
              <span className="font-khmer text-[10px] text-white/95 line-clamp-1">
                {photo.captionKh}
              </span>
              <Expand className="h-3.5 w-3.5 text-white shrink-0 ml-2" />
            </div>
            {isDemo && (
              <span className="absolute top-2 left-2 rounded-full bg-emerald/88 backdrop-blur-sm px-2 py-0.5 text-[10px] font-khmer font-medium text-gold-light border border-gold/35">
                រូបភាពគំរូ / Demo
              </span>
            )}
          </motion.button>
        ))}
      </div>

      {isDemo && (
        <p
          style={{ color: mutedColor }}
          className="mt-4 text-center text-xs font-khmer leading-relaxed"
        >
          រូបភាពខាងលើជារូបភាពគំរូ — រូបថត Pre-Wedding ពិតរបស់គូស្វាមីភរិយានឹងត្រូវដាក់ជំនួស។
        </p>
      )}

      {/* Full-screen Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/95 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery photo lightbox"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(
                      (activeIndex - 1 + photos.length) % photos.length
                    );
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 sm:left-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex + 1) % photos.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 sm:right-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full flex flex-col items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl border border-white/10"
              />
              <div className="mt-4 text-center">
                <p
                  data-accent={accentColor}
                  className="font-khmer text-xs sm:text-sm font-medium text-[#F5DEAA]"
                >
                  {activePhoto.captionKh}
                </p>
                <p className="text-xs text-white/90 mt-0.5">
                  {activePhoto.captionEn} • {activeIndex + 1} / {photos.length}
                </p>
                <span className="sr-only" style={{ color: textColor }}>
                  {activePhoto.alt}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
