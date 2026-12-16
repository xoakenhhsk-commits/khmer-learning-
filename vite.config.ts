import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const VOICE_MAP: Record<string, string> = {
  female: 'km-KH-SreymomNeural',
  male: 'km-KH-PisethNeural',
};

const devAudioCache = new Map<string, Buffer>();
const warmDevClients = new Map<string, MsEdgeTTS>();
const localSepayPayments = new Map<
  string,
  {
    code: string;
    status: string;
    amount: number;
    gateway: string;
    paidAt: string;
    thankYouMessage: string;
  }
>();

async function getWarmDevClient(voiceKey: string): Promise<MsEdgeTTS> {
  const voice = VOICE_MAP[voiceKey] || VOICE_MAP.female;
  let client = warmDevClients.get(voice);
  if (!client) {
    client = new MsEdgeTTS();
    await client.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    warmDevClients.set(voice, client);
  }
  return client;
}

function normalizeKhmerTTS(raw: string): string {
  let text = String(raw || '').trim();
  if (!text) return '';
  if (text.includes('◌')) text = text.replace(/◌/g, 'អ');
  if (/^[\u17B6-\u17D3]/.test(text)) text = 'អ' + text;
  return text;
}

async function synthEdgeFast(text: string, voiceKey: string, rateMode: string): Promise<Buffer> {
  const voice = VOICE_MAP[voiceKey] || VOICE_MAP.female;
  const rate = rateMode === 'slow' ? '-18%' : '+8%';

  const run = async (client: MsEdgeTTS) => {
    const { audioStream } = client.toStream(text, { rate, volume: '+35%' });
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const buf = Buffer.concat(chunks);
    if (buf.length < 200) throw new Error('Empty audio');
    return buf;
  };

  try {
    return await run(await getWarmDevClient(voiceKey));
  } catch {
    warmDevClients.delete(voice);
    return await run(await getWarmDevClient(voiceKey));
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'khmer-local-api',
      configureServer(server) {
        // Pre-warm default female Khmer voice in background on dev server startup
        getWarmDevClient('female').catch(() => {});

        server.middlewares.use(async (req, res, next) => {
          // Local SePay Webhook simulator (works 100% offline/local without ngrok!)
          if (req.url?.startsWith('/api/sepay-webhook') && req.method === 'POST') {
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', () => {
              try {
                const payload = JSON.parse(body || '{}');
                const raw = [payload.code, payload.content, payload.description]
                  .filter(Boolean)
                  .join(' ')
                  .toUpperCase();
                const match = raw.match(/KHL[A-Z0-9]{4,12}/);
                const code = match ? match[0] : '';
                const amount = Number(payload.transferAmount || 0);
                const thankYouMessage = 'Cảm ơn bạn rất nhiều, chúc bạn 1 ngày tốt lành';
                if (code && amount > 0) {
                  localSepayPayments.set(code, {
                    code,
                    status: 'paid',
                    amount,
                    gateway: String(payload.gateway || 'SePay Local Test'),
                    paidAt: new Date().toISOString(),
                    thankYouMessage,
                  });
                }
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: true, paymentCode: code, amount, message: thankYouMessage }));
              } catch (err: any) {
                res.statusCode = 400;
                res.end(JSON.stringify({ success: false, error: err?.message || 'Invalid JSON' }));
              }
            });
            return;
          }

          if (req.url?.startsWith('/api/sepay-status') && req.method === 'GET') {
            const url = new URL(req.url, 'http://localhost');
            const code = (url.searchParams.get('code') || '').toUpperCase();
            const record = localSepayPayments.get(code) || null;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ paid: Boolean(record), record }));
            return;
          }

          if (req.url?.startsWith('/api/tts') && req.method === 'GET') {
            try {
              const url = new URL(req.url, 'http://localhost');
              const cleanText = normalizeKhmerTTS(url.searchParams.get('text') || '');
              const lang = url.searchParams.get('lang') || 'km';
              const voiceKey = url.searchParams.get('voice') || 'female';
              const rateMode = url.searchParams.get('rate') || 'normal';

              if (!cleanText) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Missing text' }));
                return;
              }

              const cacheKey = `${lang}|${voiceKey}|${rateMode}|${cleanText}`;
              const cached = devAudioCache.get(cacheKey);
              if (cached) {
                res.setHeader('Content-Type', 'audio/mpeg');
                res.setHeader('Content-Length', String(cached.byteLength));
                res.setHeader('X-TTS-Provider', 'edge-cache');
                res.setHeader('Cache-Control', 'public, max-age=86400');
                res.end(cached);
                return;
              }

              let audioBuffer: Buffer | null = null;
              let provider = 'edge';

              try {
                audioBuffer = await synthEdgeFast(cleanText, voiceKey, rateMode);
              } catch {
                // fallback to Google TTS
              }

              if (!audioBuffer) {
                provider = 'google';
                const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(cleanText)}&tl=${lang}&client=gtx`;
                const gRes = await fetch(gUrl, {
                  headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    Referer: 'https://translate.google.com/',
                  },
                });
                if (gRes.ok) audioBuffer = Buffer.from(await gRes.arrayBuffer());
              }

              if (!audioBuffer) {
                res.statusCode = 502;
                res.end(JSON.stringify({ error: 'TTS unavailable' }));
                return;
              }

              if (devAudioCache.size > 300) {
                const firstKey = devAudioCache.keys().next().value;
                if (firstKey) devAudioCache.delete(firstKey);
              }
              devAudioCache.set(cacheKey, audioBuffer);

              res.setHeader('Content-Type', 'audio/mpeg');
              res.setHeader('Content-Length', String(audioBuffer.byteLength));
              res.setHeader('X-TTS-Provider', provider);
              res.setHeader('Cache-Control', 'public, max-age=86400');
              res.end(audioBuffer);
              return;
            } catch (err: any) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err?.message || 'TTS error' }));
              return;
            }
          }

          if (req.url === '/api/admin/save' && req.method === 'POST') {
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', () => {
              try {
                const { items, lessonId, newLesson } = JSON.parse(body);
                const dataPath = path.join(process.cwd(), "src", "lib", "data.ts");
                let fileContent = fs.readFileSync(dataPath, "utf-8");
                let targetLessonId = lessonId;

                if (newLesson && !lessonId) {
                  const lessonsMarker = "export const LESSONS = [";
                  const newLessonId = `l_ocr_${Date.now()}`;
                  targetLessonId = newLessonId;
                  const newLessonStr = `  {\n    id: "${newLessonId}", title: "${newLesson.title}", titleKh: "${newLesson.titleKh}",\n    description: "${newLesson.description || 'Bài học mới từ OCR'}",\n    level: 1, xpReward: 20, order: 10, isLocked: false, categoryId: "${newLesson.categoryId || '1'}",\n    imageUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400",\n  },\n`;
                  fileContent = fileContent.replace(lessonsMarker, lessonsMarker + "\n" + newLessonStr);
                }

                const vocabToAdd = items.filter((item: any) => {
                  if (item.type !== "vocab") return false;
                  const searchPattern = new RegExp(`lessonId:\\s*["']${targetLessonId}["'].*khmerWord:\\s*["']${item.khmerWord}["']`, 'i');
                  return !searchPattern.test(fileContent);
                });

                const skippedCount = items.filter((i: any) => i.type === 'vocab').length - vocabToAdd.length;

                if (vocabToAdd.length > 0) {
                  const vocabMarker = "export const VOCABULARY: VocabItem[] = [";
                  if (fileContent.includes(vocabMarker)) {
                    let newItemsStr = `\n  // --- MỚI THÊM TỪ OCR CHO LESSON: ${targetLessonId} (Đã lọc trùng) ---\n`;
                    vocabToAdd.forEach((item: any, i: number) => {
                      const newId = `v_ocr_${Date.now()}_${i}`;
                      newItemsStr += `  { id: "${newId}", lessonId: "${targetLessonId}", khmerWord: "${item.khmerWord}", phoneticVi: "${item.phoneticVi}", meaningVi: "${item.meaningVi}", difficulty: 2 },\n`;
                    });
                    newItemsStr += "  // ----------------------\n";
                    fileContent = fileContent.replace(vocabMarker, vocabMarker + newItemsStr);
                  }
                }

                fs.writeFileSync(dataPath, fileContent, "utf-8");
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: true, added: vocabToAdd.length, skipped: skippedCount, lessonId: targetLessonId }));
              } catch (error: any) {
                res.statusCode = 500;
                res.end(JSON.stringify({ success: false, error: error.message }));
              }
            });
            return;
          }
          next();
        });
      }
    }
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
