import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/Navigation";
import { SupportModal } from "@/components/SupportModal";
import { useStore } from "@/store/useStore";
import { ACHIEVEMENTS } from "@/lib/data";
import { getLevelFromXP, getProgressPercent, formatXP } from "@/lib/utils";
import { THANK_YOU_MESSAGE } from "@/lib/sepay";
import {
  LogOut,
  LogIn,
  Star,
  Flame,
  Zap,
  Trophy,
  BookOpen,
  Heart,
  Crown,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, hearts, completedLessons, logout } = useStore();
  const [supportOpen, setSupportOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const { auth, signOut } = await import("@/lib/firebase");
      if (auth) await signOut(auth).catch(() => {});
    } catch {
      // ignore if firebase not configured locally
    }
    logout();
    toast.success("Đã đăng xuất!");
    navigate("/");
  };

  if (!user) {
    return (
      <AppShell pageTitle="Hồ sơ">
        <div className="max-w-md mx-auto px-4 py-12">
          <div className="card p-6 sm:p-8 text-center space-y-5">
            <img
              src="/kh-learn-logo.png"
              alt="KH Learn"
              className="w-16 h-16 rounded-[var(--radius-base)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] mx-auto object-cover"
            />
            <div>
              <h1 className="text-2xl font-black">Hồ sơ học viên</h1>
              <p className="text-sm font-medium mt-1" style={{ color: "var(--text-muted)" }}>
                Đăng nhập để lưu tiến độ, chuỗi ngày học và đồng bộ XP giữa điện thoại & máy tính.
              </p>
            </div>
            <div className="space-y-2.5">
              <Link to="/login" className="btn-primary w-full">
                <LogIn size={17} /> Đăng nhập ngay
              </Link>
              <Link to="/register" className="btn-secondary w-full">
                Tạo tài khoản miễn phí
              </Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const level = getLevelFromXP(user.xp);
  const progressPct = getProgressPercent(user.xp);
  const xpToNext = Math.max(level * 100 - user.xp, 0);

  const earnedAchievements = ACHIEVEMENTS.filter((a) => {
    if (a.type === "LESSONS_COMPLETED") return completedLessons.length >= a.requirement;
    if (a.type === "XP") return user.xp >= a.requirement;
    if (a.type === "STREAK") return user.streakDays >= a.requirement;
    return false;
  });

  const stats = [
    { icon: Zap, label: "Tổng XP", value: formatXP(user.xp), bg: "var(--warning-soft)" },
    { icon: Star, label: "Cấp độ", value: `Lv.${level}`, bg: "var(--sky-soft)" },
    { icon: Flame, label: "Streak", value: `${user.streakDays} ngày`, bg: "var(--warning-soft)" },
    { icon: BookOpen, label: "Bài xong", value: `${completedLessons.length}`, bg: "var(--jade-soft)" },
    { icon: Heart, label: "Tim còn lại", value: `${hearts}/5`, bg: "var(--lotus-soft)" },
    { icon: Trophy, label: "Huy hiệu", value: `${earnedAchievements.length}/${ACHIEVEMENTS.length}`, bg: "var(--jade-soft)" },
  ];

  return (
    <AppShell pageTitle="Hồ sơ">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="card p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div
              className="w-20 h-20 rounded-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex items-center justify-center text-3xl font-black relative flex-shrink-0"
              style={{ background: "var(--jade)", color: "#FFFFFF" }}
            >
              {user.name.charAt(0).toUpperCase()}
              <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-[4px] border-2 border-[var(--border)] bg-[var(--main-hi)] text-[#0F1F38] text-xs font-black">
                Lv.{level}
              </span>
            </div>

            <div className="flex-1 text-center sm:text-left min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h1 className="text-2xl font-black truncate">{user.name}</h1>
                    {user.isElite && (
                      <span className="badge badge-gold text-xs">
                        <Crown size={13} /> Thành viên Ưu tú
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                    {user.email}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-danger text-xs py-2 px-3.5 min-h-[38px] self-center sm:self-auto"
                >
                  <LogOut size={14} /> Đăng xuất
                </button>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs font-extrabold mb-1.5">
                  <span>Cấp {level}</span>
                  <span style={{ color: "var(--text-muted)" }}>
                    Còn {xpToNext} XP lên Lv.{level + 1}
                  </span>
                </div>
                <div className="xp-bar">
                  <div className="xp-fill" style={{ width: `${progressPct}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== THÀNH VIÊN ƯU TÚ (SEPAY AUTO-PAYMENT) ===== */}
        <div
          className="card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{
            background: user.isElite ? "var(--warning-soft)" : "var(--jade-soft)",
          }}
        >
          <div className="flex items-start gap-3.5">
            <div
              className="w-12 h-12 rounded-[var(--radius-base)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex items-center justify-center flex-shrink-0"
              style={{
                background: user.isElite ? "var(--main-hi)" : "var(--card)",
                color: "#0F1F38",
              }}
            >
              <Crown size={24} />
            </div>
            <div>
              {user.isElite ? (
                <>
                  <span className="badge badge-gold text-[10px] mb-1">
                    <Sparkles size={11} /> THÀNH VIÊN ƯU TÚ
                  </span>
                  <h2 className="font-black text-base sm:text-lg leading-snug">
                    {THANK_YOU_MESSAGE}
                  </h2>
                  <p className="text-xs font-medium mt-0.5" style={{ color: "var(--text-muted)" }}>
                    Tài khoản của bạn đã được vinh danh trong mục Thành viên Ưu tú của KH Learn
                    {user.totalDonated ? ` • Đã ủng hộ ${user.totalDonated.toLocaleString("vi-VN")}đ` : ""}.
                  </p>
                </>
              ) : (
                <>
                  <span className="badge badge-green text-[10px] mb-1">
                    ỦNG HỘ TỰ ĐỘNG QUA SEPAY
                  </span>
                  <h2 className="font-black text-base sm:text-lg leading-snug">
                    Trở thành Thành viên Ưu tú
                  </h2>
                  <p className="text-xs font-medium mt-0.5" style={{ color: "var(--text-muted)" }}>
                    Ủng hộ tùy tâm duy trì KH Learn miễn phí — hệ thống tự động xác nhận sau 2–5 giây và gắn huy hiệu 👑 Thành viên Ưu tú.
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            onClick={() => setSupportOpen(true)}
            className="btn-gold w-full sm:w-auto flex-shrink-0 text-xs sm:text-sm"
          >
            <Crown size={16} />
            {user.isElite ? "Ủng hộ thêm" : "Ủng hộ ngay (VietQR)"}
          </button>
        </div>

        <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="card p-4 flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-center flex-shrink-0"
                  style={{ background: s.bg }}
                >
                  <Icon size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-black leading-tight truncate">{s.value}</p>
                  <p className="text-[11px] font-bold" style={{ color: "var(--text-muted)" }}>
                    {s.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-base sm:text-lg flex items-center gap-2">
              <Flame size={18} style={{ color: "var(--gold-dark)" }} /> Nhật ký 30 ngày
            </h2>
            <span className="badge badge-gold">{user.streakDays} ngày liên tiếp</span>
          </div>
          <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
            {Array.from({ length: 30 }).map((_, i) => {
              const active = i < user.streakDays;
              return (
                <div
                  key={i}
                  className="aspect-square rounded-[4px] border-2 border-[var(--border)]"
                  style={{
                    background: active ? "var(--jade-bright)" : "var(--bg-secondary)",
                    opacity: active ? 1 : 0.45,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-black text-lg">Huy hiệu thành tích</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACHIEVEMENTS.map((a) => {
              const earned = earnedAchievements.some((e) => e.id === a.id);
              return (
                <div
                  key={a.id}
                  className="card p-4 flex items-center gap-3.5"
                  style={{
                    opacity: earned ? 1 : 0.6,
                    background: earned ? "var(--jade-soft)" : "var(--card)",
                  }}
                >
                  <div className="w-12 h-12 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] flex items-center justify-center text-2xl flex-shrink-0">
                    {a.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-sm truncate">{a.nameVi}</p>
                    <p className="text-xs font-medium line-clamp-2" style={{ color: "var(--text-muted)" }}>
                      {a.description}
                    </p>
                  </div>
                  <span className={`badge flex-shrink-0 ${earned ? "badge-green" : "badge-orange"}`}>
                    {earned ? "✓ Đạt" : `+${a.xpReward}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
