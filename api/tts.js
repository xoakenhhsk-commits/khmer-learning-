// Vercel Serverless Function: Fast, Free, Loud Khmer Neural TTS
// Optimizations: Warm persistent Edge TTS client + in-memory audio cache + snappy speaking rate (+8%)

import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const VOICE_MAP = {
  female: 'km-KH-SreymomNeural',
  male: 'km-KH-PisethNeural',
};

// Server-side in-memory cache (survives across warm serverless invocations)
const serverAudioCache = new Map();
const MAX_CACHE_ITEMS = 300;

// Persistent warm MsEdgeTTS clients per voice to avoid repeated WebSocket handshakes
const warmClients = new Map();

async function getWarmClient(voiceKey) {
  const voice = VOICE_MAP[voiceKey] || VOICE_MAP.female;
  let client = warmClients.get(voice);
  if (!client) {
    client = new MsEdgeTTS();
    await client.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    warmClients.set(voice, client);
  }
  return client;
}

function normalizeKhmerTTS(raw) {
  let text = String(raw || '').trim();
  if (!text) return '';
  if (text.includes('◌')) text = text.replace(/◌/g, 'អ');
  if (/^[\u17B6-\u17D3]/.test(text)) text = 'អ' + text;
  return text;
}

async function synthesizeEdgeTTS(text, voiceKey = 'female', rateMode = 'normal') {
  const voice = VOICE_MAP[voiceKey] || VOICE_MAP.female;
  const rate = rateMode === 'slow' ? '-18%' : '+8%';

  const runWithClient = async (client) => {
    const { audioStream } = client.toStream(text, {
      rate,
      volume: '+35%',
    });
    const chunks = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const buffer = Buffer.concat(chunks);
    if (buffer.length < 200) throw new Error('Empty Edge TTS audio');
    return buffer;
  };

  try {
    const client = await getWarmClient(voiceKey);
    return await runWithClient(client);
  } catch {
    // Reconnect once if warm WebSocket closed
    warmClients.delete(voice);
    const fresh = await getWarmClient(voiceKey);
    return await runWithClient(fresh);
  }
}

async function synthesizeGoogleTTS(text, lang = 'km') {
  const encoded = encodeURIComponent(text);
  const urls = [
    `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=${lang}&client=gtx`,
    `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=${lang}&client=tw-ob`,
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
          Referer: 'https://translate.google.com/',
        },
      });
      if (response.ok) {
        const ab = await response.arrayBuffer();
        if (ab.byteLength > 200) return Buffer.from(ab);
      }
    } catch {
      // try next URL
    }
  }
  throw new Error('Google TTS unavailable');
}

export default async function handler(req, res) {
  const { text, lang = 'km', voice = 'female', rate = 'normal' } = req.query;

  const cleanText = normalizeKhmerTTS(text);
  if (!cleanText) {
    return res.status(400).json({ error: 'Missing text parameter' });
  }

  const cacheKey = `${lang}|${voice}|${rate}|${cleanText}`;
  const cached = serverAudioCache.get(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', cached.byteLength);
    res.setHeader('X-TTS-Provider', 'edge-cache');
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.send(cached);
  }

  let audioBuffer = null;
  let provider = 'edge';

  try {
    audioBuffer = await synthesizeEdgeTTS(cleanText, voice, rate);
  } catch (edgeErr) {
    console.warn('Edge TTS failed, falling back to Google TTS:', edgeErr?.message);
    provider = 'google';
    try {
      audioBuffer = await synthesizeGoogleTTS(cleanText, lang);
    } catch (googleErr) {
      console.error('All TTS providers failed:', googleErr?.message);
      return res.status(502).json({ error: 'Khmer TTS unavailable' });
    }
  }

  if (serverAudioCache.size >= MAX_CACHE_ITEMS) {
    const firstKey = serverAudioCache.keys().next().value;
    if (firstKey) serverAudioCache.delete(firstKey);
  }
  serverAudioCache.set(cacheKey, audioBuffer);

  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Content-Length', audioBuffer.byteLength);
  res.setHeader('X-TTS-Provider', provider);
  res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
  res.setHeader('Access-Control-Allow-Origin', '*');

  return res.send(audioBuffer);
}
