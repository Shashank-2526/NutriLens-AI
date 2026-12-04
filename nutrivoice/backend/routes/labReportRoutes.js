import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { uploadDocument } from '../middleware/upload.js';
import { LabReport } from '../models/LabReport.js';
import { extractTextFromLabFile, parseLabReportText } from '../services/lab-analysis/labAnalyzer.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const reports = await LabReport.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(15).lean();
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/upload',
  (req, _res, next) => {
    req.uploadFolder = 'labs';
    next();
  },
  uploadDocument.single('report'),
  async (req, res, next) => {
    try {
      let extractedText = req.body.rawText || '';
      if (req.file) {
        extractedText = await extractTextFromLabFile(req.file.path, req.file.mimetype);
      }

      if (!extractedText.trim()) {
        return res.status(400).json({ error: 'Upload a lab report PDF/image or provide rawText.' });
      }

      const parameters = parseLabReportText(extractedText);
      const flagged = parameters.filter((p) => p.flag === 'high' || p.flag === 'low');

      const summary = parameters.length
        ? `Extracted ${parameters.length} biomarker(s), with ${flagged.length} outside general adult reference intervals. Always confirm against your laboratory's printed range and consult a qualified clinician.`
        : 'No standard biomarker values were automatically matched. Please review the report manually or upload a clearer scan.';

      const report = await LabReport.create({
        userId: req.user._id,
        title: req.body.title || 'Laboratory Report',
        fileName: req.file?.originalname || 'manual-text.txt',
        mimeType: req.file?.mimetype || 'text/plain',
        storagePath: req.file?.path || 'inline',
        extractedText,
        parameters,
        aiEducationalSummary: summary,
        status: parameters.length ? 'processed' : 'needs_review',
      });

      res.status(201).json({
        report: {
          _id: report._id,
          title: report.title,
          fileName: report.fileName,
          parameters: report.parameters,
          aiEducationalSummary: report.aiEducationalSummary,
          disclaimer: report.disclaimer,
          status: report.status,
          createdAt: report.createdAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    await LabReport.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
