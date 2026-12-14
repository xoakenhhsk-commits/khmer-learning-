import { useEffect, useState } from "react";
import { LESSONS, VOCABULARY, VocabItem } from "./data";
import { db, isFirebaseConfigured } from "./firebase";
import { collection, getDocs } from "firebase/firestore";

export type LessonItem = (typeof LESSONS)[number];

let cachedLessons: LessonItem[] | null = null;
let cachedVocab: VocabItem[] | null = null;

export function invalidateContentCache() {
  cachedLessons = null;
  cachedVocab = null;
}

export async function loadMergedContent(): Promise<{
  lessons: LessonItem[];
  vocabulary: VocabItem[];
}> {
  if (cachedLessons && cachedVocab) {
    return { lessons: cachedLessons, vocabulary: cachedVocab };
  }

  if (!isFirebaseConfigured || !db) {
    return { lessons: LESSONS, vocabulary: VOCABULARY };
  }

  try {
    const [lessonsSnap, vocabSnap] = await Promise.all([
      getDocs(collection(db, "lessons")),
      getDocs(collection(db, "vocabulary")),
    ]);

    const remoteLessons: LessonItem[] = lessonsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title || "Chủ đề mới",
        titleKh: data.titleKh || "",
        description: data.description || "Bài học từ quản trị",
        level: Number(data.level) || 1,
        xpReward: Number(data.xpReward) || 20,
        order: Number(data.order) || 99,
        isLocked: false,
        categoryId: String(data.categoryId || "1"),
        imageUrl:
          data.imageUrl ||
          "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400",
      };
    });

    const remoteVocab: VocabItem[] = vocabSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        lessonId: String(data.lessonId || "l1"),
        khmerWord: String(data.khmerWord || ""),
        phoneticVi: String(data.phoneticVi || ""),
        meaningVi: String(data.meaningVi || ""),
        meaningEn: data.meaningEn,
        exampleKh: data.exampleKh,
        exampleVi: data.exampleVi,
        difficulty: Number(data.difficulty) || 2,
      };
    });

    const lessonMap = new Map<string, LessonItem>();
    for (const l of LESSONS) lessonMap.set(l.id, l);
    for (const l of remoteLessons) lessonMap.set(l.id, l);

    const mergedLessons = Array.from(lessonMap.values()).sort(
      (a, b) => a.order - b.order
    );

    const seenVocab = new Set<string>();
    const mergedVocab: VocabItem[] = [];
    for (const v of [...VOCABULARY, ...remoteVocab]) {
      const key = `${v.lessonId}::${v.khmerWord.trim().toLowerCase()}`;
      if (v.khmerWord && !seenVocab.has(key)) {
        seenVocab.add(key);
        mergedVocab.push(v);
      }
    }

    cachedLessons = mergedLessons;
    cachedVocab = mergedVocab;
    return { lessons: mergedLessons, vocabulary: mergedVocab };
  } catch (err) {
    console.warn("Could not load Firestore lessons/vocab, using static data:", err);
    return { lessons: LESSONS, vocabulary: VOCABULARY };
  }
}

export function useKhmerContent() {
  const [lessons, setLessons] = useState<LessonItem[]>(cachedLessons || LESSONS);
  const [vocabulary, setVocabulary] = useState<VocabItem[]>(cachedVocab || VOCABULARY);

  useEffect(() => {
    let active = true;
    loadMergedContent().then(({ lessons: l, vocabulary: v }) => {
      if (!active) return;
      setLessons(l);
      setVocabulary(v);
    });
    return () => {
      active = false;
    };
  }, []);

  return { lessons, vocabulary };
}
