import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { env } from '../config/env.js';

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const sub = req.uploadFolder || 'general';
    const target = path.resolve(env.uploadDir, sub);
    ensureDir(target);
    cb(null, target);
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safeName}`);
  },
});

const ALLOWED_IMAGE_AND_PDF = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const ALLOWED_AUDIO = new Set([
  'audio/webm',
  'audio/wav',
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/ogg',
  'audio/x-m4a',
]);

export const uploadDocument = multer({
  storage,
  limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_AND_PDF.has(file.mimetype)) return cb(null, true);
    cb(new Error('Unsupported file type. Allowed: JPEG, PNG, WEBP, PDF.'));
  },
});

export const uploadAudio = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_AUDIO.has(file.mimetype) || file.mimetype.startsWith('audio/')) {
      return cb(null, true);
    }
    cb(new Error('Unsupported audio format.'));
  },
});
