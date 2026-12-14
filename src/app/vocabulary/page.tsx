"use client";
import { useState } from "react";
import { AppShell } from "@/components/Navigation";
import { useKhmerContent } from "@/lib/content";
import { playTTS, cn } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { Search, Volume2, Loader2, Eye, EyeOff, X } from "lucide-react";

const VIET_LESSON_LABELS: Record<string, string> = {
  l1: "Chào hỏi",
  l2: "Số đếm",
  l3: "Màu sắc",
  l4: "Gia đình",
  l5: "Ẩm thực",
  l6: "Động vật",
  l7: "Cơ thể",
};

export default function VocabularyPage() {
  const { lessons: LESSONS, vocabulary: VOCABULARY } = useKhmerContent();
  const { showPhonetic, togglePhonetic } = useStore();
  const [search, setSearch] = useState("");
  const [lessonFilter, setLessonFilter] = useState<string>("all");
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const filteredVocab = VOCABULARY.filter((v) => {
    const matchesLesson = lessonFilter === "all" || v.lessonId === lessonFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      v.khmerWord.toLowerCase().includes(q) ||
      v.meaningVi.toLowerCase().includes(q) ||
      v.phoneticVi.toLowerCase().includes(q);
    return matchesLesson && matchesQuery;
  });

  const handleSpeak = async (v: (typeof VOCABULARY)[0]) => {
    setSpeakingId(v.id);
    await playTTS(v.khmerWord);
    setSpeakingId(null);
  };

  return (
    <AppShell pageTitle="Từ điển Khmer">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="badge badge-blue mb-2">TRA CỨU NHANH • {VOCABULARY.length} TỪ</span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Từ điển <span className="marker-highlight">Khmer – Việt</span>
              </h1>
              <p className="text-xs sm:text-sm font-medium mt-1" style={{ color: "var(--text-muted)" }}>
                Gõ tiếng Khmer, phiên âm hoặc nghĩa tiếng Việt — chạm vào thẻ để nghe phát âm ngay
              </p>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-72">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2"
                  size={18}
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="search"
                  placeholder="Tìm từ Khmer, phiên âm, nghĩa..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-9 py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] font-semibold text-sm outline-none focus:bg-[var(--card)]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Xóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={togglePhonetic}
                className={cn(
                  "h-11 px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-xs inline-flex items-center gap-1.5 flex-shrink-0",
                  showPhonetic ? "bg-[var(--main-hi)] text-[#0F1F38]" : "bg-[var(--card)]"
                )}
              >
                {showPhonetic ? <Eye size={15} /> : <EyeOff size={15} />}
                <span className="hidden sm:inline">Phiên âm</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
            <button
              onClick={() => setLessonFilter("all")}
              className={cn(
                "px-3.5 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs font-extrabold whitespace-nowrap flex-shrink-0",
                lessonFilter === "all"
                  ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E]"
                  : "bg-[var(--bg-secondary)]"
              )}
            >
              Tất cả ({VOCABULARY.length})
            </button>
            {LESSONS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLessonFilter(l.id)}
                className={cn(
                  "px-3.5 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs font-extrabold whitespace-nowrap flex-shrink-0",
                  lessonFilter === l.id
                    ? "bg-[var(--main-hi)] text-[#0F1F38]"
                    : "bg-[var(--bg-secondary)]"
                )}
              >
                {VIET_LESSON_LABELS[l.id] || l.title}
              </button>
            ))}
          </div>
        </div>

        {filteredVocab.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredVocab.map((v) => (
              <div
                key={v.id}
                onClick={() => handleSpeak(v)}
                className="card-interactive p-4 cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="badge text-[10px] mb-1.5" style={{ background: "var(--bg-secondary)" }}>
                      {VIET_LESSON_LABELS[v.lessonId] || v.lessonId}
                    </span>
                    <h3 className="khmer-text text-2xl font-bold break-words leading-snug">
                      {v.khmerWord}
                    </h3>
                    {showPhonetic && (
                      <p className="text-xs font-extrabold mt-0.5" style={{ color: "var(--text-muted)" }}>
                        / {v.phoneticVi} /
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={`Nghe phát âm ${v.khmerWord}`}
                    className={cn(
                      "w-11 h-11 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-center flex-shrink-0 shadow-[var(--shadow-sm)]",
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

                <div className="pt-2.5 border-t-2 border-dashed border-[var(--border-soft)]">
                  <div className="flex items-center gap-2">
                    <span className="badge badge-green text-[10px] px-1.5 py-0.5">VN</span>
                    <p className="text-sm font-extrabold">{v.meaningVi}</p>
                  </div>
                  {v.exampleKh && (
                    <p className="khmer-text text-xs mt-1.5 opacity-80 truncate">
                      {v.exampleKh}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center space-y-2">
            <Search size={36} className="mx-auto opacity-40" />
            <h3 className="text-lg font-black">Không tìm thấy từ phù hợp</h3>
            <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              Thử nhập từ khóa ngắn hơn hoặc chuyển về bộ lọc "Tất cả".
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
