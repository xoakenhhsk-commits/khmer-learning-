import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/Navigation";
import { useStore } from "@/store/useStore";
import { useKhmerContent } from "@/lib/content";
import { playTTS, formatXP } from "@/lib/utils";
import {
  BookOpen,
  Type,
  Library,
  BookMarked,
  Trophy,
  Volume2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Zap,
  Flame,
  Play,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

const DAILY_PHRASES = [
  { kh: "សួស្ដី", ph: "suo-sdei", vi: "Xin chào!" },
  { kh: "អរគុណច្រើន", ph: "orkun chraeun", vi: "Cảm ơn rất nhiều!" },
  { kh: "តើអ្នកសុខសប្បាយទេ?", ph: "tae neak sok sabay te?", vi: "Bạn có khỏe không?" },
  { kh: "ជួបគ្នាពេលក្រោយ", ph: "chuob knea pel kraoy", vi: "Hẹn gặp lại sau!" },
];

// KH Learn's OWN jewel-tone textbook covers (matching Lotus & Book logo)
const BOOK_COVERS = [
  { bg: "#0F6B58", titleColor: "#F5C842" }, // Angkor Jade Emerald
  { bg: "#132B52", titleColor: "#5EEAD4" }, // Midnight Navy
  { bg: "#C03263", titleColor: "#FDE08D" }, // Lotus Rose-Berry
  { bg: "#0E5A75", titleColor: "#F5C842" }, // Ocean Teal
  { bg: "#5B377B", titleColor: "#F5C842" }, // Royal Plum
  { bg: "#B45309", titleColor: "#FEF08A" }, // Temple Amber
];

const VIET_TITLES: Record<string, string> = {
  l1: "Chào hỏi cơ bản",
  l2: "Số đếm 1 – 10",
  l3: "Màu sắc cơ bản",
  l4: "Thành viên gia đình",
  l5: "Ẩm thực Khmer",
  l6: "Thế giới động vật",
  l7: "Bộ phận cơ thể",
};

export default function HomePage() {
  const { lessons: LESSONS, vocabulary: VOCABULARY } = useKhmerContent();
  const { user, completedLessons, setUser } = useStore();
  const navigate = useNavigate();
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [speakingSample, setSpeakingSample] = useState(false);

  const phrase = DAILY_PHRASES[phraseIdx];

  const handleSampleSpeak = () => {
    if (speakingSample) return;
    setSpeakingSample(true);
    const safety = setTimeout(() => setSpeakingSample(false), 1600);
    playTTS(phrase.kh).finally(() => {
      clearTimeout(safety);
      setTimeout(() => setSpeakingSample(false), 300);
    });
  };

  const handleQuickDemo = () => {
    setUser({
      id: "demo-1",
      name: "Học Viên Demo",
      email: "demo@khmerlearn.com",
      xp: 250,
      level: 3,
      streakDays: 7,
      hearts: 5,
      role: "USER",
    });
    toast.success("Đã bật chế độ Demo — Chúc bạn học vui!");
  };

  const quickTools = [
    {
      to: "/alphabet",
      icon: Type,
      title: "Bảng chữ cái",
      sub: "33 phụ âm • 25 nguyên âm",
      badge: "Nền tảng",
      bg: "var(--jade-soft)",
    },
    {
      to: "/vocabulary",
      icon: Library,
      title: "Từ điển Khmer",
      sub: `${VOCABULARY.length}+ từ kèm phát âm`,
      badge: "Tra cứu",
      bg: "var(--sky-soft)",
    },
    {
      to: "/stories",
      icon: BookMarked,
      title: "Truyện song ngữ",
      sub: "Chạm từng từ xem nghĩa",
      badge: "Đọc hiểu",
      bg: "var(--warning-soft)",
    },
    {
      to: "/leaderboard",
      icon: Trophy,
      title: "Bảng xếp hạng",
      sub: "Thi đua XP mỗi tuần",
      badge: "Cộng đồng",
      bg: "var(--lotus-soft)",
    },
  ];

  const completedCount = completedLessons.length;
  const progressPct = Math.round((completedCount / LESSONS.length) * 100);

  return (
    <AppShell pageTitle="Trang chủ">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-10">
        {/* ===== HERO GREETING SECTION (100% nhaihsk.com layout in KH Learn Jade/Navy/Gold) ===== */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-8 card p-5 sm:p-7 flex flex-col justify-between relative overflow-hidden"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="badge badge-green">
                  <Sparkles size={12} /> KH LEARN • TIẾNG KHMER
                </span>
                <span className="badge badge-gold">Miễn phí 100%</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-snug mb-3">
                Chào{" "}
                <span className="marker-highlight">
                  {user ? user.name : "bạn"}
                </span>{" "}
                👋
              </h1>

              <p
                className="text-sm sm:text-base font-medium leading-relaxed max-w-xl mb-5"
                style={{ color: "var(--text-muted)" }}
              >
                Học tiếng Khmer bài bản từ bảng chữ cái, flashcard lật thẻ 3D, trắc nghiệm phản xạ đến đọc truyện song ngữ — tối ưu mượt mà trên cả điện thoại và máy tính.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <Link to="/lessons/l1" className="btn-primary text-sm sm:text-base">
                <Play size={17} className="fill-current" />
                {completedCount > 0 ? "Tiếp tục học ngay" : "Bắt đầu Bài 1 ngay"}
              </Link>
              <Link to="/alphabet" className="btn-secondary text-sm sm:text-base">
                <Type size={17} /> Học bảng chữ cái
              </Link>
              {!user && (
                <button onClick={handleQuickDemo} className="btn-gold text-sm sm:text-base">
                  <Sparkles size={17} /> Thử tài khoản Demo
                </button>
              )}
            </div>
          </motion.div>

          {/* Right Daily Phrase & Progress Cards */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="lg:col-span-4 flex flex-col gap-4"
          >
            <div
              onClick={handleSampleSpeak}
              className="card-interactive p-5 cursor-pointer flex-1 flex flex-col justify-between"
              style={{ background: "var(--jade-soft)" }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="badge badge-gold">TỪ KHMER HÔM NAY</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Đổi từ mẫu"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhraseIdx((i) => (i + 1) % DAILY_PHRASES.length);
                    }}
                    className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] flex items-center justify-center flex-shrink-0"
                  >
                    <RefreshCw size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Nghe phát âm"
                    className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--jade)] text-white shadow-[var(--shadow-sm)] flex items-center justify-center flex-shrink-0"
                  >
                    <Volume2 size={16} className={speakingSample ? "animate-pulse" : ""} />
                  </button>
                </div>
              </div>

              <div className="my-2">
                <p className="khmer-text text-3xl font-bold leading-tight">
                  {phrase.kh}
                </p>
                <p className="text-xs font-extrabold uppercase tracking-wider mt-1" style={{ color: "var(--text-muted)" }}>
                  / {phrase.ph} /
                </p>
              </div>

              <div className="pt-2.5 border-t-2 border-dashed border-[var(--border-soft)] flex items-center justify-between">
                <span className="font-black text-base">{phrase.vi}</span>
                <span className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                  Chạm để nghe
                </span>
              </div>
            </div>

            <div className="card p-4">
              <div className="flex items-center justify-between text-xs font-extrabold mb-2">
                <span className="flex items-center gap-1.5">
                  <Flame size={15} style={{ color: "var(--gold-dark)" }} />
                  Tiến độ giáo trình
                </span>
                <span>
                  {completedCount}/{LESSONS.length} bài ({progressPct}%)
                </span>
              </div>
              <div className="xp-bar mb-2">
                <div className="xp-fill" style={{ width: `${Math.max(progressPct, 6)}%` }} />
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold" style={{ color: "var(--text-muted)" }}>
                <span>{user ? `Cấp độ ${user.level}` : "Khách trải nghiệm"}</span>
                <span className="flex items-center gap-1">
                  <Zap size={12} style={{ color: "var(--gold-dark)" }} />
                  {user ? `${formatXP(user.xp)} XP` : "Đăng nhập để lưu"}
                </span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ===== TEXTBOOK SHELF — 100% nhaihsk.com 2-TONE BOOK LAYOUT IN KH LEARN COLORS ===== */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                Giáo trình <span className="marker-highlight">KH Learn</span>
              </h2>
              <p className="text-xs sm:text-sm font-medium mt-1" style={{ color: "var(--text-muted)" }}>
                Chọn một tập bài học để luyện từ vựng, flashcard 3D và làm trắc nghiệm phản xạ
              </p>
            </div>
            <Link
              to="/lessons"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold hover:underline self-start sm:self-auto"
              style={{ color: "var(--jade)" }}
            >
              Xem toàn bộ lộ trình <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {LESSONS.slice(0, 6).map((lesson, idx) => {
              const style = BOOK_COVERS[idx % BOOK_COVERS.length];
              const wordCount = VOCABULARY.filter((v) => v.lessonId === lesson.id).length;
              const isDone = completedLessons.includes(lesson.id);
              const viTitle = VIET_TITLES[lesson.id] || lesson.title;

              return (
                <motion.div
                  key={lesson.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Link
                    to={`/lessons/${lesson.id}`}
                    className="block card-interactive overflow-hidden group"
                  >
                    <div
                      className="speckle-cover p-5 min-h-[144px] flex flex-col justify-between relative"
                      style={{ backgroundColor: style.bg }}
                    >
                      <div className="absolute left-3 top-0 bottom-0 w-[2px] bg-black/20" />

                      <div className="flex items-center justify-between gap-2 pl-2">
                        <span className="px-2 py-0.5 rounded-[4px] bg-black/25 text-[#F3F8F6] text-[11px] font-extrabold uppercase tracking-wider">
                          Bài 0{lesson.order} • Lv.{lesson.level}
                        </span>
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#DCF5EC] text-[#0B5550] border border-[#0F1F38] text-[11px] font-black">
                            <CheckCircle2 size={12} /> Đã học
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-[4px] bg-[#F5C842] text-[#0F1F38] text-[11px] font-black">
                            +{lesson.xpReward} XP
                          </span>
                        )}
                      </div>

                      <div className="pl-2 mt-4">
                        <h3
                          className="text-2xl sm:text-3xl font-black tracking-tight leading-tight"
                          style={{ color: style.titleColor }}
                        >
                          {viTitle}
                        </h3>
                        <p className="khmer-text text-base sm:text-lg font-bold text-[#F3F8F6]/95 mt-0.5">
                          {lesson.titleKh}
                        </p>
                      </div>
                    </div>

                    <div
                      className="px-5 py-3 border-t-2 border-[var(--border)] flex items-center justify-between gap-2"
                      style={{ background: "var(--main-hi)", color: "#0F1F38" }}
                    >
                      <div className="flex items-center gap-2 text-xs font-extrabold">
                        <BookOpen size={15} />
                        <span>{wordCount} từ vựng</span>
                        <span className="opacity-50">•</span>
                        <span>Flashcard & Quiz</span>
                      </div>
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-1 flex-shrink-0"
                      />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ===== PRACTICE BANNER (Midnight Navy-Jade KH Learn signature banner) ===== */}
        <section
          className="card speckle-cover p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          style={{
            background: "linear-gradient(135deg, #132B52 0%, #0F6B58 100%)",
            color: "#F3F8F6",
          }}
        >
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#F5C842] text-[#0F1F38] font-black text-xs border border-[#0F1F38]">
              LUYỆN PHẢN XẠ NHANH
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Chinh phục 33 phụ âm & 25 nguyên âm Khmer
            </h2>
            <p className="text-xs sm:text-sm text-[#F3F8F6]/90 max-w-xl font-medium">
              Phân biệt rõ nhóm giọng thanh (A) và giọng trầm (O), xem ký tự chân (ជើង) và làm bài kiểm tra nghe phát âm chuẩn ngay trên điện thoại.
            </p>
          </div>
          <button
            onClick={() => navigate("/alphabet")}
            className="btn-gold w-full md:w-auto flex-shrink-0 text-sm sm:text-base"
          >
            Vào luyện chữ cái <ArrowRight size={17} />
          </button>
        </section>

        {/* ===== QUICK STUDY TOOLS GRID ===== */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Công cụ học tập
            </h2>
            <p className="text-xs sm:text-sm font-medium mt-0.5" style={{ color: "var(--text-muted)" }}>
              Mở nhanh từng kỹ năng bạn muốn rèn luyện hôm nay
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="card-interactive p-4 sm:p-5 flex flex-col justify-between gap-4 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-11 h-11 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-center flex-shrink-0"
                      style={{ background: tool.bg }}
                    >
                      <Icon size={21} />
                    </div>
                    <span className="badge text-[10px] hidden sm:inline-flex" style={{ background: "var(--bg-secondary)" }}>
                      {tool.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-black text-sm sm:text-base group-hover:underline">
                      {tool.title}
                    </h3>
                    <p className="text-xs font-medium mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {tool.sub}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
