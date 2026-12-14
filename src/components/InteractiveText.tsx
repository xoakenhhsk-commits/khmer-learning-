import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playTTS } from "@/lib/utils";
import { Volume2, X } from "lucide-react";

interface InteractiveTextProps {
  contentKh: string;
  wordMeanings: { [word: string]: { vi: string; phonetic: string } };
}

export function InteractiveText({ contentKh, wordMeanings }: InteractiveTextProps) {
  const [selectedWord, setSelectedWord] = useState<{
    word: string;
    vi: string;
    phonetic: string;
  } | null>(null);

  const keys = Object.keys(wordMeanings).sort((a, b) => b.length - a.length);

  if (keys.length === 0) {
    return <p className="khmer-text text-xl leading-loose">{contentKh}</p>;
  }

  const escapedKeys = keys
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const regex = new RegExp(`(${escapedKeys})`, "g");
  const lines = contentKh.split("\n");

  const handleWordClick = (word: string) => {
    const info = wordMeanings[word];
    if (info) {
      setSelectedWord({ word, ...info });
      playTTS(word);
    }
  };

  return (
    <div className="relative">
      <div className="space-y-4">
        {lines.map((line, lineIdx) => {
          const segments = line.split(regex);
          return (
            <p
              key={lineIdx}
              className="khmer-text text-xl sm:text-2xl leading-[2.2] tracking-wide select-none"
            >
              {segments.map((seg, i) => {
                const isKnown = wordMeanings[seg];
                const isSelected = selectedWord?.word === seg;
                return isKnown ? (
                  <span
                    key={i}
                    onClick={() => handleWordClick(seg)}
                    className="cursor-pointer px-1 rounded-[4px] border-b-2 border-dashed transition-colors"
                    style={{
                      borderColor: "var(--jade)",
                      backgroundColor: isSelected ? "var(--main-hi)" : "var(--jade-soft)",
                      color: isSelected ? "#0F1F38" : "var(--text)",
                    }}
                  >
                    {seg}
                  </span>
                ) : (
                  <span key={i}>{seg}</span>
                );
              })}
            </p>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedWord && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed inset-x-3 bottom-20 lg:sticky lg:bottom-4 lg:inset-x-auto mt-6 p-4 sm:p-5 rounded-[var(--radius-base)] border-2 border-[var(--border)] shadow-[var(--shadow-ink)] z-40"
            style={{ background: "var(--card)" }}
          >
            <button
              type="button"
              onClick={() => setSelectedWord(null)}
              aria-label="Đóng khung nghĩa"
              className="absolute right-3 top-3 w-8 h-8 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-center"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 pr-10 mb-2">
              <h3 className="khmer-text text-2xl sm:text-3xl font-bold">{selectedWord.word}</h3>
              <button
                type="button"
                onClick={() => playTTS(selectedWord.word)}
                aria-label="Nghe phát âm"
                className="w-10 h-10 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--jade)] text-white shadow-[var(--shadow-sm)] flex items-center justify-center flex-shrink-0"
              >
                <Volume2 size={18} />
              </button>
            </div>
            <p className="text-xs font-extrabold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              / {selectedWord.phonetic} /
            </p>
            <div
              className="px-3.5 py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)]"
              style={{ background: "var(--jade-soft)" }}
            >
              <p className="text-base font-black">{selectedWord.vi}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
