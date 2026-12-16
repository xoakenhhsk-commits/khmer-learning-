import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  Unsubscribe,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { khmerConsonants, khmerVowels } from "@/data/alphabet";
import { VocabItem } from "@/lib/data";
import { LessonItem } from "@/lib/content";

export const AVATAR_ICONS = [
  { id: "elephant", emoji: "🐘", label: "Voi" },
  { id: "lion", emoji: "🦁", label: "Sư tử" },
  { id: "tiger", emoji: "🐯", label: "Hổ" },
  { id: "fox", emoji: "🦊", label: "Cáo" },
  { id: "panda", emoji: "🐼", label: "Gấu trúc" },
  { id: "frog", emoji: "🐸", label: "Ếch" },
  { id: "owl", emoji: "🦉", label: "Cú mèo" },
  { id: "unicorn", emoji: "🦄", label: "Kỳ lân" },
  { id: "dragon", emoji: "🐲", label: "Rồng" },
  { id: "rocket", emoji: "🚀", label: "Tên lửa" },
  { id: "crown", emoji: "👑", label: "Vương miện" },
  { id: "fire", emoji: "🔥", label: "Ngọn lửa" },
  { id: "lotus", emoji: "🪷", label: "Hoa sen" },
  { id: "target", emoji: "🎯", label: "Xạ thủ" },
  { id: "bolt", emoji: "⚡", label: "Tia chớp" },
  { id: "star", emoji: "🌟", label: "Ngôi sao" },
];

export interface GameTopicOption {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
}

export interface GameQuestion {
  id: string;
  promptKh: string;
  promptHint: string;
  options: string[];
  correctIndex: number;
}

export interface GamePlayer {
  id: string;
  name: string;
  icon: string;
  score: number;
  correctCount: number;
  streak: number;
  lastQuestionIndex: number;
  lastAnswerIndex: number | null;
  lastAnswerCorrect: boolean;
  lastPointsEarned: number;
  joinedAt: number;
}

export type GameStatus = "lobby" | "question" | "reveal" | "finished";

export interface GameRoom {
  pin: string;
  hostId: string;
  hostName: string;
  topicId: string;
  topicTitle: string;
  timePerQuestion: number;
  status: GameStatus;
  currentQuestionIndex: number;
  questionStartedAt: number;
  questions: GameQuestion[];
  players: Record<string, GamePlayer>;
  createdAt: number;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildGameTopics(lessons: LessonItem[], vocabulary: VocabItem[]): GameTopicOption[] {
  const topics: GameTopicOption[] = [
    {
      id: "alphabet_all",
      title: "Bảng chữ cái (Phụ âm + Nguyên âm)",
      subtitle: "58 ký tự Khmer cơ bản",
      badge: "Chữ cái",
    },
    {
      id: "alphabet_consonants",
      title: "33 Phụ âm Khmer",
      subtitle: "Nhận diện mặt chữ & cách đọc",
      badge: "Chữ cái",
    },
    {
      id: "alphabet_vowels",
      title: "25 Nguyên âm Khmer",
      subtitle: "Phân biệt nguyên âm phụ thuộc",
      badge: "Chữ cái",
    },
    {
      id: "vocab_all",
      title: "Tổng hợp tất cả Từ vựng",
      subtitle: `${vocabulary.length} từ vựng trong app`,
      badge: "Tổng hợp",
    },
  ];

  for (const l of lessons) {
    const count = vocabulary.filter((v) => v.lessonId === l.id).length;
    if (count >= 4) {
      topics.push({
        id: `lesson:${l.id}`,
        title: l.title,
        subtitle: `${l.titleKh} • ${count} từ vựng`,
        badge: "Bài học",
      });
    }
  }

  return topics;
}

export function generateGameQuestions(
  topicId: string,
  count: number,
  vocabulary: VocabItem[]
): GameQuestion[] {
  type PoolItem = { kh: string; answer: string; hint: string };
  let pool: PoolItem[] = [];

  if (topicId === "alphabet_consonants") {
    pool = khmerConsonants.map((c) => ({
      kh: c.char,
      answer: `${c.phonetic} (${c.series === "A" ? "Giọng A" : "Giọng O"})`,
      hint: "Phụ âm này đọc là gì?",
    }));
  } else if (topicId === "alphabet_vowels") {
    pool = khmerVowels.map((v) => ({
      kh: v.char,
      answer: `${v.phoneticA} / ${v.phoneticO}`,
      hint: "Nguyên âm này có âm đọc (giọng A / O) là gì?",
    }));
  } else if (topicId === "alphabet_all") {
    const cItems: PoolItem[] = khmerConsonants.map((c) => ({
      kh: c.char,
      answer: `${c.phonetic} (Phụ âm ${c.series})`,
      hint: "Phụ âm này đọc là gì?",
    }));
    const vItems: PoolItem[] = khmerVowels.map((v) => ({
      kh: v.char,
      answer: `${v.phoneticA} / ${v.phoneticO}`,
      hint: "Nguyên âm này đọc là gì?",
    }));
    pool = [...cItems, ...vItems];
  } else if (topicId.startsWith("lesson:")) {
    const lessonId = topicId.replace("lesson:", "");
    const items = vocabulary.filter((v) => v.lessonId === lessonId);
    pool = items.map((v) => ({
      kh: v.khmerWord,
      answer: v.meaningVi,
      hint: v.phoneticVi ? `Phiên âm: ${v.phoneticVi}` : "Từ Khmer này có nghĩa là gì?",
    }));
  } else {
    pool = vocabulary.map((v) => ({
      kh: v.khmerWord,
      answer: v.meaningVi,
      hint: v.phoneticVi ? `Phiên âm: ${v.phoneticVi}` : "Từ Khmer này có nghĩa là gì?",
    }));
  }

  if (pool.length < 4) {
    pool = vocabulary.map((v) => ({
      kh: v.khmerWord,
      answer: v.meaningVi,
      hint: "Từ Khmer này có nghĩa là gì?",
    }));
  }

  const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
  const allAnswers = Array.from(new Set(pool.map((p) => p.answer)));

  return picked.map((item, idx) => {
    const distractors = shuffle(
      allAnswers.filter((a) => a !== item.answer)
    ).slice(0, 3);
    const options = shuffle([item.answer, ...distractors]);
    return {
      id: `q_${idx}_${Date.now()}`,
      promptKh: item.kh,
      promptHint: item.hint,
      options,
      correctIndex: options.indexOf(item.answer),
    };
  });
}

export function generate4DigitPin(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export async function createGameRoom(params: {
  hostId: string;
  hostName: string;
  topicId: string;
  topicTitle: string;
  timePerQuestion: number;
  questions: GameQuestion[];
}): Promise<GameRoom> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Cần kết nối Firebase Firestore để tạo phòng chơi online.");
  }

  let pin = generate4DigitPin();
  for (let tries = 0; tries < 8; tries++) {
    const snap = await getDoc(doc(db, "gameRooms", pin));
    if (!snap.exists()) break;
    const existing = snap.data() as GameRoom;
    // Reuse pin if older than 2 hours
    if (Date.now() - (existing.createdAt || 0) > 2 * 60 * 60 * 1000) break;
    pin = generate4DigitPin();
  }

  const room: GameRoom = {
    pin,
    hostId: params.hostId,
    hostName: params.hostName,
    topicId: params.topicId,
    topicTitle: params.topicTitle,
    timePerQuestion: params.timePerQuestion,
    status: "lobby",
    currentQuestionIndex: 0,
    questionStartedAt: 0,
    questions: params.questions,
    players: {},
    createdAt: Date.now(),
  };

  await setDoc(doc(db, "gameRooms", pin), room);
  return room;
}

export async function joinGameRoom(params: {
  pin: string;
  playerId: string;
  name: string;
  icon: string;
}): Promise<GameRoom> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Cần kết nối Firebase Firestore để tham gia phòng chơi.");
  }

  const cleanPin = params.pin.replace(/\D/g, "").slice(0, 4);
  if (cleanPin.length !== 4) {
    throw new Error("Mã phòng phải gồm đúng 4 chữ số!");
  }

  const roomRef = doc(db, "gameRooms", cleanPin);
  const snap = await getDoc(roomRef);
  if (!snap.exists()) {
    throw new Error(`Không tìm thấy phòng có mã ${cleanPin}. Kiểm tra lại mã giáo viên nhé!`);
  }

  const room = snap.data() as GameRoom;
  if (room.status === "finished") {
    throw new Error("Phòng thi này đã kết thúc rồi!");
  }

  const existing = room.players?.[params.playerId];
  const player: GamePlayer = existing
    ? { ...existing, name: params.name.trim(), icon: params.icon }
    : {
        id: params.playerId,
        name: params.name.trim(),
        icon: params.icon,
        score: 0,
        correctCount: 0,
        streak: 0,
        lastQuestionIndex: -1,
        lastAnswerIndex: null,
        lastAnswerCorrect: false,
        lastPointsEarned: 0,
        joinedAt: Date.now(),
      };

  await updateDoc(roomRef, {
    [`players.${params.playerId}`]: player,
  });

  return {
    ...room,
    players: { ...(room.players || {}), [params.playerId]: player },
  };
}

export async function startQuestion(pin: string, questionIndex: number) {
  if (!db) return;
  await updateDoc(doc(db, "gameRooms", pin), {
    status: "question",
    currentQuestionIndex: questionIndex,
    questionStartedAt: Date.now(),
  });
}

export async function revealQuestion(pin: string) {
  if (!db) return;
  await updateDoc(doc(db, "gameRooms", pin), {
    status: "reveal",
  });
}

export async function finishGame(pin: string) {
  if (!db) return;
  await updateDoc(doc(db, "gameRooms", pin), {
    status: "finished",
  });
}

export async function submitAnswer(params: {
  pin: string;
  player: GamePlayer;
  questionIndex: number;
  answerIndex: number;
  isCorrect: boolean;
  elapsedMs: number;
  timeLimitSec: number;
}): Promise<GamePlayer> {
  if (!db) return params.player;

  const timeLimitMs = Math.max(params.timeLimitSec * 1000, 1000);
  const speedRatio = Math.max(0, Math.min(1, 1 - params.elapsedMs / timeLimitMs));
  const newStreak = params.isCorrect ? params.player.streak + 1 : 0;
  const streakBonus = params.isCorrect && newStreak >= 2 ? Math.min(newStreak * 50, 250) : 0;
  const pointsEarned = params.isCorrect
    ? Math.round(500 + speedRatio * 500 + streakBonus)
    : 0;

  const updated: GamePlayer = {
    ...params.player,
    score: params.player.score + pointsEarned,
    correctCount: params.player.correctCount + (params.isCorrect ? 1 : 0),
    streak: newStreak,
    lastQuestionIndex: params.questionIndex,
    lastAnswerIndex: params.answerIndex,
    lastAnswerCorrect: params.isCorrect,
    lastPointsEarned: pointsEarned,
  };

  await updateDoc(doc(db, "gameRooms", params.pin), {
    [`players.${params.player.id}`]: updated,
  });

  return updated;
}

export function subscribeGameRoom(
  pin: string,
  callback: (room: GameRoom | null) => void
): Unsubscribe {
  if (!db) return () => {};
  return onSnapshot(doc(db, "gameRooms", pin), (snap) => {
    if (!snap.exists()) {
      callback(null);
      return;
    }
    callback(snap.data() as GameRoom);
  });
}

export function getSortedPlayers(room: GameRoom | null): GamePlayer[] {
  if (!room?.players) return [];
  return Object.values(room.players).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return a.joinedAt - b.joinedAt;
  });
}
