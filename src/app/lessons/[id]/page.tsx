import { useParams, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/Navigation";
import { useKhmerContent } from "@/lib/content";
import { useStore } from "@/store/useStore";
import { Flashcard } from "@/components/Flashcard";
import { QuizGame } from "@/components/QuizGame";
import {
  ArrowLeft,
  BookOpen,
  Brain,
  Volume2,
  Loader2,
  List,
  Eye,
  EyeOff,
  RotateCcw,
  Home,
} from "lucide-react";
import toast from "react-hot-toast";
import { playTTS, prefetchTTS, cn } from "@/lib/utils";

type Mode = "overview" | "flashcard" | "quiz" | "result";

const VIET_TITLES: Record<string, string> = {
  l1: "Chào hỏi cơ bản",
  l2: "Số đếm 1 – 10",
  l3: "Màu sắc cơ bản",
  l4: "Thành viên gia đình",
  l5: "Ẩm thực Khmer",
  l6: "Thế giới động vật",
  l7: "Bộ phận cơ thể",
};

export default function LessonPage() {
  const { lessons: LESSONS, vocabulary: VOCABULARY } = useKhmerContent();
  const params = useParams();
  const id = params?.id as string;
  const navigate = useNavigate();
  const { completeLesson, showPhonetic, togglePhonetic } = useStore();
  const [mode, setMode] = useState<Mode>("overview");
  const [cardIndex, setCardIndex] = useState(0);
  const [quizResult, setQuizResult] = useState({ score: 0, xp: 0 });
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    setMode("overview");
    setCardIndex(0);
  }, [id]);

  const lesson = LESSONS.find((l) => l.id === id);
  const vocab = VOCABULARY.filter((v) => v.lessonId === id);

  // Pre-warm next flashcard audio in background for 0ms instant playback
  useEffect(() => {
    if (mode === "flashcard") {
      const nextItem = vocab[cardIndex + 1];
      if (nextItem) prefetchTTS(nextItem.khmerWord);
    }
  }, [mode, cardIndex, id]);

  if (!lesson) {
    return (
      <AppShell pageTitle="Bài học">
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="card p-8 space-y-4">
            <div className="text-5xl">😕</div>
            <h2 className="text-xl font-black">Không tìm thấy bài học</h2>
            <Link to="/lessons" className="btn-primary w-full">
              <ArrowLeft size={16} /> Về danh sách bài học
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const viTitle = VIET_TITLES[lesson.id] || lesson.title;

  const handleSpeak = (vocabItem: (typeof vocab)[0]) => {
    if (speakingId) return;
    setSpeakingId(vocabItem.id);
    playTTS(vocabItem.khmerWord).finally(() => {
      setTimeout(() => setSpeakingId(null), 300);
    });
  };

  const handleQuizComplete = async (score: number, xp: number) => {
    setQuizResult({ score, xp });
    completeLesson(lesson.id);

    const state = useStore.getState();
    if (state.user && state.user.id !== "demo-1") {
      try {
        const { updateUserStats } = await import("@/lib/user");
        await updateUserStats(state.user.id, {
          completedLessons: state.completedLessons,
        });
      } catch {
        // ignore offline sync error
      }
    }

    setTimeout(() => setMode("result"), 1200);
  };

  const studyModes: { id: "overview" | "flashcard" | "quiz"; label: string; shortLabel: string; icon: typeof List }[] = [
    { id: "overview", label: "Từ vựng", shortLabel: "Từ vựng", icon: List },
    { id: "flashcard", label: "Flashcard", shortLabel: "Flashcard", icon: BookOpen },
    { id: "quiz", label: "Trắc nghiệm", shortLabel: "Quiz", icon: Brain },
  ];

  return (
    <AppShell
      pageTitle={`Bài ${lesson.order}: ${viTitle}`}
      hideBottomNav={mode === "flashcard" || mode === "quiz"}
      showFooter={mode === "overview"}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
        {/* Top Study Utility Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to="/lessons"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] text-xs sm:text-sm font-extrabold hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
            >
              <ArrowLeft size={15} /> Danh sách bài
            </Link>
            <span
              className="px-3 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs font-black"
              style={{ background: "var(--jade)", color: "#FFFFFF" }}
            >
              Bài {lesson.order}
            </span>
            <span className="badge" style={{ background: "var(--card)" }}>
              {vocab.length} từ
            </span>
          </div>

          <button
            type="button"
            onClick={togglePhonetic}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs font-extrabold transition-all",
              showPhonetic
                ? "bg-[var(--main-hi)] text-[#0F1F38] shadow-[var(--shadow-sm)]"
                : "bg-[var(--card)]"
            )}
          >
            {showPhonetic ? <Eye size={14} /> : <EyeOff size={14} />}
            Phiên âm
          </button>
        </div>

        {/* Lesson Title with Marker Highlight */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
            <span className="marker-highlight">{viTitle}</span>
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
            <span className="khmer-text text-lg sm:text-xl font-bold" style={{ color: "var(--jade)" }}>
              {lesson.titleKh}
            </span>
            <span className="text-xs sm:text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              — {lesson.description}
            </span>
          </div>
        </div>

        {/* Study Mode Switcher */}
        {mode !== "result" && (
          <div className="grid grid-cols-3 gap-2.5">
            {studyModes.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:px-4 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-xs sm:text-sm whitespace-nowrap transition-all min-h-[46px]",
                    active
                      ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E] shadow-none translate-x-[2px] translate-y-[2px]"
                      : "bg-[var(--card)] shadow-[var(--shadow-sm)] hover:bg-[var(--bg-secondary)]"
                  )}
                >
                  <Icon size={16} className="flex-shrink-0" />
                  <span className="sm:hidden">{m.shortLabel}</span>
                  <span className="hidden sm:inline">{m.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <AnimatePresence mode="wait">
          {mode === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button onClick={() => setMode("flashcard")} className="btn-gold w-full text-sm sm:text-base">
                  <BookOpen size={18} /> Học Flashcard 3D ({vocab.length} thẻ)
                </button>
                <button onClick={() => setMode("quiz")} className="btn-primary w-full text-sm sm:text-base">
                  <Brain size={18} /> Làm Quiz kiểm tra (+{lesson.xpReward} XP)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {vocab.map((v, idx) => (
                  <div
                    key={v.id}
                    onClick={() => handleSpeak(v)}
                    className="card-interactive p-4 cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[11px] font-black opacity-50">
                            #{String(idx + 1).padStart(2, "0")}
                          </span>
                          {showPhonetic && (
                            <span
                              className="px-2 py-0.5 rounded-[4px] border border-[var(--border-soft)] text-[11px] font-bold truncate"
                              style={{ background: "var(--warning-soft)", color: "var(--text)" }}
                            >
                              {v.phoneticVi}
                            </span>
                          )}
                        </div>
                        <p className="khmer-text text-xl sm:text-2xl font-bold break-words">
                          {v.khmerWord}
                        </p>
                        <p className="text-sm font-extrabold mt-0.5" style={{ color: "var(--jade)" }}>
                          {v.meaningVi}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Nghe phát âm ${v.khmerWord}`}
                        className={cn(
                          "w-11 h-11 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-center flex-shrink-0 transition-colors shadow-[var(--shadow-sm)]",
                          speakingId === v.id
                            ? "bg-[var(--main-hi)] text-[#0F1F38]"
                            : "bg-[var(--jade-soft)]"
                        )}
                      >
                        {speakingId === v.id ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Volume2 size={18} />
                        )}
                      </button>
                    </div>

                    {v.exampleKh && (
                      <div
                        className="pt-2.5 border-t-2 border-dashed border-[var(--border-soft)] text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          playTTS(v.exampleKh!);
                        }}
                      >
                        <p className="khmer-text text-sm font-bold leading-snug">{v.exampleKh}</p>
                        {v.exampleVi && (
                          <p className="mt-0.5 font-medium" style={{ color: "var(--text-muted)" }}>
                            {v.exampleVi}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {mode === "flashcard" && vocab[cardIndex] && (
            <motion.div
              key="flashcard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="py-2 space-y-5"
            >
              <Flashcard
                vocab={vocab[cardIndex]}
                current={cardIndex + 1}
                total={vocab.length}
                onNext={() => {
                  if (cardIndex < vocab.length - 1) setCardIndex((i) => i + 1);
                  else {
                    toast.success("Đã xem hết thẻ! Chuyển sang làm Quiz nhé!");
                    setMode("quiz");
                  }
                }}
                onPrev={() => setCardIndex((i) => Math.max(0, i - 1))}
              />
              <div className="max-w-lg mx-auto">
                <button onClick={() => setMode("quiz")} className="btn-secondary w-full text-sm">
                  <Brain size={17} /> Chuyển sang làm Quiz ngay
                </button>
              </div>
            </motion.div>
          )}

          {mode === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="py-2"
            >
              <QuizGame vocab={vocab} onComplete={handleQuizComplete} />
            </motion.div>
          )}

          {mode === "result" && (
            <motion.div
              key="result"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-md mx-auto py-6 text-center space-y-5"
            >
              <div className="card p-6 sm:p-8 space-y-5">
                <div className="text-6xl animate-bounce-in">🏆</div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black">Hoàn thành bài học!</h2>
                  <p className="text-sm font-medium mt-1" style={{ color: "var(--text-muted)" }}>
                    Bạn vừa hoàn tất <strong>{viTitle}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div
                    className="p-4 rounded-[var(--radius-base)] border-2 border-[var(--border)]"
                    style={{ background: "var(--jade-soft)" }}
                  >
                    <p className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                      Số câu đúng
                    </p>
                    <p className="text-2xl font-black mt-0.5" style={{ color: "var(--jade)" }}>
                      {quizResult.score} điểm
                    </p>
                  </div>
                  <div
                    className="p-4 rounded-[var(--radius-base)] border-2 border-[var(--border)]"
                    style={{ background: "var(--warning-soft)" }}
                  >
                    <p className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                      XP nhận được
                    </p>
                    <p className="text-2xl font-black mt-0.5" style={{ color: "var(--gold-dark)" }}>
                      +{quizResult.xp} XP
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    onClick={() => navigate("/lessons")}
                    className="btn-primary w-full text-sm sm:text-base"
                  >
                    <Home size={17} /> Về lộ trình bài học
                  </button>
                  <button
                    onClick={() => {
                      setMode("overview");
                      setCardIndex(0);
                    }}
                    className="btn-secondary w-full text-sm sm:text-base"
                  >
                    <RotateCcw size={17} /> Ôn tập lại bài này
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
