import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { retrieveKnowledge, ingestKnowledgeDocument } from '../services/rag/ragService.js';

const router = express.Router();
router.use(authenticate);

router.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.status(400).json({ error: 'Query parameter q is required.' });
    const category = req.query.category ? String(req.query.category) : null;
    const results = await retrieveKnowledge(q, { category, limit: 6 });
    res.json({ results });
  } catch (err) {
    next(err);
  }
});

router.post('/ingest', async (req, res, next) => {
  try {
    const { category = 'dietary_guideline', title, content, metadata } = req.body;
    if (!title || !content || !metadata?.sourceName) {
      return res.status(400).json({ error: 'title, content, and metadata.sourceName are required.' });
    }
    const docs = await ingestKnowledgeDocument({ category, title, content, metadata });
    res.status(201).json({ chunksCreated: docs.length });
  } catch (err) {
    next(err);
  }
});

export default router;
