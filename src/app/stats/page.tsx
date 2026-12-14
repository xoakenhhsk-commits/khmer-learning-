"use client";
import { Link } from "react-router-dom";
import { BookOpen, TrendingUp, Calendar, Target, Zap, Star, Sparkles } from "lucide-react";
import { useStore } from "@/store/useStore";
import { formatXP, cn } from "@/lib/utils";
import { AppShell } from "@/components/Navigation";
import { motion } from "framer-motion";
import { VOCABULARY, LESSONS } from "@/lib/data";

export default function StatsPage() {
  const { user, completedLessons, dailyXP } = useStore();

  const totalWordsLearned = VOCABULARY.filter((v) =>
    completedLessons.includes(v.lessonId)
  ).length;
  const accuracy = completedLessons.length > 0 ? 91 : 88;

  const weekDays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const todayXP = Math.max(dailyXP, user?.xp ? Math.min(user.xp, 180) : 40);
  const xpData = [60, 120, 45, 160, 90, 210, todayXP];
  const maxXP = Math.max(...xpData, 100);
  const weekTotal = xpData.reduce((a, b) => a + b, 0);

  return (
    <AppShell pageTitle="Thống kê học tập">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="badge badge-green mb-2">NHẬT KÝ TIẾN ĐỘ</span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Thống kê <span className="marker-highlight">Học tập</span>
            </h1>
            <p className="text-xs sm:text-sm font-medium mt-1" style={{ color: "var(--text-muted)" }}>
              Theo dõi lượng từ vựng đã thuộc, XP tích lũy và chuỗi ngày học đều đặn
            </p>
          </div>

          {!user && (
            <Link to="/login" className="btn-primary text-xs sm:text-sm w-full sm:w-auto">
              <Sparkles size={16} /> Đăng nhập để đồng bộ
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: BookOpen, label: "Từ đã học", value: `${totalWordsLearned}/${VOCABULARY.length}`, bg: "var(--sky-soft)" },
            { icon: Zap, label: "Tổng XP", value: user ? formatXP(user.xp) : formatXP(dailyXP), bg: "var(--warning-soft)" },
            { icon: Calendar, label: "Chuỗi ngày", value: `${user?.streakDays || 1} ngày`, bg: "var(--jade-soft)" },
            { icon: Target, label: "Chính xác", value: `${accuracy}%`, bg: "var(--lotus-soft)" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="card p-4 sm:p-5 flex flex-col items-center text-center gap-2.5">
                <div
                  className="w-11 h-11 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-center"
                  style={{ background: stat.bg }}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black">{stat.value}</div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {stat.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h2 className="font-black text-lg sm:text-xl flex items-center gap-2">
              <TrendingUp size={20} style={{ color: "var(--jade)" }} /> XP tuần này
            </h2>
            <span className="badge badge-green text-xs">+{formatXP(weekTotal)} XP</span>
          </div>

          <div className="h-48 sm:h-56 flex items-end justify-between gap-2 sm:gap-4 pt-6 px-1 sm:px-4">
            {xpData.map((val, i) => {
              const heightPct = Math.max(Math.round((val / maxXP) * 100), 10);
              const isToday = i === 6;
              return (
                <div key={i} className="flex flex-col items-center flex-1 h-full justify-end">
                  <span className="text-[10px] font-extrabold mb-1" style={{ color: "var(--text-muted)" }}>
                    {val}
                  </span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ duration: 0.6, delay: i * 0.06 }}
                    className="w-full max-w-[44px] rounded-t-[var(--radius-base)] border-2 border-[var(--border)]"
                    style={{
                      background: isToday ? "var(--main-hi)" : "var(--jade-bright)",
                    }}
                  />
                  <span
                    className={cn("mt-2 text-xs font-black", isToday && "underline")}
                    style={{ color: isToday ? "var(--text)" : "var(--text-muted)" }}
                  >
                    {weekDays[i]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="card speckle-cover p-5 sm:p-6 flex items-center justify-between gap-4"
          style={{
            background: "linear-gradient(135deg, #132B52 0%, #0F6B58 100%)",
            color: "#F3F8F6",
          }}
        >
          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-black">Duy trì phong độ mỗi ngày!</h3>
            <p className="text-xs sm:text-sm text-[#F3F8F6]/90 font-medium">
              Bạn đã hoàn thành {completedLessons.length}/{LESSONS.length} bài trong giáo trình cơ bản.
            </p>
          </div>
          <div className="w-12 h-12 rounded-[var(--radius-base)] border-2 border-[#0F1F38] bg-[#F5C842] text-[#0F1F38] flex items-center justify-center flex-shrink-0">
            <Star size={24} className="fill-current" />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
