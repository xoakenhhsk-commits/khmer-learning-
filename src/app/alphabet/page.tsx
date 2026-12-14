import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/Navigation";
import { useStore } from "@/store/useStore";
import { khmerConsonants, khmerVowels, KhmerConsonant, KhmerVowel } from "@/data/alphabet";
import { shuffleArray, cn } from "@/lib/utils";
import {
  BrainCircuit,
  ArrowLeft,
  Trophy,
  X,
  CheckCircle2,
  XCircle,
} from "lucide-react";

type Mode = "learn" | "quiz" | "result";
type Tab = "consonants" | "vowels";

export default function AlphabetPage() {
  const [mode, setMode] = useState<Mode>("learn");
  const [tab, setTab] = useState<Tab>("consonants");
  const [selectedChar, setSelectedChar] = useState<KhmerConsonant | KhmerVowel | null>(null);
  const [seriesFilter, setSeriesFilter] = useState<"all" | "A" | "O">("all");

  const [quizQuestions, setQuizQuestions] = useState<(KhmerConsonant | KhmerVowel)[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState<(KhmerConsonant | KhmerVowel)[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const addXP = useStore((state) => state.addXP);

  const startQuiz = () => {
    const dataSource: (KhmerConsonant | KhmerVowel)[] =
      tab === "consonants" ? khmerConsonants : khmerVowels;
    const shuffled = shuffleArray(dataSource).slice(0, 10);
    setQuizQuestions(shuffled);
    setCurrentIndex(0);
    setScore(0);
    setMode("quiz");
    generateOptions(shuffled[0]);
  };

  const generateOptions = (correctChar: KhmerConsonant | KhmerVowel) => {
    const dataSource: (KhmerConsonant | KhmerVowel)[] =
      tab === "consonants" ? khmerConsonants : khmerVowels;
    const others = dataSource.filter((c) => c.id !== correctChar.id);
    const wrongOptions = shuffleArray(others).slice(0, 3);
    setOptions(shuffleArray([correctChar, ...wrongOptions]));
    setSelectedAnswer(null);
  };

  const handleAnswer = (answerId: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(answerId);
    const correct = answerId === quizQuestions[currentIndex].id;

    if (correct) {
      setScore((s) => s + 1);
    }

    setTimeout(() => {
      if (currentIndex < quizQuestions.length - 1) {
        generateOptions(quizQuestions[currentIndex + 1]);
        setCurrentIndex((i) => i + 1);
      } else {
        setMode("result");
        addXP((correct ? score + 1 : score) * 5);
      }
    }, 900);
  };

  const isConsonant = (char: KhmerConsonant | KhmerVowel): char is KhmerConsonant => {
    return (char as KhmerConsonant).series !== undefined;
  };

  const displayedItems: (KhmerConsonant | KhmerVowel)[] =
    tab === "consonants"
      ? seriesFilter === "all"
        ? khmerConsonants
        : khmerConsonants.filter((c) => c.series === seriesFilter)
      : khmerVowels;

  return (
    <AppShell pageTitle="Bảng chữ cái Khmer" hideBottomNav={mode === "quiz"}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="badge badge-green mb-2">NỀN TẢNG CHỮ VIẾT</span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Bảng chữ cái <span className="marker-highlight">Khmer</span>
            </h1>
            <p className="text-xs sm:text-sm font-medium mt-1" style={{ color: "var(--text-muted)" }}>
              Chạm từng ô chữ để xem phiên âm, ký tự chân (ជើង) và phân biệt nhóm giọng A / O
            </p>
          </div>

          <div className="flex gap-2.5 w-full sm:w-auto">
            {mode === "learn" ? (
              <button onClick={startQuiz} className="btn-gold w-full sm:w-auto text-sm">
                <BrainCircuit size={18} /> Luyện Quiz ({tab === "consonants" ? "Phụ âm" : "Nguyên âm"})
              </button>
            ) : (
              <button onClick={() => setMode("learn")} className="btn-secondary w-full sm:w-auto text-sm">
                <ArrowLeft size={18} /> Về bảng chữ cái
              </button>
            )}
          </div>
        </div>

        {mode === "learn" && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="grid grid-cols-2 sm:inline-flex gap-2">
              <button
                onClick={() => setTab("consonants")}
                className={cn(
                  "px-4 py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-xs sm:text-sm transition-all",
                  tab === "consonants"
                    ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E]"
                    : "bg-[var(--card)] shadow-[var(--shadow-sm)]"
                )}
              >
                Phụ âm (33)
              </button>
              <button
                onClick={() => setTab("vowels")}
                className={cn(
                  "px-4 py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-xs sm:text-sm transition-all",
                  tab === "vowels"
                    ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E]"
                    : "bg-[var(--card)] shadow-[var(--shadow-sm)]"
                )}
              >
                Nguyên âm (25)
              </button>
            </div>

            {tab === "consonants" && (
              <div className="flex items-center gap-2 flex-wrap">
                {(
                  [
                    { id: "all", label: "Tất cả" },
                    { id: "A", label: 'Giọng "A" (Thanh)' },
                    { id: "O", label: 'Giọng "O" (Trầm)' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSeriesFilter(f.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs font-extrabold transition-all",
                      seriesFilter === f.id
                        ? f.id === "A"
                          ? "bg-[var(--jade-soft)]"
                          : f.id === "O"
                          ? "bg-[var(--sky-soft)]"
                          : "bg-[var(--main-hi)] text-[#0F1F38]"
                        : "bg-[var(--card)] opacity-80"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === "learn" && (
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-3 animate-fade-in">
            {displayedItems.map((item) => {
              const isCons = isConsonant(item);
              const tileBg = !isCons
                ? "var(--warning-soft)"
                : item.series === "A"
                ? "var(--jade-soft)"
                : "var(--sky-soft)";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedChar(item)}
                  className="card-interactive flex flex-col items-center justify-center p-2.5 sm:p-3 aspect-square relative group"
                  style={{ background: tileBg }}
                >
                  {isCons && (
                    <span className="absolute top-1.5 right-1.5 text-[9px] font-black px-1 rounded bg-[var(--card)] border border-[var(--border-soft)]">
                      {item.series}
                    </span>
                  )}
                  <span className="khmer-text text-3xl sm:text-4xl font-bold leading-none mb-1">
                    {item.char}
                  </span>
                  <span
                    className="text-[11px] sm:text-xs font-extrabold truncate max-w-full"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {isCons ? item.phonetic : item.phoneticA}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <AnimatePresence>
          {selectedChar && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
              onClick={() => setSelectedChar(null)}
            >
              <motion.div
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                className="w-full sm:max-w-md bg-[var(--card)] border-t-2 sm:border-2 border-[var(--border)] rounded-t-xl sm:rounded-[var(--radius-base)] shadow-[var(--shadow-ink)] p-6 relative"
                style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedChar(null)}
                  aria-label="Đóng"
                  className="absolute top-4 right-4 w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-center"
                >
                  <X size={18} />
                </button>

                <div className="flex flex-col items-center text-center">
                  {isConsonant(selectedChar) ? (
                    <>
                      <div
                        className="w-28 h-28 rounded-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex items-center justify-center mb-4"
                        style={{
                          background:
                            selectedChar.series === "A" ? "var(--jade-soft)" : "var(--sky-soft)",
                        }}
                      >
                        <span className="khmer-text text-6xl font-bold">{selectedChar.char}</span>
                      </div>

                      <h2 className="text-3xl font-black">{selectedChar.phonetic}</h2>
                      <span
                        className={cn(
                          "badge mt-1.5 mb-5",
                          selectedChar.series === "A" ? "badge-green" : "badge-blue"
                        )}
                      >
                        Nhóm giọng "{selectedChar.series}" ({selectedChar.series === "A" ? "Thanh" : "Trầm"})
                      </span>

                      <div className="grid grid-cols-2 gap-3 w-full">
                        <div className="p-3.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg-secondary)]">
                          <p className="text-[10px] font-black uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                            Ký tự chân (ជើង)
                          </p>
                          <p className="khmer-text text-3xl font-bold">{selectedChar.subscript}</p>
                        </div>
                        <div className="p-3.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg-secondary)] flex flex-col justify-center">
                          <p className="text-[10px] font-black uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                            Ý nghĩa gợi nhớ
                          </p>
                          <p className="text-sm font-extrabold">{selectedChar.meaning}</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className="w-28 h-28 rounded-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex items-center justify-center mb-4"
                        style={{ background: "var(--warning-soft)" }}
                      >
                        <span className="khmer-text text-6xl font-bold">{selectedChar.char}</span>
                      </div>

                      <h2 className="text-2xl font-black">{selectedChar.name}</h2>
                      <span className="badge badge-gold mt-1.5 mb-5">Nguyên âm phụ thuộc</span>

                      <div className="grid grid-cols-2 gap-3 w-full">
                        <div
                          className="p-3.5 rounded-[var(--radius-base)] border-2 border-[var(--border)]"
                          style={{ background: "var(--jade-soft)" }}
                        >
                          <p className="text-[10px] font-black uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                            Giọng A ({selectedChar.speakA})
                          </p>
                          <p className="text-2xl font-black">{selectedChar.phoneticA}</p>
                        </div>
                        <div
                          className="p-3.5 rounded-[var(--radius-base)] border-2 border-[var(--border)]"
                          style={{ background: "var(--sky-soft)" }}
                        >
                          <p className="text-[10px] font-black uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                            Giọng O ({selectedChar.speakO})
                          </p>
                          <p className="text-2xl font-black">{selectedChar.phoneticO}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {mode === "quiz" && quizQuestions.length > 0 && quizQuestions[currentIndex] && (
          <div className="max-w-xl mx-auto space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex-1 xp-bar">
                <div
                  className="xp-fill"
                  style={{ width: `${((currentIndex + 1) / quizQuestions.length) * 100}%` }}
                />
              </div>
              <span className="badge font-black" style={{ background: "var(--card)" }}>
                {currentIndex + 1} / {quizQuestions.length}
              </span>
            </div>

            <div className="card p-7 sm:p-10 text-center">
              <span className="badge badge-green mb-3">
                {isConsonant(quizQuestions[currentIndex])
                  ? "Chọn phụ âm tương ứng với phiên âm"
                  : "Chọn nguyên âm tương ứng với phiên âm"}
              </span>
              <h2 className="text-4xl sm:text-5xl font-black my-3">
                {isConsonant(quizQuestions[currentIndex])
                  ? (quizQuestions[currentIndex] as KhmerConsonant).phonetic
                  : `${(quizQuestions[currentIndex] as KhmerVowel).phoneticA} / ${
                      (quizQuestions[currentIndex] as KhmerVowel).phoneticO
                    }`}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {options.map((opt, idx) => {
                const isCorrect = opt.id === quizQuestions[currentIndex].id;
                const isPicked = opt.id === selectedAnswer;
                let stateClass = "";
                if (selectedAnswer) {
                  if (isCorrect) stateClass = "correct";
                  else if (isPicked) stateClass = "wrong";
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleAnswer(opt.id)}
                    disabled={!!selectedAnswer}
                    className={cn("quiz-option justify-center flex-col py-6 relative", stateClass)}
                  >
                    <span
                      className="absolute top-2.5 left-2.5 w-6 h-6 rounded-[4px] border border-[var(--border)] text-[11px] font-black flex items-center justify-center"
                      style={{ background: "var(--bg-secondary)" }}
                    >
                      {idx + 1}
                    </span>
                    <span className="khmer-text text-4xl sm:text-5xl font-bold">{opt.char}</span>
                    {selectedAnswer && isCorrect && (
                      <CheckCircle2 size={18} style={{ color: "var(--jade)" }} className="absolute top-2.5 right-2.5" />
                    )}
                    {selectedAnswer && isPicked && !isCorrect && (
                      <XCircle size={18} style={{ color: "var(--lotus)" }} className="absolute top-2.5 right-2.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === "result" && (
          <div className="max-w-md mx-auto card p-6 sm:p-8 text-center space-y-5 animate-bounce-in">
            <div
              className="w-20 h-20 rounded-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex items-center justify-center mx-auto"
              style={{ background: "var(--main-hi)", color: "#0F1F38" }}
            >
              <Trophy size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-black">Hoàn thành luyện tập!</h2>
              <p className="text-sm font-bold mt-1" style={{ color: "var(--text-muted)" }}>
                Bạn trả lời đúng <strong style={{ color: "var(--jade)" }}>{score}/{quizQuestions.length}</strong> câu
              </p>
            </div>
            <span className="badge badge-gold text-base px-4 py-1.5">+{score * 5} XP</span>
            <div className="space-y-2.5 pt-2">
              <button onClick={startQuiz} className="btn-primary w-full">
                Luyện thêm lượt mới
              </button>
              <button onClick={() => setMode("learn")} className="btn-secondary w-full">
                Quay lại bảng chữ cái
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
