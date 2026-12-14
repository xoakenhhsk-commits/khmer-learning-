"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { Volume2, CheckCircle2, XCircle, Heart, Flame } from "lucide-react";
import { cn, shuffleArray, playTTS } from "@/lib/utils";
import { VocabItem } from "@/lib/data";
import toast from "react-hot-toast";

interface QuizProps {
  vocab: VocabItem[];
  onComplete: (score: number, xp: number) => void;
}

type Question = {
  vocab: VocabItem;
  options: string[];
  correctAnswer: string;
  type: "kh_to_vi" | "vi_to_kh";
};

function buildQuestions(vocab: VocabItem[]): Question[] {
  return vocab.map((item) => {
    const isKhToVi = Math.random() > 0.35;
    const others = vocab.filter((v) => v.id !== item.id);
    const wrongOptions = shuffleArray(others)
      .slice(0, 3)
      .map((v) => (isKhToVi ? v.meaningVi : v.khmerWord));
    const correctAnswer = isKhToVi ? item.meaningVi : item.khmerWord;
    const options = shuffleArray([correctAnswer, ...wrongOptions]);
    return { vocab: item, options, correctAnswer, type: isKhToVi ? "kh_to_vi" : "vi_to_kh" };
  });
}

export function QuizGame({ vocab, onComplete }: QuizProps) {
  const [questions] = useState(() => buildQuestions(shuffleArray(vocab).slice(0, Math.min(6, vocab.length))));
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const { loseHeart, addXP, hearts, showPhonetic } = useStore();

  const q = questions[current];

  useEffect(() => {
    if (q?.type === "kh_to_vi") {
      const t = setTimeout(() => {
        setIsPlaying(true);
        const safety = setTimeout(() => setIsPlaying(false), 1600);
        playTTS(q.vocab.khmerWord).finally(() => {
          clearTimeout(safety);
          setTimeout(() => setIsPlaying(false), 300);
        });
      }, 350);
      return () => clearTimeout(t);
    }
  }, [current]);

  const handleSpeak = () => {
    if (isPlaying || !q) return;
    setIsPlaying(true);
    const safety = setTimeout(() => setIsPlaying(false), 1600);
    playTTS(q.vocab.khmerWord).finally(() => {
      clearTimeout(safety);
      setTimeout(() => setIsPlaying(false), 300);
    });
  };

  const handleAnswer = (option: string) => {
    if (answered || !q) return;
    setSelected(option);
    setAnswered(true);
    const correct = option === q.correctAnswer;

    if (correct) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
      toast.success("Chính xác!", { duration: 1000 });
      playTTS(q.vocab.khmerWord);
    } else {
      setCombo(0);
      loseHeart();
      toast.error(`Đáp án đúng: ${q.correctAnswer}`, { duration: 1800 });
      setTimeout(() => playTTS(q.vocab.khmerWord), 400);
    }

    setTimeout(async () => {
      if (current < questions.length - 1) {
        setCurrent((c) => c + 1);
        setSelected(null);
        setAnswered(false);
      } else {
        const finalScore = correct ? score + 1 : score;
        const xpEarned = finalScore * 10 + (finalScore === questions.length ? 20 : 0);

        addXP(xpEarned);

        const state = useStore.getState();
        if (state.user && state.user.id !== "demo-1") {
          try {
            const { updateUserStats } = await import("@/lib/user");
            await updateUserStats(state.user.id, { xp: state.user.xp });
          } catch {
            // offline fallback
          }
        }

        setShowResult(true);
        onComplete(finalScore, xpEarned);
      }
    }, 1500);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (answered || showResult || !q) return;
      const idx = ["1", "2", "3", "4"].indexOf(e.key);
      if (idx !== -1 && q.options[idx]) {
        handleAnswer(q.options[idx]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, showResult, current, q]);

  if (!q) return null;

  if (showResult) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="card p-6 sm:p-8 flex flex-col items-center text-center gap-4 max-w-md mx-auto"
      >
        <div className="text-6xl animate-bounce-in">
          {pct >= 80 ? "🏆" : pct >= 60 ? "⭐" : "📚"}
        </div>
        <h2 className="text-2xl sm:text-3xl font-black">
          {pct >= 80 ? "Xuất sắc!" : pct >= 60 ? "Rất tốt!" : "Cố gắng thêm nhé!"}
        </h2>
        <div className="text-5xl font-black" style={{ color: "var(--jade)" }}>
          {pct}%
        </div>
        <p className="text-sm font-bold" style={{ color: "var(--text-muted)" }}>
          Đúng {score}/{questions.length} câu hỏi
        </p>
        <span className="badge badge-gold text-sm px-4 py-1.5">
          ⚡ +{score * 10 + (pct === 100 ? 20 : 0)} XP
        </span>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-5 w-full max-w-2xl mx-auto">
      <div className="flex items-center gap-2.5">
        <div className="flex-1 xp-bar">
          <div className="xp-fill" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
        </div>
        {combo >= 2 && (
          <span className="badge badge-gold">
            <Flame size={13} className="fill-current" /> ×{combo}
          </span>
        )}
        <span className="badge font-black" style={{ background: "var(--card)" }}>
          {current + 1}/{questions.length}
        </span>
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--lotus-soft)]">
          <Heart size={14} className="fill-current" style={{ color: "var(--lotus)" }} />
          <span className="text-xs font-black" style={{ color: "var(--lotus)" }}>
            {hearts}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ x: 24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -24, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <div className="card p-6 sm:p-8 text-center">
            <span className="badge badge-green mb-4">
              {q.type === "kh_to_vi" ? "Chọn nghĩa tiếng Việt đúng" : "Chọn từ tiếng Khmer đúng"}
            </span>

            <div className="flex items-center justify-center gap-3 my-2">
              <p
                className={cn(
                  "font-black break-words",
                  q.type === "kh_to_vi" ? "khmer-text text-3xl sm:text-5xl cursor-pointer" : "text-2xl sm:text-3xl"
                )}
                onClick={() => q.type === "kh_to_vi" && handleSpeak()}
              >
                {q.type === "kh_to_vi" ? q.vocab.khmerWord : q.vocab.meaningVi}
              </p>

              {q.type === "kh_to_vi" && (
                <button
                  type="button"
                  onClick={handleSpeak}
                  aria-label="Nghe từ vựng"
                  className="w-11 h-11 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--jade-soft)] hover:bg-[var(--main-hi)] hover:text-[#0F1F38] shadow-[var(--shadow-sm)] flex items-center justify-center flex-shrink-0"
                >
                  <Volume2 size={18} className={isPlaying ? "animate-pulse" : ""} />
                </button>
              )}
            </div>

            {q.type === "kh_to_vi" && showPhonetic && (
              <p className="mt-2 text-sm font-bold" style={{ color: "var(--text-muted)" }}>
                / {q.vocab.phoneticVi} /
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((option, i) => {
              const isSelected = selected === option;
              const isCorrect = option === q.correctAnswer;
              const showFeedback = answered;
              return (
                <button
                  key={`${current}-${i}`}
                  type="button"
                  disabled={answered}
                  onClick={() => handleAnswer(option)}
                  className={cn(
                    "quiz-option",
                    showFeedback && isCorrect && "correct",
                    showFeedback && isSelected && !isCorrect && "wrong"
                  )}
                >
                  <span
                    className="w-8 h-8 rounded-[4px] border-2 border-[var(--border)] flex items-center justify-center font-black text-xs flex-shrink-0"
                    style={{ background: "var(--bg-secondary)" }}
                  >
                    {i + 1}
                  </span>
                  <span
                    className={cn(
                      "flex-1 text-left font-bold leading-snug",
                      q.type === "vi_to_kh" && "khmer-text text-xl"
                    )}
                  >
                    {option}
                  </span>
                  {showFeedback && isCorrect && (
                    <CheckCircle2 size={20} style={{ color: "var(--jade)" }} className="flex-shrink-0" />
                  )}
                  {showFeedback && isSelected && !isCorrect && (
                    <XCircle size={20} style={{ color: "var(--lotus)" }} className="flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="text-center text-xs font-semibold hidden sm:block" style={{ color: "var(--text-muted)" }}>
        Mẹo: Bấm phím 1, 2, 3, 4 trên bàn phím để trả lời nhanh
      </p>
    </div>
  );
}
