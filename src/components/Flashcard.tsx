"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Volume2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import { VocabItem, playTTS, cn } from "@/lib/utils";
import { useStore } from "@/store/useStore";

interface FlashcardProps {
  vocab: VocabItem;
  onNext?: () => void;
  onPrev?: () => void;
  current?: number;
  total?: number;
}

export function Flashcard({
  vocab,
  onNext,
  onPrev,
  current = 1,
  total = 1,
}: FlashcardProps) {
  const { showPhonetic, togglePhonetic } = useStore();
  const [flipped, setFlipped] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ratings, setRatings] = useState<Record<string, "known" | "review">>({});

  useEffect(() => {
    setFlipped(false);
    setIsPlaying(false);

    const timer = setTimeout(() => {
      handleSpeak();
    }, 80);

    return () => {
      clearTimeout(timer);
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [vocab.id]);

  const handleSpeak = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isPlaying) return;

    setIsPlaying(true);
    const safetyTimer = setTimeout(() => setIsPlaying(false), 1600);
    playTTS(vocab.khmerWord).finally(() => {
      clearTimeout(safetyTimer);
      setTimeout(() => setIsPlaying(false), 300);
    });
  };

  const handleRate = (status: "known" | "review") => {
    setRatings((prev) => ({ ...prev, [vocab.id]: status }));
    setFlipped(false);
    onNext?.();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        if (current < total) onNext?.();
      } else if (e.key === "ArrowLeft") {
        if (current > 1) onPrev?.();
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [current, total]);

  const knownCount = Object.values(ratings).filter((r) => r === "known").length;
  const reviewCount = Object.values(ratings).filter((r) => r === "review").length;
  const progressPct = (current / total) * 100;

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-lg mx-auto">
      {/* Progress + Mastery + Phonetic Toggle */}
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="badge badge-green">Đã thuộc: {knownCount}</span>
            {reviewCount > 0 && <span className="badge badge-red">Cần ôn: {reviewCount}</span>}
          </div>
          <div className="flex items-center gap-2">
            <span className="badge font-black" style={{ background: "var(--card)" }}>
              {current} / {total}
            </span>
            <button
              type="button"
              onClick={togglePhonetic}
              className={cn("badge cursor-pointer", showPhonetic ? "badge-gold" : "")}
              style={!showPhonetic ? { background: "var(--card)" } : undefined}
            >
              {showPhonetic ? <Eye size={12} /> : <EyeOff size={12} />} Phiên âm
            </button>
          </div>
        </div>
        <div className="xp-bar">
          <div className="xp-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* 3D Neo-Brutalist Index Flashcard */}
      <div className="w-full relative h-[320px] sm:h-[370px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={vocab.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.22 }}
            className="w-full h-full"
          >
            <div
              className={cn("flashcard w-full h-full", flipped && "flipped")}
              onClick={() => setFlipped((prev) => !prev)}
            >
              <div className="flashcard-inner w-full h-full">
                {/* FRONT */}
                <div
                  aria-hidden={flipped}
                  className="flashcard-front w-full h-full flex flex-col items-center justify-center p-6 sm:p-8 border-2 border-[var(--border)] shadow-[var(--shadow)] relative"
                  style={{ background: "var(--card)" }}
                >
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="badge badge-green">TỪ KHMER</span>
                    <button
                      type="button"
                      onClick={handleSpeak}
                      aria-label="Nghe phát âm"
                      className={cn(
                        "w-11 h-11 rounded-[var(--radius-base)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex items-center justify-center transition-all",
                        isPlaying
                          ? "bg-[var(--jade)] text-white"
                          : "bg-[var(--jade-soft)] hover:bg-[var(--main-hi)] hover:text-[#0F1F38]"
                      )}
                    >
                      <Volume2 size={20} className={isPlaying ? "animate-pulse" : ""} />
                    </button>
                  </div>

                  <p className="khmer-text text-4xl sm:text-5xl font-bold text-center px-2 mb-3 break-words max-w-full">
                    {vocab.khmerWord}
                  </p>

                  {showPhonetic && (
                    <span
                      className="px-3.5 py-1 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-sm sm:text-base font-extrabold"
                      style={{ background: "var(--warning-soft)", color: "var(--text)" }}
                    >
                      {vocab.phoneticVi}
                    </span>
                  )}

                  <p
                    className="absolute bottom-4 text-xs font-extrabold uppercase tracking-wider"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Chạm vào thẻ để lật nghĩa
                  </p>
                </div>

                {/* BACK */}
                <div
                  aria-hidden={!flipped}
                  className="flashcard-back w-full h-full flex flex-col items-center justify-center p-6 sm:p-8 border-2 border-[var(--border)] shadow-[var(--shadow)] relative"
                  style={{ background: "var(--bg-secondary)" }}
                >
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="badge badge-gold">NGHĨA TIẾNG VIỆT</span>
                    <button
                      type="button"
                      onClick={handleSpeak}
                      aria-label="Nghe lại"
                      className="w-10 h-10 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] flex items-center justify-center"
                    >
                      <Volume2 size={18} className={isPlaying ? "animate-pulse" : ""} />
                    </button>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black text-center mb-1.5 px-2">
                    {vocab.meaningVi}
                  </h3>
                  {vocab.meaningEn && (
                    <p className="text-sm font-bold mb-4" style={{ color: "var(--text-muted)" }}>
                      ({vocab.meaningEn})
                    </p>
                  )}

                  <div className="flex items-center gap-2 mb-4 px-3 py-1.5 rounded-[var(--radius-base)] border-2 border-dashed border-[var(--border-soft)] bg-[var(--card)]">
                    <span className="khmer-text text-lg font-bold">{vocab.khmerWord}</span>
                    <span className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                      • {vocab.phoneticVi}
                    </span>
                  </div>

                  {vocab.exampleVi && (
                    <div
                      className="w-full p-3.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-left"
                      style={{ background: "var(--card)" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (vocab.exampleKh) playTTS(vocab.exampleKh);
                      }}
                    >
                      <p className="text-[10px] font-black uppercase tracking-wider mb-1" style={{ color: "var(--jade)" }}>
                        Ví dụ (chạm để nghe)
                      </p>
                      <p className="khmer-text text-sm sm:text-base font-bold leading-snug">
                        {vocab.exampleKh}
                      </p>
                      <p className="text-xs font-medium mt-1" style={{ color: "var(--text-muted)" }}>
                        {vocab.exampleVi}
                      </p>
                    </div>
                  )}

                  <p
                    className="absolute bottom-3.5 text-[11px] font-extrabold uppercase tracking-wider"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Chạm để lật lại mặt trước
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 4-Button Rating Bar (exact nhaihsk.com UX in KH Learn Lotus & Jade colors) */}
      <div className="grid grid-cols-12 gap-2.5 w-full">
        <button
          type="button"
          onClick={() => onPrev?.()}
          disabled={current <= 1}
          aria-label="Thẻ trước"
          className="col-span-2 btn-secondary !px-0 disabled:opacity-40"
        >
          <ChevronLeft size={20} className="flex-shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => handleRate("review")}
          className="col-span-4 btn-danger !px-2 text-xs sm:text-sm"
        >
          <RotateCcw size={15} className="flex-shrink-0" /> Chưa thuộc
        </button>

        <button
          type="button"
          onClick={() => handleRate("known")}
          className="col-span-4 btn-primary !px-2 text-xs sm:text-sm"
        >
          <Check size={16} className="flex-shrink-0" /> Đã thuộc
        </button>

        <button
          type="button"
          onClick={() => onNext?.()}
          aria-label="Thẻ sau"
          className="col-span-2 btn-secondary !px-0"
        >
          <ChevronRight size={20} className="flex-shrink-0" />
        </button>
      </div>

      <p className="text-xs font-semibold hidden sm:block" style={{ color: "var(--text-muted)" }}>
        Mẹo: Phím ← / → để chuyển thẻ • Space để lật thẻ
      </p>
    </div>
  );
}
