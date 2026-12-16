"use client";
import { AppShell } from "@/components/Navigation";
import { SupportModal } from "@/components/SupportModal";
import { motion } from "framer-motion";
import { Trophy, Medal, Flame, Loader2, Crown } from "lucide-react";
import { formatXP } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { useState, useEffect } from "react";
import { getLeaderboard } from "@/lib/user";

const DEMO_LEADERBOARD = [
  { id: "lb-1", name: "Minh Anh", xp: 1480, streakDays: 21 },
  { id: "lb-2", name: "Quốc Bảo", xp: 1120, streakDays: 14 },
  { id: "lb-3", name: "Thảo Vy", xp: 890, streakDays: 11 },
  { id: "lb-4", name: "Hải Đăng", xp: 640, streakDays: 8 },
  { id: "lb-5", name: "Lan Phương", xp: 420, streakDays: 5 },
];

export default function LeaderboardPage() {
  const { user: currentUser } = useStore();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [supportOpen, setSupportOpen] = useState(false);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const data = await getLeaderboard(20);
        setLeaderboard(data && data.length > 0 ? data : DEMO_LEADERBOARD);
      } catch {
        setLeaderboard(DEMO_LEADERBOARD);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, []);

  const mergedList = (() => {
    if (!currentUser) return leaderboard;
    const exists = leaderboard.some((u) => u.id === currentUser.id);
    const list = exists
      ? leaderboard.map((u) => (u.id === currentUser.id ? { ...u, ...currentUser } : u))
      : [...leaderboard, currentUser];
    return [...list].sort((a, b) => (b.xp || 0) - (a.xp || 0));
  })();

  const eliteMembers = mergedList.filter((u) => u.isElite);

  return (
    <AppShell pageTitle="Bảng xếp hạng">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="card p-5 sm:p-7 text-center">
          <div
            className="w-16 h-16 rounded-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex items-center justify-center mx-auto mb-3"
            style={{ background: "var(--main-hi)", color: "#0F1F38" }}
          >
            <Trophy size={32} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Bảng <span className="marker-highlight">Xếp Hạng</span>
          </h1>
          <p className="text-xs sm:text-sm font-medium mt-1.5" style={{ color: "var(--text-muted)" }}>
            Tích lũy XP qua mỗi bài học & quiz để vươn lên top đầu cộng đồng KH Learn
          </p>
        </div>

        {/* ===== THÀNH VIÊN ƯU TÚ HONOR WALL ===== */}
        <div className="card p-5" style={{ background: "var(--warning-soft)" }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <span
                className="w-10 h-10 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-center flex-shrink-0"
                style={{ background: "var(--main-hi)", color: "#0F1F38" }}
              >
                <Crown size={20} />
              </span>
              <div>
                <h2 className="font-black text-base sm:text-lg leading-tight">
                  Thành viên Ưu tú
                </h2>
                <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                  Vinh danh những học viên đồng hành & ủng hộ duy trì KH Learn miễn phí
                </p>
              </div>
            </div>
            <button
              onClick={() => setSupportOpen(true)}
              className="btn-gold text-xs sm:text-sm py-2 px-3.5 min-h-[38px] flex-shrink-0"
            >
              <Crown size={15} /> Tham gia Ưu tú
            </button>
          </div>

          {eliteMembers.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {eliteMembers.map((m) => (
                <div
                  key={m.id}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] text-xs font-black"
                >
                  <Crown size={14} style={{ color: "var(--gold-dark)" }} />
                  <span>{m.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
              Hãy là người đầu tiên góp mặt trên Bảng vàng Thành viên Ưu tú!
            </p>
          )}
        </div>

        <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="animate-spin" size={32} style={{ color: "var(--jade)" }} />
            <p className="text-sm font-bold" style={{ color: "var(--text-muted)" }}>
              Đang tải bảng xếp hạng...
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {mergedList.map((u, index) => {
              const isCurrentUser = currentUser && u.id === currentUser.id;
              const isTop3 = index < 3;
              const topBg =
                index === 0
                  ? "var(--warning-soft)"
                  : isCurrentUser
                  ? "var(--jade-soft)"
                  : "var(--card)";
              const medalColor = ["#D6A11E", "#64748B", "#B45309"][index];

              return (
                <motion.div
                  key={u.id || index}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.04 }}
                  className="card p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4"
                  style={{ background: topBg }}
                >
                  <div className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] flex items-center justify-center flex-shrink-0 font-black text-sm">
                    {isTop3 ? <Medal size={20} style={{ color: medalColor }} /> : `#${index + 1}`}
                  </div>

                  <div
                    className="w-11 h-11 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-center font-black text-base flex-shrink-0 overflow-hidden"
                    style={{ background: "var(--bg-secondary)" }}
                  >
                    {u.avatar ? (
                      <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{(u.name || "U").charAt(0).toUpperCase()}</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-black text-sm sm:text-base truncate">{u.name}</h3>
                      {u.isElite && (
                        <span className="badge badge-gold text-[10px]">
                          <Crown size={11} /> Ưu tú
                        </span>
                      )}
                      {isCurrentUser && <span className="badge badge-green text-[10px]">Bạn</span>}
                    </div>
                    <p className="text-xs font-bold flex items-center gap-1 mt-0.5" style={{ color: "var(--text-muted)" }}>
                      <Flame size={13} style={{ color: "var(--gold-dark)" }} />
                      {u.streakDays || 0} ngày liên tiếp
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="text-lg sm:text-xl font-black" style={{ color: "var(--jade)" }}>
                      {formatXP(u.xp || 0)}
                    </div>
                    <div className="text-[10px] font-black uppercase" style={{ color: "var(--text-muted)" }}>
                      XP
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
