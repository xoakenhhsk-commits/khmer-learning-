import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useStore } from "@/store/useStore";

export { type VocabItem } from "./data";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatXP(xp: number): string {
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}k`;
  return xp.toString();
}

export function getLevelFromXP(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

export function getXPForNextLevel(xp: number): number {
  const level = getLevelFromXP(xp);
  return level * 100 - xp;
}

export function getProgressPercent(xp: number): number {
  const currentLevelXP = (getLevelFromXP(xp) - 1) * 100;
  return ((xp - currentLevelXP) / 100) * 100;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function normalizeKhmerText(raw: string): string {
  let text = String(raw || "").trim();
  if (!text) return "";
  if (text.includes("◌")) {
    text = text.replace(/◌/g, "អ");
  }
  if (/^[\u17B6-\u17D3]/.test(text)) {
    text = "អ" + text;
  }
  return text;
}

/**
 * Static pre-generated Khmer MP3 manifest (/audio/khmer/manifest.json)
 * Covers all 33 consonants, 25x2 A/O vowels, and all core vocabulary -> 0ms server latency!
 */
let staticManifest: Record<string, string> | null = null;
let manifestPromise: Promise<Record<string, string>> | null = null;

function loadStaticManifest(): Promise<Record<string, string>> {
  if (staticManifest) return Promise.resolve(staticManifest);
  if (manifestPromise) return manifestPromise;
  if (typeof window === "undefined") return Promise.resolve({});

  manifestPromise = fetch("/audio/khmer/manifest.json")
    .then((r) => (r.ok ? r.json() : {}))
    .then((data) => {
      staticManifest = data || {};
      return staticManifest!;
    })
    .catch(() => {
      staticManifest = {};
      return {};
    });

  return manifestPromise;
}

// Preload manifest immediately on client boot
if (typeof window !== "undefined") {
  loadStaticManifest();
}

const audioBufferCache = new Map<string, ArrayBuffer>();
const inFlightFetches = new Map<string, Promise<ArrayBuffer | null>>();
let sharedAudioCtx: AudioContext | null = null;
let currentSource: AudioBufferSourceNode | null = null;
let currentAudioEl: HTMLAudioElement | null = null;

function stopCurrentPlayback() {
  if (currentSource) {
    try {
      currentSource.stop();
      currentSource.disconnect();
    } catch {
      // ignore
    }
    currentSource = null;
  }
  if (currentAudioEl) {
    try {
      currentAudioEl.pause();
      currentAudioEl.src = "";
    } catch {
      // ignore
    }
    currentAudioEl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

async function fetchUrlBuffer(cacheKey: string, url: string, timeoutMs = 5000): Promise<ArrayBuffer | null> {
  const cached = audioBufferCache.get(cacheKey);
  if (cached) return cached;

  const existing = inFlightFetches.get(cacheKey);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const resp = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const buffer = await resp.arrayBuffer();
      if (buffer.byteLength < 200) return null;
      if (audioBufferCache.size > 250) {
        const firstKey = audioBufferCache.keys().next().value;
        if (firstKey) audioBufferCache.delete(firstKey);
      }
      audioBufferCache.set(cacheKey, buffer);
      return buffer;
    } catch {
      return null;
    } finally {
      inFlightFetches.delete(cacheKey);
    }
  })();

  inFlightFetches.set(cacheKey, promise);
  return promise;
}

async function playBoostedArrayBuffer(rawBuffer: ArrayBuffer, playbackRate = 1.0): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

  if (AudioCtx) {
    try {
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === "suspended") {
        await sharedAudioCtx.resume();
      }

      const decoded = await sharedAudioCtx.decodeAudioData(rawBuffer.slice(0));

      return await new Promise<boolean>((resolve) => {
        if (!sharedAudioCtx) return resolve(false);
        const source = sharedAudioCtx.createBufferSource();
        source.buffer = decoded;
        source.playbackRate.value = playbackRate;

        // Crisp loudness boost + limiter so Khmer voice is loud, clear, never distorted
        const gainNode = sharedAudioCtx.createGain();
        gainNode.gain.value = 1.45;

        const compressor = sharedAudioCtx.createDynamicsCompressor();
        compressor.threshold.value = -10;
        compressor.knee.value = 18;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.15;

        source.connect(gainNode);
        gainNode.connect(compressor);
        compressor.connect(sharedAudioCtx.destination);

        currentSource = source;
        source.onended = () => {
          if (currentSource === source) currentSource = null;
          resolve(true);
        };
        source.start(0);
      });
    } catch {
      // fallback to HTMLAudioElement
    }
  }

  return await new Promise<boolean>((resolve) => {
    const blob = new Blob([rawBuffer], { type: "audio/mpeg" });
    const blobUrl = URL.createObjectURL(blob);
    const audio = new Audio(blobUrl);
    audio.volume = 1.0;
    audio.playbackRate = playbackRate;
    currentAudioEl = audio;
    const cleanup = () => {
      URL.revokeObjectURL(blobUrl);
      if (currentAudioEl === audio) currentAudioEl = null;
    };
    audio.onended = () => {
      cleanup();
      resolve(true);
    };
    audio.onerror = () => {
      cleanup();
      resolve(false);
    };
    audio.play().catch(() => {
      cleanup();
      resolve(false);
    });
  });
}

/** Silently pre-warm audio into memory for instant 0ms playback */
export function prefetchTTS(text: string, lang = "km") {
  const cleanText = normalizeKhmerText(text);
  if (!cleanText) return;
  const store = useStore.getState();
  const voice = store.ttsVoice || "female";
  const rate = store.ttsRate || "normal";

  loadStaticManifest().then((manifest) => {
    const staticUrl = voice === "female" ? manifest[cleanText] : undefined;
    if (staticUrl) {
      fetchUrlBuffer(`static|${staticUrl}`, staticUrl, 3000).catch(() => {});
    } else {
      const apiUrl = `/api/tts?text=${encodeURIComponent(cleanText)}&lang=${lang}&voice=${voice}&rate=${rate}`;
      fetchUrlBuffer(`api|${lang}|${voice}|${rate}|${cleanText}`, apiUrl, 5000).catch(() => {});
    }
  });
}

export function playTTS(
  text: string,
  lang = "km",
  options?: { voice?: "female" | "male"; rate?: "normal" | "slow" }
): Promise<void> {
  const cleanText = normalizeKhmerText(text);
  if (!cleanText) return Promise.resolve();

  const store = useStore.getState();
  const voice = options?.voice || store.ttsVoice || "female";
  const rate = options?.rate || store.ttsRate || "normal";

  return new Promise((resolve) => {
    stopCurrentPlayback();

    const tryStaticInstant = async (): Promise<boolean> => {
      if (voice !== "female") return false;
      const manifest = await loadStaticManifest();
      const staticUrl = manifest[cleanText];
      if (!staticUrl) return false;
      const buffer = await fetchUrlBuffer(`static|${staticUrl}`, staticUrl, 3000);
      if (!buffer) return false;
      // Adjust playbackRate directly in Web Audio API for instant Normal/Slow switching
      return await playBoostedArrayBuffer(buffer, rate === "slow" ? 0.78 : 1.04);
    };

    const tryServerTTS = async (): Promise<boolean> => {
      const apiUrl = `/api/tts?text=${encodeURIComponent(cleanText)}&lang=${lang}&voice=${voice}&rate=${rate}`;
      const buffer = await fetchUrlBuffer(`api|${lang}|${voice}|${rate}|${cleanText}`, apiUrl, 5000);
      if (!buffer) return false;
      return await playBoostedArrayBuffer(buffer, 1.0);
    };

    const tryResponsiveVoice = (): Promise<boolean> => {
      return new Promise((res) => {
        const rv = (window as unknown as { responsiveVoice?: any }).responsiveVoice;
        if (!rv) return res(false);
        const timeout = setTimeout(() => res(false), 5000);
        try {
          rv.speak(cleanText, voice === "male" ? "Khmer Male" : "Khmer Female", {
            volume: 1,
            rate: rate === "slow" ? 0.78 : 1.0,
            onend: () => {
              clearTimeout(timeout);
              res(true);
            },
            onerror: () => {
              clearTimeout(timeout);
              res(false);
            },
          });
        } catch {
          clearTimeout(timeout);
          res(false);
        }
      });
    };

    const tryWebSpeech = (): Promise<boolean> => {
      return new Promise((res) => {
        if (typeof window === "undefined" || !window.speechSynthesis) return res(false);
        const ut = new SpeechSynthesisUtterance(cleanText);
        ut.lang = "km-KH";
        ut.volume = 1;
        ut.rate = rate === "slow" ? 0.75 : 0.96;
        const voices = window.speechSynthesis.getVoices();
        const v = voices.find(
          (item) => item.lang.includes("km") || item.name.toLowerCase().includes("khmer")
        );
        if (v) {
          ut.voice = v;
          ut.lang = v.lang;
        }
        ut.onend = () => res(true);
        ut.onerror = () => res(false);
        window.speechSynthesis.speak(ut);
      });
    };

    (async () => {
      try {
        // 1. Instant local/CDN static MP3 (< 15ms, 0 server lag!)
        if (await tryStaticInstant()) return;
        // 2. Live warm Edge Neural TTS / Google TTS proxy (for stories, custom text, male voice)
        if (await tryServerTTS()) return;
        // 3. Client fallbacks
        if (await tryResponsiveVoice()) return;
        await tryWebSpeech();
      } catch (err) {
        console.error("TTS playback error:", err);
      } finally {
        resolve();
      }
    })();
  });
}

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
