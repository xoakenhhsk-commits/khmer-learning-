import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/Navigation";
import { useStore } from "@/store/useStore";
import { useKhmerContent } from "@/lib/content";
import {
  AVATAR_ICONS,
  GameRoom,
  buildGameTopics,
  createGameRoom,
  finishGame,
  generateGameQuestions,
  getSortedPlayers,
  joinGameRoom,
  revealQuestion,
  startQuestion,
  submitAnswer,
  subscribeGameRoom,
} from "@/lib/game";
import {
  Gamepad2,
  Users,
  Play,
  Copy,
  Check,
  Crown,
  Trophy,
  Clock,
  Sparkles,
  ArrowRight,
  LogOut,
  CheckCircle2,
  XCircle,
  Flame,
  Loader2,
  GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";

const KAHOOT_CHOICES = [
  { shape: "▲", bg: "#E11D48", border: "#0F1F38", label: "A" },
  { shape: "◆", bg: "#2563EB", border: "#0F1F38", label: "B" },
  { shape: "●", bg: "#D97706", border: "#0F1F38", label: "C" },
  { shape: "■", bg: "#0F766E", border: "#0F1F38", label: "D" },
];

const CONFETTI_PIECES = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  left: `${5 + ((i * 5.3) % 90)}%`,
  delay: (i % 6) * 0.18,
  color: ["#F5C842", "#10B981", "#E11D48", "#2563EB", "#D97706"][i % 5],
  size: 8 + (i % 3) * 4,
}));

export default function OnlineGamePage() {
  const { user } = useStore();
  const { lessons, vocabulary } = useKhmerContent();
  const topics = useMemo(
    () => buildGameTopics(lessons, vocabulary),
    [lessons, vocabulary]
  );

  // Mode: landing | host | player
  const [roleTab, setRoleTab] = useState<"join" | "host">("join");
  const [activeRole, setActiveRole] = useState<"none" | "host" | "player">("none");
  const [roomPin, setRoomPin] = useState<string | null>(null);
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [busy, setBusy] = useState(false);

  // Student Join Form
  const [joinPin, setJoinPin] = useState("");
  const [playerName, setPlayerName] = useState(user?.name || "Học viên");
  const [playerIcon, setPlayerIcon] = useState(AVATAR_ICONS[0].emoji);

  // Teacher Host Form
  const [selectedTopicId, setSelectedTopicId] = useState("alphabet_all");
  const [questionCount, setQuestionCount] = useState(8);
  const [timePerQuestion, setTimePerQuestion] = useState(15);

  // Live Gameplay State
  const [timeLeft, setTimeLeft] = useState(15);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [copiedPin, setCopiedPin] = useState(false);
  const autoRevealedRef = useRef<number>(-1);

  const playerId = user?.id || `guest_${playerName.replace(/\W+/g, "")}`;

  // Subscribe to realtime Firestore gameRoom
  useEffect(() => {
    if (!roomPin) return;
    const unsub = subscribeGameRoom(roomPin, (updatedRoom) => {
      setRoom(updatedRoom);
    });
    return () => unsub();
  }, [roomPin]);

  // Reset local answer selection whenever question index changes
  useEffect(() => {
    if (room?.status === "question") {
      setSelectedAnswer(null);
      autoRevealedRef.current = -1;
    }
  }, [room?.currentQuestionIndex, room?.status]);

  // Countdown timer synced to room.questionStartedAt
  useEffect(() => {
    if (!room || room.status !== "question") return;

    const tick = () => {
      const elapsedSec = Math.floor((Date.now() - (room.questionStartedAt || Date.now())) / 1000);
      const remaining = Math.max(0, room.timePerQuestion - elapsedSec);
      setTimeLeft(remaining);

      // Host auto-reveals when time runs out
      if (
        remaining === 0 &&
        activeRole === "host" &&
        autoRevealedRef.current !== room.currentQuestionIndex
      ) {
        autoRevealedRef.current = room.currentQuestionIndex;
        revealQuestion(room.pin).catch(() => {});
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [room?.status, room?.questionStartedAt, room?.timePerQuestion, room?.currentQuestionIndex, room?.pin, activeRole]);

  // Host auto-reveals early if all joined players have answered
  useEffect(() => {
    if (!room || room.status !== "question" || activeRole !== "host") return;
    const playerList = Object.values(room.players || {});
    if (playerList.length === 0) return;
    const allAnswered = playerList.every(
      (p) => p.lastQuestionIndex === room.currentQuestionIndex
    );
    if (allAnswered && autoRevealedRef.current !== room.currentQuestionIndex) {
      autoRevealedRef.current = room.currentQuestionIndex;
      const timer = setTimeout(() => {
        revealQuestion(room.pin).catch(() => {});
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [room, activeRole]);

  const handleCreateRoom = async () => {
    setBusy(true);
    try {
      const topic = topics.find((t) => t.id === selectedTopicId) || topics[0];
      const questions = generateGameQuestions(topic.id, questionCount, vocabulary);
      const created = await createGameRoom({
        hostId: user?.id || "host",
        hostName: user?.name || "Giáo viên",
        topicId: topic.id,
        topicTitle: topic.title,
        timePerQuestion,
        questions,
      });
      setRoom(created);
      setRoomPin(created.pin);
      setActiveRole("host");
      toast.success(`Đã tạo phòng ${created.pin}! Chia sẻ mã 4 số cho học sinh nhé!`);
    } catch (err: any) {
      toast.error(err?.message || "Không thể tạo phòng chơi");
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) return toast.error("Vui lòng nhập tên của bạn!");
    setBusy(true);
    try {
      const joined = await joinGameRoom({
        pin: joinPin,
        playerId,
        name: playerName.trim(),
        icon: playerIcon,
      });
      setRoom(joined);
      setRoomPin(joined.pin);
      setActiveRole("player");
      toast.success(`Đã vào phòng ${joined.pin}!`);
    } catch (err: any) {
      toast.error(err?.message || "Không thể vào phòng");
    } finally {
      setBusy(false);
    }
  };

  const handlePlayerPick = async (choiceIdx: number) => {
    if (!room || room.status !== "question" || selectedAnswer !== null) return;
    const me = room.players?.[playerId];
    if (!me || me.lastQuestionIndex === room.currentQuestionIndex) return;

    const currentQ = room.questions[room.currentQuestionIndex];
    if (!currentQ) return;

    setSelectedAnswer(choiceIdx);
    const elapsedMs = Math.max(0, Date.now() - (room.questionStartedAt || Date.now()));
    const isCorrect = choiceIdx === currentQ.correctIndex;

    try {
      await submitAnswer({
        pin: room.pin,
        player: me,
        questionIndex: room.currentQuestionIndex,
        answerIndex: choiceIdx,
        isCorrect,
        elapsedMs,
        timeLimitSec: room.timePerQuestion,
      });
    } catch (err: any) {
      toast.error("Lỗi gửi đáp án: " + err?.message);
    }
  };

  const handleNextStep = async () => {
    if (!room) return;
    const nextIndex = room.currentQuestionIndex + 1;
    if (nextIndex >= room.questions.length) {
      await finishGame(room.pin);
    } else {
      await startQuestion(room.pin, nextIndex);
    }
  };

  const handleLeaveRoom = () => {
    setRoom(null);
    setRoomPin(null);
    setActiveRole("none");
    setSelectedAnswer(null);
  };

  const copyPin = (pin: string) => {
    navigator.clipboard.writeText(pin).then(() => {
      setCopiedPin(true);
      toast.success(`Đã sao chép mã phòng ${pin}`);
      setTimeout(() => setCopiedPin(false), 1800);
    });
  };

  const sortedPlayers = getSortedPlayers(room);
  const currentQ = room ? room.questions[room.currentQuestionIndex] : null;
  const mePlayer = room?.players?.[playerId] || null;
  const answeredCount = room
    ? Object.values(room.players || {}).filter(
        (p) => p.lastQuestionIndex === room.currentQuestionIndex
      ).length
    : 0;

  // ===================== VIEW 1: LANDING (JOIN / CREATE) =====================
  if (!room || activeRole === "none") {
    return (
      <AppShell pageTitle="Đấu trường 2D">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          {/* 2D Arcade Hero Banner */}
          <div
            className="card speckle-cover p-5 sm:p-7 text-center relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #132B52 0%, #0F6B58 100%)",
              color: "#F3F8F6",
            }}
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-[#F5C842] text-[#0F1F38] border-2 border-[#0F1F38] font-black text-xs mb-3">
              <Gamepad2 size={14} /> GAME LỚP HỌC ONLINE 2D
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Đấu trường <span className="text-[#F5C842]">KH Learn</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#F3F8F6]/90 font-medium mt-2 max-w-xl mx-auto">
              Giáo viên tạo phòng lấy mã 4 số — học sinh nhập mã, chọn linh vật 2D cùng thi đua bảng chữ cái & từ vựng Khmer theo thời gian thực!
            </p>
          </div>

          {/* Role Tabs */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRoleTab("join")}
              className="py-3.5 px-4 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-black text-sm sm:text-base flex items-center justify-center gap-2 transition-all"
              style={{
                background: roleTab === "join" ? "var(--main-hi)" : "var(--card)",
                color: roleTab === "join" ? "#0F1F38" : "var(--text)",
                boxShadow: roleTab === "join" ? "none" : "var(--shadow-sm)",
                transform: roleTab === "join" ? "translate(2px, 2px)" : "none",
              }}
            >
              <Gamepad2 size={18} /> Học sinh vào phòng
            </button>
            <button
              type="button"
              onClick={() => setRoleTab("host")}
              className="py-3.5 px-4 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-black text-sm sm:text-base flex items-center justify-center gap-2 transition-all"
              style={{
                background: roleTab === "host" ? "var(--jade)" : "var(--card)",
                color: roleTab === "host" ? "#FFFFFF" : "var(--text)",
                boxShadow: roleTab === "host" ? "none" : "var(--shadow-sm)",
                transform: roleTab === "host" ? "translate(2px, 2px)" : "none",
              }}
            >
              <GraduationCap size={18} /> Giáo viên tạo phòng
            </button>
          </div>

          {roleTab === "join" ? (
            <form onSubmit={handleJoinRoom} className="card p-5 sm:p-7 space-y-5">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                  1. Nhập mã phòng 4 chữ số của giáo viên
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={joinPin}
                  onChange={(e) => setJoinPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="0000"
                  required
                  className="w-full py-4 px-4 text-center text-3xl sm:text-4xl font-black tracking-[0.45em] rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] outline-none focus:bg-[var(--card)]"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                  2. Tên hiển thị của bạn
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Nhập tên của bạn..."
                  required
                  className="w-full py-3 px-4 font-extrabold text-base rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] outline-none focus:bg-[var(--card)]"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                  3. Chọn linh vật 2D của bạn ({playerIcon})
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {AVATAR_ICONS.map((item) => {
                    const active = playerIcon === item.emoji;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPlayerIcon(item.emoji)}
                        title={item.label}
                        className="aspect-square rounded-[var(--radius-base)] border-2 border-[var(--border)] text-2xl flex items-center justify-center transition-all"
                        style={{
                          background: active ? "var(--main-hi)" : "var(--bg)",
                          boxShadow: active ? "var(--shadow-sm)" : "none",
                          transform: active ? "scale(1.06)" : "none",
                        }}
                      >
                        {item.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={busy || joinPin.length !== 4}
                className="btn-primary w-full text-base py-3.5"
              >
                {busy ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} className="fill-current" />}
                Tham gia phòng ngay!
              </button>
            </form>
          ) : (
            <div className="card p-5 sm:p-7 space-y-5">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                  1. Chọn chủ đề thi đấu (có sẵn trong app)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                  {topics.map((t) => {
                    const active = selectedTopicId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTopicId(t.id)}
                        className="text-left p-3.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] transition-all"
                        style={{
                          background: active ? "var(--jade-soft)" : "var(--bg)",
                          boxShadow: active ? "var(--shadow-sm)" : "none",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="badge badge-gold text-[10px]">{t.badge}</span>
                          {active && <CheckCircle2 size={16} style={{ color: "var(--jade)" }} />}
                        </div>
                        <p className="font-black text-sm leading-snug">{t.title}</p>
                        <p className="text-xs font-semibold mt-0.5 khmer-text" style={{ color: "var(--text-muted)" }}>
                          {t.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                    2. Số câu hỏi
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[5, 8, 12].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setQuestionCount(n)}
                        className="py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-black text-sm"
                        style={{
                          background: questionCount === n ? "var(--main-hi)" : "var(--bg)",
                          color: questionCount === n ? "#0F1F38" : "var(--text)",
                        }}
                      >
                        {n} câu
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                    3. Thời gian mỗi câu
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[10, 15, 20].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setTimePerQuestion(s)}
                        className="py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-black text-sm"
                        style={{
                          background: timePerQuestion === s ? "var(--main-hi)" : "var(--bg)",
                          color: timePerQuestion === s ? "#0F1F38" : "var(--text)",
                        }}
                      >
                        {s} giây
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleCreateRoom}
                className="btn-gold w-full text-base py-3.5"
              >
                {busy ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                Tạo phòng lớp học & Lấy mã 4 số
              </button>
            </div>
          )}
        </div>
      </AppShell>
    );
  }

  // ===================== VIEW 2: LOBBY (WAITING FOR PLAYERS) =====================
  if (room.status === "lobby") {
    return (
      <AppShell pageTitle={`Phòng ${room.pin}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          {/* Big 2D PIN Display Board */}
          <div
            className="card p-5 sm:p-8 text-center space-y-4"
            style={{ background: "var(--jade-soft)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="badge badge-green">
                {activeRole === "host" ? "MÀN HÌNH GIÁO VIÊN" : "PHÒNG CHỜ HỌC SINH"}
              </span>
              <button
                onClick={handleLeaveRoom}
                className="btn-danger text-xs py-1.5 px-3 min-h-[34px]"
              >
                <LogOut size={14} /> Rời phòng
              </button>
            </div>

            <div>
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Mã tham gia lớp học (4 chữ số)
              </p>
              <div className="flex items-center justify-center gap-2 sm:gap-3 my-3">
                {room.pin.split("").map((digit, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: i * 0.08 }}
                    className="w-14 h-16 sm:w-20 sm:h-24 rounded-[var(--radius-lg)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-md)] flex items-center justify-center text-3xl sm:text-5xl font-black"
                  >
                    {digit}
                  </motion.div>
                ))}
              </div>
              <button
                onClick={() => copyPin(room.pin)}
                className="btn-secondary text-xs py-2 px-4 min-h-[36px]"
              >
                {copiedPin ? <Check size={14} /> : <Copy size={14} />}
                {copiedPin ? "Đã sao chép mã!" : "Sao chép mã phòng"}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs font-extrabold">
              <span className="badge badge-gold">Chủ đề: {room.topicTitle}</span>
              <span className="badge" style={{ background: "var(--card)" }}>
                {room.questions.length} câu hỏi • {room.timePerQuestion}s/câu
              </span>
            </div>
          </div>

          {/* Players Joined Grid (2D animated characters) */}
          <div className="card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-black text-lg flex items-center gap-2">
                <Users size={20} style={{ color: "var(--jade)" }} />
                Học sinh đã tham gia ({sortedPlayers.length})
              </h2>

              {activeRole === "host" ? (
                <button
                  onClick={() => startQuestion(room.pin, 0)}
                  className="btn-primary text-sm sm:text-base"
                >
                  <Play size={17} className="fill-current" />
                  Bắt đầu trận đấu!
                </button>
              ) : (
                <span className="badge badge-gold">
                  <Loader2 size={13} className="animate-spin" /> Đang chờ giáo viên bấm Bắt đầu...
                </span>
              )}
            </div>

            {sortedPlayers.length === 0 ? (
              <div
                className="py-10 text-center rounded-[var(--radius-base)] border-2 border-dashed border-[var(--border)]"
                style={{ background: "var(--bg)" }}
              >
                <p className="text-3xl mb-2">🎮</p>
                <p className="font-black text-sm">Đang chờ học sinh nhập mã {room.pin}...</p>
                <p className="text-xs font-medium mt-1" style={{ color: "var(--text-muted)" }}>
                  Học sinh mở mục <strong>Đấu trường</strong> → nhập mã <strong>{room.pin}</strong> → chọn tên & linh vật 2D!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                <AnimatePresence>
                  {sortedPlayers.map((p) => (
                    <motion.div
                      key={p.id}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="p-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] shadow-[var(--shadow-sm)] flex items-center gap-2.5"
                      style={{
                        background: p.id === playerId ? "var(--warning-soft)" : "var(--bg)",
                      }}
                    >
                      <motion.span
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                        className="w-10 h-10 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] flex items-center justify-center text-2xl flex-shrink-0"
                      >
                        {p.icon}
                      </motion.span>
                      <div className="min-w-0">
                        <p className="font-black text-sm truncate">{p.name}</p>
                        {p.id === playerId && (
                          <span className="text-[10px] font-black" style={{ color: "var(--jade)" }}>
                            Bạn
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </AppShell>
    );
  }

  // ===================== VIEW 3: FINISHED — 2D KAHOOT PODIUM =====================
  if (room.status === "finished") {
    const top1 = sortedPlayers[0];
    const top2 = sortedPlayers[1];
    const top3 = sortedPlayers[2];

    return (
      <AppShell pageTitle="Vinh danh lớp học">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 relative overflow-hidden">
          {/* 2D Confetti */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden">
            {CONFETTI_PIECES.map((c) => (
              <motion.div
                key={c.id}
                initial={{ y: -20, opacity: 1, rotate: 0 }}
                animate={{ y: 260, opacity: [1, 1, 0], rotate: 360 }}
                transition={{
                  repeat: Infinity,
                  duration: 2.6,
                  delay: c.delay,
                  ease: "linear",
                }}
                style={{
                  position: "absolute",
                  left: c.left,
                  width: c.size,
                  height: c.size,
                  background: c.color,
                  border: "2px solid #0F1F38",
                  borderRadius: 3,
                }}
              />
            ))}
          </div>

          {/* 2D Podium Stage */}
          <div
            className="card p-5 sm:p-8 text-center space-y-6 relative"
            style={{ background: "var(--warning-soft)" }}
          >
            <div>
              <span className="badge badge-gold mb-2">
                <Trophy size={13} /> BỤC VINH DANH LỚP HỌC • MÃ {room.pin}
              </span>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                Chúc mừng các <span className="marker-highlight">Quán quân</span>! 🎉
              </h1>
              <p className="text-xs sm:text-sm font-bold mt-1" style={{ color: "var(--text-muted)" }}>
                Chủ đề: {room.topicTitle} • {room.questions.length} câu hỏi
              </p>
            </div>

            {/* 2D 3-Step Podium */}
            <div className="flex items-end justify-center gap-2 sm:gap-5 pt-6 max-w-2xl mx-auto">
              {/* 2nd Place */}
              <div className="flex-1 flex flex-col items-center">
                {top2 ? (
                  <>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: "spring" }}
                      className="text-4xl sm:text-5xl mb-1"
                    >
                      {top2.icon}
                    </motion.div>
                    <p className="font-black text-xs sm:text-base truncate max-w-[110px] sm:max-w-[150px]">
                      {top2.name}
                    </p>
                    <p className="text-[11px] font-extrabold mb-2" style={{ color: "var(--text-muted)" }}>
                      {top2.score} đ • {top2.correctCount}/{room.questions.length} đúng
                    </p>
                  </>
                ) : (
                  <p className="text-xs font-bold mb-2 opacity-50">—</p>
                )}
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 108 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="w-full rounded-t-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex flex-col items-center justify-center font-black"
                  style={{ background: "#CBD5E1", color: "#0F1F38" }}
                >
                  <span className="text-2xl sm:text-3xl">🥈</span>
                  <span className="text-sm sm:text-base">HẠNG 2</span>
                </motion.div>
              </div>

              {/* 1st Place */}
              <div className="flex-1 flex flex-col items-center">
                {top1 ? (
                  <>
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      transition={{ repeat: Infinity, duration: 1.6 }}
                      className="relative"
                    >
                      <Crown
                        size={26}
                        className="mx-auto mb-0.5 fill-current"
                        style={{ color: "#D97706" }}
                      />
                      <div className="text-5xl sm:text-6xl">{top1.icon}</div>
                    </motion.div>
                    <p className="font-black text-sm sm:text-lg truncate max-w-[120px] sm:max-w-[170px] mt-1">
                      {top1.name}
                    </p>
                    <p className="text-xs font-black mb-2" style={{ color: "var(--jade)" }}>
                      {top1.score} đ • {top1.correctCount}/{room.questions.length} đúng
                    </p>
                  </>
                ) : (
                  <p className="text-xs font-bold mb-2 opacity-50">—</p>
                )}
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 152 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="w-full rounded-t-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-md)] flex flex-col items-center justify-center font-black"
                  style={{ background: "#F5C842", color: "#0F1F38" }}
                >
                  <span className="text-3xl sm:text-4xl">🥇</span>
                  <span className="text-base sm:text-lg">HẠNG 1</span>
                </motion.div>
              </div>

              {/* 3rd Place */}
              <div className="flex-1 flex flex-col items-center">
                {top3 ? (
                  <>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.15, type: "spring" }}
                      className="text-4xl sm:text-5xl mb-1"
                    >
                      {top3.icon}
                    </motion.div>
                    <p className="font-black text-xs sm:text-base truncate max-w-[110px] sm:max-w-[150px]">
                      {top3.name}
                    </p>
                    <p className="text-[11px] font-extrabold mb-2" style={{ color: "var(--text-muted)" }}>
                      {top3.score} đ • {top3.correctCount}/{room.questions.length} đúng
                    </p>
                  </>
                ) : (
                  <p className="text-xs font-bold mb-2 opacity-50">—</p>
                )}
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 82 }}
                  transition={{ delay: 0.1, duration: 0.5 }}
                  className="w-full rounded-t-[var(--radius-lg)] border-2 border-[var(--border)] shadow-[var(--shadow-sm)] flex flex-col items-center justify-center font-black"
                  style={{ background: "#FDBA74", color: "#0F1F38" }}
                >
                  <span className="text-2xl sm:text-3xl">🥉</span>
                  <span className="text-sm sm:text-base">HẠNG 3</span>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Full Class Standings */}
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-black text-base sm:text-lg">
                Bảng tổng sắp toàn lớp ({sortedPlayers.length} học sinh)
              </h2>
              <button onClick={handleLeaveRoom} className="btn-primary text-xs py-2 px-4 min-h-[38px]">
                Chơi ván mới
              </button>
            </div>

            <div className="space-y-2">
              {sortedPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] flex items-center justify-between gap-3"
                  style={{
                    background:
                      p.id === playerId
                        ? "var(--jade-soft)"
                        : idx === 0
                        ? "var(--warning-soft)"
                        : "var(--bg)",
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] flex items-center justify-center font-black text-xs flex-shrink-0">
                      #{idx + 1}
                    </span>
                    <span className="text-2xl flex-shrink-0">{p.icon}</span>
                    <div className="min-w-0">
                      <p className="font-black text-sm truncate">
                        {p.name} {p.id === playerId ? "(Bạn)" : ""}
                      </p>
                      <p className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                        Đúng {p.correctCount}/{room.questions.length} câu
                      </p>
                    </div>
                  </div>
                  <span className="font-black text-base sm:text-lg flex-shrink-0" style={{ color: "var(--jade)" }}>
                    {p.score} đ
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  // ===================== VIEW 4: ACTIVE QUESTION & REVEAL =====================
  const timePct = Math.round((timeLeft / Math.max(room.timePerQuestion, 1)) * 100);
  const playerAnsweredThisQ =
    mePlayer?.lastQuestionIndex === room.currentQuestionIndex ||
    selectedAnswer !== null;

  return (
    <AppShell pageTitle={`Câu ${room.currentQuestionIndex + 1}/${room.questions.length}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* Top Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="badge badge-gold">MÃ {room.pin}</span>
            <span className="badge badge-green">
              Câu {room.currentQuestionIndex + 1} / {room.questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-black text-sm"
              style={{
                background:
                  room.status === "reveal"
                    ? "var(--jade-soft)"
                    : timeLeft <= 5
                    ? "var(--lotus-soft)"
                    : "var(--warning-soft)",
              }}
            >
              <Clock size={15} />
              {room.status === "reveal" ? "Hết giờ" : `${timeLeft}s`}
            </span>
            <span className="badge" style={{ background: "var(--card)" }}>
              <Users size={13} /> {answeredCount}/{sortedPlayers.length} đã trả lời
            </span>
          </div>
        </div>

        {/* 2D Countdown Bar */}
        <div className="xp-bar h-3.5">
          <div
            className="h-full transition-all duration-200"
            style={{
              width: room.status === "reveal" ? "0%" : `${timePct}%`,
              background:
                timeLeft <= 5 ? "#E11D48" : timeLeft <= 9 ? "#F5C842" : "var(--jade-bright)",
            }}
          />
        </div>

        {/* Question Card */}
        {currentQ && (
          <motion.div
            key={currentQ.id}
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="card p-6 sm:p-8 text-center space-y-2"
          >
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              {currentQ.promptHint}
            </p>
            <div className="khmer-text text-5xl sm:text-7xl font-black py-3 leading-tight">
              {currentQ.promptKh}
            </div>
          </motion.div>
        )}

        {/* 2D 4-Color Kahoot Answer Grid */}
        {currentQ && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {currentQ.options.map((opt, idx) => {
              const style = KAHOOT_CHOICES[idx % 4];
              const isCorrect = idx === currentQ.correctIndex;
              const isPicked =
                selectedAnswer === idx ||
                (mePlayer?.lastQuestionIndex === room.currentQuestionIndex &&
                  mePlayer?.lastAnswerIndex === idx);

              let opacity = 1;
              if (room.status === "reveal" && !isCorrect) opacity = 0.35;
              if (room.status === "question" && playerAnsweredThisQ && !isPicked) opacity = 0.45;

              const countForChoice = Object.values(room.players || {}).filter(
                (p) =>
                  p.lastQuestionIndex === room.currentQuestionIndex &&
                  p.lastAnswerIndex === idx
              ).length;

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={
                    activeRole === "host" ||
                    room.status !== "question" ||
                    playerAnsweredThisQ
                  }
                  onClick={() => handlePlayerPick(idx)}
                  className="p-4 sm:p-5 rounded-[var(--radius-lg)] border-2 border-[#0F1F38] text-white text-left flex items-center justify-between gap-3 transition-all active:translate-x-[2px] active:translate-y-[2px]"
                  style={{
                    background: style.bg,
                    opacity,
                    boxShadow: isPicked || (room.status === "reveal" && isCorrect)
                      ? "0 0 0 4px #F5C842, 4px 4px 0 #0F1F38"
                      : "4px 4px 0 #0F1F38",
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-[var(--radius-base)] bg-black/20 border-2 border-white/40 flex items-center justify-center text-lg font-black flex-shrink-0">
                      {style.shape}
                    </span>
                    <span className="font-black text-base sm:text-lg leading-snug break-words">
                      {opt}
                    </span>
                  </div>

                  {room.status === "reveal" && (
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="px-2 py-0.5 rounded bg-black/25 text-xs font-black">
                        {countForChoice}
                      </span>
                      {isCorrect ? (
                        <CheckCircle2 size={22} className="text-[#F5C842]" />
                      ) : isPicked ? (
                        <XCircle size={22} />
                      ) : null}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Player Feedback Banner */}
        {activeRole === "player" && room.status === "question" && playerAnsweredThisQ && (
          <div
            className="card p-4 text-center font-black text-sm"
            style={{ background: "var(--jade-soft)" }}
          >
            ✅ Đã khóa đáp án! Chờ hết giờ để xem kết quả & điểm số...
          </div>
        )}

        {activeRole === "player" && room.status === "reveal" && mePlayer && (
          <div
            className="card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
            style={{
              background:
                mePlayer.lastQuestionIndex === room.currentQuestionIndex &&
                mePlayer.lastAnswerCorrect
                  ? "var(--jade-soft)"
                  : "var(--lotus-soft)",
            }}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">{mePlayer.icon}</span>
              <div>
                <p className="font-black text-base">
                  {mePlayer.lastQuestionIndex === room.currentQuestionIndex &&
                  mePlayer.lastAnswerCorrect
                    ? `Chính xác! +${mePlayer.lastPointsEarned} điểm 🎉`
                    : "Tiếc quá, câu sau cố lên nhé!"}
                </p>
                <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                  Tổng điểm: <strong style={{ color: "var(--text)" }}>{mePlayer.score}</strong>
                  {mePlayer.streak >= 2 && (
                    <span className="inline-flex items-center gap-0.5 text-[#D97706]">
                      <Flame size={13} className="fill-current" /> Chuỗi {mePlayer.streak}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <span className="badge badge-gold">Chờ giáo viên qua câu tiếp...</span>
          </div>
        )}

        {/* Host Controls & Mini Leaderboard during Reveal */}
        {activeRole === "host" && (
          <div className="card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-black">
                {room.status === "question"
                  ? "Bảng điều khiển Giáo viên"
                  : "Top 5 dẫn đầu sau câu này"}
              </p>
              <div className="flex items-center gap-2">
                {room.status === "question" ? (
                  <button
                    onClick={() => revealQuestion(room.pin)}
                    className="btn-gold text-xs sm:text-sm py-2 px-4 min-h-[40px]"
                  >
                    Chốt & Hiện đáp án ngay
                  </button>
                ) : (
                  <button
                    onClick={handleNextStep}
                    className="btn-primary text-xs sm:text-sm py-2 px-5 min-h-[40px]"
                  >
                    {room.currentQuestionIndex + 1 >= room.questions.length ? (
                      <>
                        <Trophy size={16} /> Vinh danh Bục nhận giải
                      </>
                    ) : (
                      <>
                        Câu tiếp theo <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {room.status === "reveal" && sortedPlayers.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sortedPlayers.slice(0, 5).map((p, idx) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] flex items-center justify-between gap-2 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-black">#{idx + 1}</span>
                      <span className="text-lg">{p.icon}</span>
                      <span className="font-extrabold truncate">{p.name}</span>
                    </div>
                    <span className="font-black" style={{ color: "var(--jade)" }}>
                      {p.score} đ
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
