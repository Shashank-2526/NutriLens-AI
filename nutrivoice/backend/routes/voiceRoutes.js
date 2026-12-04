import express from 'express';
import fs from 'fs';
import { uploadAudio } from '../middleware/upload.js';
import { transcribeAudio, synthesizeSpeech } from '../services/voice/voiceService.js';

const router = express.Router();

router.post(
  '/transcribe',
  (req, _res, next) => {
    req.uploadFolder = 'audio';
    next();
  },
  uploadAudio.single('audio'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Audio file is required.' });
      }
      const languageHint = req.body.language || '';
      const result = await transcribeAudio(req.file.path, languageHint);
      fs.unlink(req.file.path, () => {});
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.post('/speak', async (req, res, next) => {
  try {
    const { text, language = 'hi' } = req.body;
    if (!text) return res.status(400).json({ error: 'text is required.' });
    const audioBuffer = await synthesizeSpeech(text, language);
    if (!audioBuffer) {
      return res.status(503).json({
        error: 'Neural TTS unavailable; use browser Web Speech synthesis.',
      });
    }
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
    });
    res.send(audioBuffer);
  } catch (err) {
    next(err);
  }
});

export default router;
