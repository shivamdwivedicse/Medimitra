import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  analyzeRecordsOnServer,
  createGeminiClient,
} from './server/geminiHandler.ts';
import {
  ALLOWED_MIME_TYPES,
  MAX_FILES,
  MAX_FILE_SIZE_BYTES,
  MAX_NOTES_LENGTH,
} from './src/utils/constants.ts';
import { sanitizeText } from './src/utils/sanitize.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const requestSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string().min(1).max(200),
        mimeType: z.enum([
          ALLOWED_MIME_TYPES[0],
          ALLOWED_MIME_TYPES[1],
          ALLOWED_MIME_TYPES[2],
          ALLOWED_MIME_TYPES[3],
        ]),
        data: z.string().min(1),
      }),
    )
    .max(MAX_FILES)
    .default([]),
  notes: z.string().max(MAX_NOTES_LENGTH).default(''),
  language: z.enum(['en', 'hi']).default('en'),
});

function estimateBase64Bytes(base64: string): number {
  const cleaned = base64.replace(/\s+/g, '');
  return Math.floor((cleaned.length * 3) / 4);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '35mb' }));

  app.post('/api/analyze', async (req: Request, res: Response) => {
    const parsedBody = requestSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        error:
          'Invalid request data. Please check your uploaded files and notes.',
      });
      return;
    }

    const { files, notes, language } = parsedBody.data;
    const cleanedNotes = sanitizeText(notes, MAX_NOTES_LENGTH);

    if (files.length === 0 && cleanedNotes.length === 0) {
      res.status(400).json({
        error: 'Please upload at least one file or enter your medical notes.',
      });
      return;
    }

    for (const file of files) {
      if (estimateBase64Bytes(file.data) > MAX_FILE_SIZE_BYTES) {
        res.status(400).json({
          error: `File "${sanitizeText(file.name, 80)}" exceeds the 5 MB size limit.`,
        });
        return;
      }
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const client = createGeminiClient(apiKey);
      const report = await analyzeRecordsOnServer({
        files,
        notes: cleanedNotes,
        language,
        client,
      });
      res.status(200).json(report);
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('[MediMitra] /api/analyze error:', err);
      }
      const message =
        err instanceof Error &&
        (err.message.includes('Invalid medical report') ||
          err.message.includes('Malformed') ||
          err.message.includes('Empty response'))
          ? 'Could not verify the extracted medical report safely. Please try again with clearer images or notes.'
          : 'Unable to analyze medical records right now. Please try again shortly.';
      res.status(502).json({ error: message });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`MediMitra server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start MediMitra server:', error);
  process.exit(1);
});
