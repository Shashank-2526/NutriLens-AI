import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PROVIDER_BASE_URLS = {
  openai: 'https://api.openai.com/v1',
  groq: 'https://api.groq.com/openai/v1',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/openai/',
  openrouter: 'https://openrouter.ai/api/v1',
  ollama: 'http://localhost:11434/v1',
};

const PROVIDER_DEFAULT_MODELS = {
  openai: 'gpt-4o-mini',
  groq: 'llama-3.3-70b-versatile',
  gemini: 'gemini-2.5-flash',
  openrouter: 'meta-llama/llama-3.3-70b-instruct:free',
  ollama: 'llama3.2',
};

const llmProvider = (process.env.LLM_PROVIDER || 'ollama').toLowerCase();

export const env = {
  port: Number(process.env.PORT || 5001),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5174',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nutrivoice',
  jwtSecret: process.env.JWT_SECRET || 'nutrivoice_dev_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  llmProvider,
  llmApiKey: process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || '',
  llmBaseUrl: process.env.LLM_BASE_URL || PROVIDER_BASE_URLS[llmProvider] || PROVIDER_BASE_URLS.openai,
  llmModel: process.env.LLM_MODEL || process.env.OPENAI_CHAT_MODEL || PROVIDER_DEFAULT_MODELS[llmProvider] || 'gpt-4o-mini',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiChatModel: process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini',
  openaiEmbeddingModel: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
  openaiTtsModel: process.env.OPENAI_TTS_MODEL || 'tts-1',
  openaiTtsVoice: process.env.OPENAI_TTS_VOICE || 'alloy',
  localWhisperEnabled: process.env.LOCAL_WHISPER_ENABLED === 'true',
  localWhisperPython: process.env.LOCAL_WHISPER_PYTHON || '',
  localWhisperModel: process.env.LOCAL_WHISPER_MODEL || 'base',
  usdaFdcApiKey: process.env.USDA_FDC_API_KEY || 'DEMO_KEY',
  nutritionixAppId: process.env.NUTRITIONIX_APP_ID || '',
  nutritionixApiKey: process.env.NUTRITIONIX_API_KEY || '',
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB || 10),
  uploadDir: process.env.UPLOAD_DIR || path.resolve(__dirname, '../uploads'),
};
