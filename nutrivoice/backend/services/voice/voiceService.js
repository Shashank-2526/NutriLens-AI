import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import OpenAI from 'openai';
import { env } from '../../config/env.js';

const execFileAsync = promisify(execFile);

let openaiClient = null;
function getOpenAI() {
  if (!env.openaiApiKey) return null;
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: env.openaiApiKey });
  }
  return openaiClient;
}

const NEURAL_VOICES = {
  kn: 'kn-IN-SapnaNeural',
  hi: 'hi-IN-SwaraNeural',
  en: 'en-IN-NeerjaNeural',
};

const ttsCache = new Map();

/**
 * Transcribe audio using OpenAI Whisper API, or local Whisper repo if configured.
 */
export async function transcribeAudio(filePath, languageHint = '') {
  const client = getOpenAI();
  if (client) {
    const transcription = await client.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: 'whisper-1',
      ...(languageHint ? { language: languageHint } : {}),
    });
    return {
      text: transcription.text || '',
      provider: 'openai-whisper-api',
      language: languageHint || 'auto',
    };
  }

  if (env.localWhisperEnabled && env.localWhisperPython) {
    const script = `import whisper, json, sys; model = whisper.load_model("${env.localWhisperModel}"); res = model.transcribe(sys.argv[1]); print(json.dumps({"text": res.get("text","").strip(), "language": res.get("language","en")}))`;
    const { stdout } = await execFileAsync(env.localWhisperPython, ['-c', script, filePath], { timeout: 120000 });
    const parsed = JSON.parse(stdout.trim());
    return {
      text: parsed.text || '',
      provider: 'local-openai-whisper',
      language: parsed.language || 'en',
    };
  }

  throw new Error('Speech-to-text requires OPENAI_API_KEY or LOCAL_WHISPER_ENABLED=true.');
}

/**
 * Synthesize natural neural speech in Kannada (kn-IN-SapnaNeural), Hindi (hi-IN-SwaraNeural),
 * or English (en-IN-NeerjaNeural) using edge-tts, or OpenAI TTS if configured.
 */
export async function synthesizeSpeech(text, language = 'kn') {
  const cleanText = String(text || '').trim().slice(0, 3000);
  if (!cleanText) return null;

  const cacheKey = `${language}:${cleanText}`;
  if (ttsCache.has(cacheKey)) {
    return ttsCache.get(cacheKey);
  }

  if (env.localWhisperPython) {
    const voice = NEURAL_VOICES[language] || NEURAL_VOICES.kn;
    const outFile = path.join(os.tmpdir(), `nutrivoice-tts-${Date.now()}-${Math.random().toString(36).slice(2)}.mp3`);
    const script = `import asyncio, sys, edge_tts\nasync def main():\n    c = edge_tts.Communicate(sys.argv[1], sys.argv[2], rate="+10%")\n    await c.save(sys.argv[3])\nasyncio.run(main())`;
    try {
      await execFileAsync(env.localWhisperPython, ['-c', script, cleanText, voice, outFile], { timeout: 25000 });
      const buffer = fs.readFileSync(outFile);
      fs.unlink(outFile, () => {});
      if (ttsCache.size >= 50) {
        ttsCache.delete(ttsCache.keys().next().value);
      }
      ttsCache.set(cacheKey, buffer);
      return buffer;
    } catch {
      fs.unlink(outFile, () => {});
    }
  }

  const client = getOpenAI();
  if (!client) return null;
  const mp3 = await client.audio.speech.create({
    model: env.openaiTtsModel,
    voice: env.openaiTtsVoice,
    input: cleanText,
  });
  return Buffer.from(await mp3.arrayBuffer());
}
