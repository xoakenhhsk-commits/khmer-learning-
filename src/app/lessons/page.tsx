import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/Navigation";
import { useStore } from "@/store/useStore";
import { CATEGORIES } from "@/lib/data";
import { useKhmerContent } from "@/lib/content";
import { CheckCircle2, Zap, BookOpen, ChevronRight, Layers, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const VIET_TITLES: Record<string, string> = {
  l1: "Chào hỏi cơ bản",
  l2: "Số đếm 1 – 10",
  l3: "Màu sắc cơ bản",
  l4: "Thành viên gia đình",
  l5: "Ẩm thực Khmer",
  l6: "Thế giới động vật",
  l7: "Bộ phận cơ thể",
};

const VIET_CATEGORIES: Record<string, string> = {
  "1": "Chào hỏi",
  "2": "Số đếm",
  "3": "Màu sắc",
  "4": "Gia đình",
  "5": "Ẩm thực",
  "6": "Động vật",
  "7": "Cơ thể",
};

export default function LessonsPage() {
  const { lessons: LESSONS, vocabulary: VOCABULARY } = useKhmerContent();
  const { completedLessons } = useStore();
  const [selectedLevel, setSelectedLevel] = useState<number | "all">("all");

  const levels = Array.from(new Set(LESSONS.map((l) => l.level))).sort((a, b) => a - b);
  const filteredLessons =
    selectedLevel === "all" ? LESSONS : LESSONS.filter((l) => l.level === selectedLevel);

  const completedCount = completedLessons.length;
  const pct = Math.round((completedCount / LESSONS.length) * 100);

  return (
    <AppShell pageTitle="Lộ trình bài học">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="card p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-green">
                <Layers size={12} /> GIÁO TRÌNH KHMER
              </span>
              <span className="badge badge-gold">
                {VOCABULARY.length} từ vựng chuẩn
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Lộ trình <span className="marker-highlight">Bài học</span>
            </h1>
            <p className="text-xs sm:text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              Mỗi bài gồm danh sách từ vựng có phát âm, Flashcard 3D lật thẻ và Quiz phản xạ 4 đáp án.
            </p>
          </div>

          <div
            className="w-full md:w-72 p-4 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex-shrink-0"
            style={{ background: "var(--bg-secondary)" }}
          >
            <div className="flex items-center justify-between text-xs font-extrabold mb-2">
              <span>Tiến độ hoàn thành</span>
              <span>
                {completedCount}/{LESSONS.length} bài
              </span>
            </div>
            <div className="xp-bar mb-2">
              <div className="xp-fill" style={{ width: `${Math.max(pct, 5)}%` }} />
            </div>
            <p className="text-[11px] font-bold flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
              <Sparkles size={12} style={{ color: "var(--gold-dark)" }} />
              {completedCount === LESSONS.length
                ? "Xuất sắc! Bạn đã hoàn thành toàn bộ!"
                : `Còn ${LESSONS.length - completedCount} bài nữa để hoàn thành lộ trình`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setSelectedLevel("all")}
            className={cn(
              "px-4 py-2 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all flex-shrink-0",
              selectedLevel === "all"
                ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E] shadow-none"
                : "bg-[var(--card)] shadow-[var(--shadow-sm)] hover:bg-[var(--bg-secondary)]"
            )}
          >
            Tất cả ({LESSONS.length})
          </button>
          {levels.map((lv) => {
            const count = LESSONS.filter((l) => l.level === lv).length;
            const active = selectedLevel === lv;
            return (
              <button
                key={lv}
                onClick={() => setSelectedLevel(lv)}
                className={cn(
                  "px-4 py-2 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all flex-shrink-0",
                  active
                    ? "bg-[var(--main-hi)] text-[#0F1F38] shadow-none"
                    : "bg-[var(--card)] shadow-[var(--shadow-sm)] hover:bg-[var(--bg-secondary)]"
                )}
              >
                Cấp độ {lv} ({count})
              </button>
            );
          })}
        </div>

        <div className="space-y-3.5">
          {filteredLessons.map((lesson, i) => {
            const isCompleted = completedLessons.includes(lesson.id);
            const category = CATEGORIES.find((c) => c.id === lesson.categoryId);
            const vocabCount = VOCABULARY.filter((v) => v.lessonId === lesson.id).length;
            const viTitle = VIET_TITLES[lesson.id] || lesson.title;
            const catVi = VIET_CATEGORIES[lesson.categoryId] || category?.name || "Chủ đề";

            return (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Link
                  to={`/lessons/${lesson.id}`}
                  className="card-interactive p-4 sm:p-5 flex items-center gap-3.5 sm:gap-5 group"
                >
                  <div
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex flex-col items-center justify-center flex-shrink-0 font-black"
                    style={{
                      background: isCompleted ? "var(--jade-soft)" : "var(--jade)",
                      color: isCompleted ? "var(--jade-dark)" : "#FFFFFF",
                    }}
                  >
                    {isCompleted ? (
                      <CheckCircle2 size={24} />
                    ) : (
                      <>
                        <span className="text-[10px] uppercase leading-none opacity-80">Bài</span>
                        <span className="text-lg sm:text-xl leading-tight">
                          {String(lesson.order).padStart(2, "0")}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <h3 className="font-black text-base sm:text-lg truncate group-hover:underline">
                        {viTitle}
                      </h3>
                      <span className="badge text-[10px]" style={{ background: "var(--bg-secondary)" }}>
                        {category?.icon} {catVi}
                      </span>
                    </div>

                    <p className="khmer-text text-sm sm:text-base font-bold" style={{ color: "var(--jade)" }}>
                      {lesson.titleKh}
                    </p>
                    <p className="text-xs font-medium mt-0.5 line-clamp-1" style={{ color: "var(--text-muted)" }}>
                      {lesson.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 mt-2.5 text-xs font-bold">
                      <span className="inline-flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                        <BookOpen size={13} /> {vocabCount} từ
                      </span>
                      <span className="inline-flex items-center gap-1" style={{ color: "var(--gold-dark)" }}>
                        <Zap size={13} /> +{lesson.xpReward} XP
                      </span>
                      <span className="badge badge-gold text-[10px]">Lv.{lesson.level}</span>
                      {isCompleted && (
                        <span className="badge badge-green text-[10px]">Đã hoàn thành</span>
                      )}
                    </div>
                  </div>

                  <div className="w-10 h-10 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg-secondary)] group-hover:bg-[var(--main-hi)] group-hover:text-[#0F1F38] flex items-center justify-center flex-shrink-0 transition-colors">
                    <ChevronRight size={20} />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
