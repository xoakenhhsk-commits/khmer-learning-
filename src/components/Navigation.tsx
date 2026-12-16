import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, ReactNode } from "react";
import { useStore, UIFont, FontScale } from "@/store/useStore";
import { SupportModal } from "@/components/SupportModal";
import { cn, formatXP, playTTS } from "@/lib/utils";
import {
  Home,
  BookOpen,
  Type,
  Library,
  BookMarked,
  Trophy,
  BarChart2,
  User as UserIcon,
  Menu,
  X,
  Settings,
  Zap,
  Flame,
  Sun,
  Moon,
  LogIn,
  LogOut,
  Sparkles,
  Check,
  Crown,
  Gamepad2,
} from "lucide-react";
import toast from "react-hot-toast";

export const navItems = [
  { href: "/", matchPaths: ["/", "/learn"], icon: Home, label: "Trang chủ", shortLabel: "Trang chủ" },
  { href: "/lessons", matchPaths: ["/lessons"], icon: BookOpen, label: "Bài học", shortLabel: "Bài học" },
  { href: "/alphabet", matchPaths: ["/alphabet"], icon: Type, label: "Chữ cái", shortLabel: "Chữ cái" },
  { href: "/vocabulary", matchPaths: ["/vocabulary"], icon: Library, label: "Từ điển", shortLabel: "Từ điển" },
  { href: "/stories", matchPaths: ["/stories"], icon: BookMarked, label: "Truyện", shortLabel: "Truyện" },
  { href: "/game", matchPaths: ["/game"], icon: Gamepad2, label: "Đấu trường", shortLabel: "Game 2D" },
  { href: "/leaderboard", matchPaths: ["/leaderboard"], icon: Trophy, label: "Xếp hạng", shortLabel: "Xếp hạng" },
  { href: "/stats", matchPaths: ["/stats"], icon: BarChart2, label: "Thống kê", shortLabel: "Thống kê" },
  { href: "/profile", matchPaths: ["/profile"], icon: UserIcon, label: "Hồ sơ", shortLabel: "Hồ sơ" },
];

const mobileBottomItems = navItems.slice(0, 5);

function isRouteActive(pathname: string, matchPaths: string[]) {
  return matchPaths.some((p) =>
    p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(p + "/")
  );
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

function SettingsModal({ open, onClose }: SettingsModalProps) {
  const {
    theme,
    setTheme,
    uiFont,
    setUIFont,
    fontScale,
    setFontScale,
    showPhonetic,
    togglePhonetic,
    ttsVoice,
    setTTSVoice,
    ttsRate,
    setTTSRate,
    user,
    logout,
  } = useStore();
  const navigate = useNavigate();

  if (!open) return null;

  const fonts: { id: UIFont; label: string; sample: string }[] = [
    { id: "be-vietnam", label: "Be Vietnam", sample: "Rõ nét" },
    { id: "itim", label: "Itim", sample: "Vẽ tay" },
    { id: "nunito", label: "Nunito", sample: "Tròn trịa" },
  ];

  const scales: FontScale[] = [100, 110, 120];

  const handleLogout = async () => {
    try {
      const { auth, signOut } = await import("@/lib/firebase");
      if (auth) await signOut(auth).catch(() => {});
    } catch {
      // ignore if firebase not configured locally
    }
    logout();
    toast.success("Đã đăng xuất!");
    onClose();
    navigate("/");
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[var(--card)] border-t-2 sm:border-2 border-[var(--border)] rounded-t-xl sm:rounded-[var(--radius-base)] shadow-[var(--shadow-ink)] p-5 sm:p-6 max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b-2 border-[var(--border-soft)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[var(--radius-base)] bg-[var(--main-hi)] border-2 border-[var(--border)] flex items-center justify-center text-[#0F1F38]">
              <Settings size={18} />
            </div>
            <div>
              <h2 className="text-lg font-black leading-tight">Cài đặt hiển thị</h2>
              <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Tùy chỉnh giao diện KH Learn của bạn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng cài đặt"
            className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-center hover:bg-[var(--sidebar-active)] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">
          {/* Theme */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              Chế độ màu
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setTheme("light")}
                className={cn(
                  "flex items-center justify-center gap-2 py-2.5 px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-bold text-sm transition-all",
                  theme === "light"
                    ? "bg-[var(--jade)] text-white shadow-none translate-x-[2px] translate-y-[2px]"
                    : "bg-[var(--bg-secondary)] shadow-[var(--shadow-sm)]"
                )}
              >
                <Sun size={16} /> Ngọc sáng
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={cn(
                  "flex items-center justify-center gap-2 py-2.5 px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-bold text-sm transition-all",
                  theme === "dark"
                    ? "bg-[var(--jade-bright)] text-[#09171E] shadow-none translate-x-[2px] translate-y-[2px]"
                    : "bg-[var(--bg-secondary)] shadow-[var(--shadow-sm)]"
                )}
              >
                <Moon size={16} /> Navy đêm
              </button>
            </div>
          </div>

          {/* Font family */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              Phông chữ giao diện
            </label>
            <div className="grid grid-cols-3 gap-2">
              {fonts.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setUIFont(f.id)}
                  className={cn(
                    "flex flex-col items-center py-2.5 px-2 rounded-[var(--radius-base)] border-2 border-[var(--border)] transition-all",
                    uiFont === f.id
                      ? "bg-[var(--main-hi)] text-[#0F1F38]"
                      : "bg-[var(--bg-secondary)] hover:bg-[var(--sidebar-active)]"
                  )}
                >
                  <span className="font-extrabold text-xs">{f.label}</span>
                  <span className="text-[11px] opacity-75">{f.sample}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Font Scale */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              Cỡ chữ hiển thị
            </label>
            <div className="grid grid-cols-3 gap-2">
              {scales.map((sc) => (
                <button
                  key={sc}
                  onClick={() => setFontScale(sc)}
                  className={cn(
                    "py-2 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-sm transition-all",
                    fontScale === sc
                      ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E]"
                      : "bg-[var(--bg-secondary)]"
                  )}
                >
                  {sc}%
                </button>
              ))}
            </div>
          </div>

          {/* Khmer TTS Voice & Speed */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              Giọng đọc Khmer (Neural miễn phí)
            </label>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <button
                type="button"
                onClick={() => {
                  setTTSVoice("female");
                  playTTS("សួស្ដី", "km", { voice: "female", rate: ttsRate });
                }}
                className={cn(
                  "py-2 px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-xs transition-all",
                  ttsVoice === "female"
                    ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E]"
                    : "bg-[var(--bg-secondary)]"
                )}
              >
                Nữ (Sreymom)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTTSVoice("male");
                  playTTS("សួស្ដី", "km", { voice: "male", rate: ttsRate });
                }}
                className={cn(
                  "py-2 px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-xs transition-all",
                  ttsVoice === "male"
                    ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E]"
                    : "bg-[var(--bg-secondary)]"
                )}
              >
                Nam (Piseth)
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTTSRate("normal")}
                className={cn(
                  "py-1.5 px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-bold text-xs transition-all",
                  ttsRate === "normal"
                    ? "bg-[var(--main-hi)] text-[#0F1F38]"
                    : "bg-[var(--bg-secondary)]"
                )}
              >
                Tốc độ chuẩn
              </button>
              <button
                type="button"
                onClick={() => setTTSRate("slow")}
                className={cn(
                  "py-1.5 px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-bold text-xs transition-all",
                  ttsRate === "slow"
                    ? "bg-[var(--main-hi)] text-[#0F1F38]"
                    : "bg-[var(--bg-secondary)]"
                )}
              >
                Đọc chậm dễ nghe
              </button>
            </div>
          </div>

          {/* Phonetic toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg-secondary)]">
            <div>
              <p className="font-bold text-sm">Hiển thị phiên âm tiếng Việt</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Hiện cách đọc dưới mỗi từ Khmer
              </p>
            </div>
            <button
              onClick={togglePhonetic}
              className={cn(
                "w-12 h-7 rounded-full border-2 border-[var(--border)] relative transition-colors flex-shrink-0",
                showPhonetic ? "bg-[var(--jade)]" : "bg-[var(--card)]"
              )}
              aria-label="Bật tắt phiên âm"
            >
              <span
                className={cn(
                  "absolute top-0.5 w-5 h-5 rounded-full bg-[var(--card)] border-2 border-[var(--border)] transition-transform flex items-center justify-center",
                  showPhonetic ? "translate-x-5" : "translate-x-0.5"
                )}
              >
                {showPhonetic && <Check size={10} />}
              </span>
            </button>
          </div>

          {/* Account actions */}
          <div className="pt-2 border-t-2 border-[var(--border-soft)] flex flex-col gap-2.5">
            {user ? (
              <button onClick={handleLogout} className="btn-danger w-full text-sm">
                <LogOut size={16} /> Đăng xuất ({user.name})
              </button>
            ) : (
              <Link to="/login" onClick={onClose} className="btn-primary w-full text-sm">
                <LogIn size={16} /> Đăng nhập / Đăng ký
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppFooter() {
  return (
    <footer
      className="mt-auto border-t-2 border-[var(--border)]"
      style={{ background: "var(--sidebar)" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <img
                src="/kh-learn-logo.png"
                alt="KH Learn"
                className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] object-cover"
              />
              <div>
                <p className="font-black text-base leading-none">KH Learn</p>
                <p className="text-[11px] font-semibold mt-0.5" style={{ color: "var(--jade)" }}>
                  Học tiếng Khmer miễn phí
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Nền tảng học tiếng Khmer trực quan với giáo trình phân cấp, bảng chữ cái chuẩn âm, flashcard 3D và truyện song ngữ.
            </p>
          </div>

          <div>
            <p className="font-black text-xs uppercase tracking-wider mb-2.5">Lộ trình học</p>
            <ul className="space-y-1.5 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              <li><Link to="/lessons" className="hover:underline hover:text-[var(--text)]">Danh sách bài học</Link></li>
              <li><Link to="/alphabet" className="hover:underline hover:text-[var(--text)]">Bảng chữ cái (33 + 25)</Link></li>
              <li><Link to="/vocabulary" className="hover:underline hover:text-[var(--text)]">Từ điển & Phát âm</Link></li>
              <li><Link to="/stories" className="hover:underline hover:text-[var(--text)]">Truyện đọc song ngữ</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-black text-xs uppercase tracking-wider mb-2.5">Cộng đồng</p>
            <ul className="space-y-1.5 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              <li><Link to="/leaderboard" className="hover:underline hover:text-[var(--text)]">Bảng xếp hạng XP</Link></li>
              <li><Link to="/stats" className="hover:underline hover:text-[var(--text)]">Thống kê học tập</Link></li>
              <li><Link to="/profile" className="hover:underline hover:text-[var(--text)]">Hồ sơ & Thành tích</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-black text-xs uppercase tracking-wider mb-2.5">Tác giả & Sáng lập</p>
            <p className="text-xs leading-relaxed mb-3" style={{ color: "var(--text-muted)" }}>
              Xây dựng bởi <strong className="font-black text-[var(--text)]">Chau Va Dút</strong> (người dân tộc Khmer) với tâm huyết lan tỏa tiếng & chữ viết Khmer miễn phí.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a href="/#tac-gia" className="inline-flex items-center gap-1.5 badge badge-gold hover:underline">
                Về tác giả →
              </a>
              <span className="inline-flex items-center gap-1 badge badge-green">
                <Sparkles size={11} /> Miễn phí
              </span>
            </div>
          </div>
        </div>

        <div
          className="mt-6 pt-4 border-t border-[var(--border-soft)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-semibold"
          style={{ color: "var(--text-muted)" }}
        >
          <span>© 2026 KH Learn — Sáng lập bởi Chau Va Dút</span>
          <span className="khmer-text text-sm">សួស្ដី • Chúc bạn học tốt!</span>
        </div>
      </div>
    </footer>
  );
}

interface AppShellProps {
  children: ReactNode;
  hideBottomNav?: boolean;
  showFooter?: boolean;
  pageTitle?: string;
}

export function AppShell({
  children,
  hideBottomNav = false,
  showFooter = true,
  pageTitle,
}: AppShellProps) {
  const { pathname } = useLocation();
  const { user, theme, toggleTheme } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen || settingsOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen, settingsOpen]);

  const currentNav = navItems.find((n) => isRouteActive(pathname, n.matchPaths));

  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* ===== DESKTOP LEFT ICON RAIL (>= 1024px) — 100% nhaihsk.com layout in KH Learn Jade/Navy ===== */}
      <aside
        className="hidden lg:flex fixed left-0 top-0 bottom-0 z-50 flex-col items-center py-3 px-2 border-r-2 border-[var(--border)] select-none"
        style={{ width: "var(--sidebar-rail-width)", background: "var(--sidebar)" }}
      >
        <Link
          to="/"
          className="mb-3 group flex flex-col items-center gap-1"
          title="KH Learn – Trang chủ"
        >
          <img
            src="/kh-learn-logo.png"
            alt="KH Learn"
            className="w-11 h-11 rounded-[var(--radius-base)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] object-cover transition-transform group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:shadow-none"
          />
          <span className="text-[10px] font-black tracking-tight">KH Learn</span>
        </Link>

        <nav className="flex-1 w-full flex flex-col items-center gap-1 overflow-y-auto no-scrollbar py-1">
          {navItems.map(({ href, matchPaths, icon: Icon, shortLabel }) => {
            const active = isRouteActive(pathname, matchPaths);
            return (
              <Link
                key={href}
                to={href}
                className={cn(
                  "w-full flex flex-col items-center justify-center gap-1 py-2 px-0.5 rounded-[var(--radius-base)] transition-all text-center",
                  active
                    ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] font-extrabold"
                    : "border-2 border-transparent hover:bg-[var(--bg)] hover:border-[var(--border-soft)] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
                )}
              >
                <Icon size={19} strokeWidth={active ? 2.4 : 2} />
                <span className="text-[10px] leading-tight whitespace-nowrap">
                  {shortLabel}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-2 mt-1 border-t-2 border-[var(--border-soft)] w-full flex flex-col items-center gap-1">
          <button
            onClick={() => setSettingsOpen(true)}
            className="w-full flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[var(--radius-base)] border-2 border-transparent hover:bg-[var(--bg)] hover:border-[var(--border)] transition-all font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <Settings size={19} />
            <span className="text-[10px] leading-tight">Cài đặt</span>
          </button>
        </div>
      </aside>

      {/* ===== MOBILE SLIDE-OUT DRAWER (< 1024px) — 100% nhaihsk.com tile grid style ===== */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}
      <aside
        className={cn(
          "fixed left-0 top-0 bottom-0 z-[100] w-[280px] max-w-[84vw] flex flex-col border-r-2 border-[var(--border)] transition-transform duration-200 ease-out lg:hidden",
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{
          background: "var(--bg)",
          paddingTop: "env(safe-area-inset-top, 0px)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <div
          className="flex items-center justify-between px-4 h-14 border-b-2 border-[var(--border)]"
          style={{ background: "var(--sidebar)" }}
        >
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setDrawerOpen(false)}>
            <img
              src="/kh-learn-logo.png"
              alt="KH Learn"
              className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] object-cover"
            />
            <div className="leading-tight">
              <p className="font-black text-base">KH Learn</p>
              <p className="text-[10px] font-bold" style={{ color: "var(--jade)" }}>
                Học tiếng Khmer
              </p>
            </div>
          </Link>
          <button
            onClick={() => setDrawerOpen(false)}
            aria-label="Đóng menu"
            className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider mb-2.5 px-1" style={{ color: "var(--text-muted)" }}>
            Chuyên mục học tập
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {navItems.map(({ href, matchPaths, icon: Icon, label }) => {
              const active = isRouteActive(pathname, matchPaths);
              return (
                <Link
                  key={href}
                  to={href}
                  onClick={() => setDrawerOpen(false)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-[var(--radius-base)] border-2 border-[var(--border)] transition-all min-h-[78px]",
                    active
                      ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E] shadow-none translate-x-[2px] translate-y-[2px]"
                      : "bg-[var(--card)] shadow-[var(--shadow-sm)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                  )}
                >
                  <Icon size={22} strokeWidth={active ? 2.4 : 2} />
                  <span className="text-xs font-extrabold text-center leading-tight">{label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div
          className="p-3.5 border-t-2 border-[var(--border)] space-y-2"
          style={{ background: "var(--sidebar)" }}
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={toggleTheme}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] text-xs font-extrabold"
            >
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
              {theme === "light" ? "Chế độ tối" : "Chế độ sáng"}
            </button>
            <button
              onClick={() => {
                setDrawerOpen(false);
                setSettingsOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] text-xs font-extrabold"
            >
              <Settings size={15} /> Cài đặt
            </button>
          </div>
          {!user && (
            <Link
              to="/login"
              onClick={() => setDrawerOpen(false)}
              className="btn-primary w-full text-xs py-2.5 min-h-[40px]"
            >
              <LogIn size={15} /> Đăng nhập / Dùng thử
            </Link>
          )}
        </div>
      </aside>

      {/* ===== MAIN COLUMN ===== */}
      <div className={cn("app-shell-main", hideBottomNav && "!pb-0")}>
        {/* Sticky Top Utility Bar (100% nhaihsk.com structure in KH Learn colors) */}
        <header
          className="sticky top-0 z-40 border-b-2 border-[var(--border)]"
          style={{
            background: "var(--bg)",
            paddingTop: "env(safe-area-inset-top, 0px)",
          }}
        >
          <div className="h-14 px-3 sm:px-6 lg:px-8 max-w-6xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => setDrawerOpen(true)}
                aria-label="Mở menu"
                className="lg:hidden w-10 h-10 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] flex items-center justify-center flex-shrink-0 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <Menu size={20} />
              </button>

              <Link to="/" className="lg:hidden flex items-center gap-1.5 flex-shrink-0">
                <img
                  src="/kh-learn-logo.png"
                  alt="KH Learn"
                  className="w-8 h-8 rounded-[var(--radius-base)] border-2 border-[var(--border)] object-cover flex-shrink-0"
                />
                <span className="font-black text-sm sm:text-base tracking-tight whitespace-nowrap">KH Learn</span>
              </Link>

              <div className="hidden lg:flex items-center gap-2.5">
                <span className="badge badge-green font-extrabold">
                  {pageTitle || currentNav?.label || "KH Learn"}
                </span>
                <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                  Học tiếng Khmer bài bản • Miễn phí
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
              {user && (
                <span
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--warning-soft)] text-xs font-black"
                  style={{ color: "var(--orange)" }}
                >
                  <Flame size={14} className="fill-current" /> {user.streakDays}
                </span>
              )}

              <Link
                to={user ? "/stats" : "/login"}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] text-xs font-black"
              >
                <Zap size={14} style={{ color: "var(--gold-dark)" }} className="fill-current" />
                <span>{user ? formatXP(user.xp) : "0"}</span>
              </Link>

              <button
                onClick={() => setSupportOpen(true)}
                aria-label="Ủng hộ / Thành viên Ưu tú"
                className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] font-extrabold text-xs hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all flex-shrink-0"
                style={{ background: "var(--main-hi)", color: "#0F1F38" }}
              >
                <Crown size={15} />
                <span className="hidden sm:inline">Ủng hộ</span>
              </button>

              <button
                onClick={toggleTheme}
                aria-label="Đổi chế độ sáng/tối"
                className="hidden sm:flex w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] items-center justify-center hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
              >
                {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
              </button>

              {user ? (
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 h-9 sm:h-10 px-2.5 sm:px-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--jade-soft)] text-[var(--text)] shadow-[var(--shadow-sm)] font-extrabold text-xs hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
                >
                  <span className="w-6 h-6 rounded-[4px] bg-[var(--jade)] text-white flex items-center justify-center font-black text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
                  {user.isElite && (
                    <Crown size={14} className="flex-shrink-0" style={{ color: "var(--gold-dark)" }} />
                  )}
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-3 sm:px-4 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E] shadow-[var(--shadow-sm)] font-extrabold text-xs sm:text-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                >
                  <LogIn size={15} />
                  <span>Đăng nhập</span>
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full">{children}</main>

        {showFooter && <AppFooter />}
      </div>

      {/* ===== MOBILE BOTTOM 5-TAB BAR (< 1024px) ===== */}
      {!hideBottomNav && (
        <nav className="mobile-bottom-nav lg:hidden" aria-label="Điều hướng nhanh">
          <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
            {mobileBottomItems.map(({ href, matchPaths, icon: Icon, shortLabel }) => {
              const active = isRouteActive(pathname, matchPaths);
              return (
                <Link
                  key={href}
                  to={href}
                  className={cn(
                    "flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-[var(--radius-base)] transition-all min-h-[48px]",
                    active
                      ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E] border-2 border-[var(--border)] font-extrabold"
                      : "text-[var(--text-muted)] border-2 border-transparent font-semibold"
                  )}
                >
                  <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                  <span className="text-[10px] leading-tight truncate max-w-full">
                    {shortLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  );
}

export function Sidebar() {
  return null;
}

export function BottomNav() {
  return null;
}
