import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Minimal security headers suitable for iframe embedding in preview environments
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple sliding-window in-memory rate limiter per IP
interface RateBucket {
  count: number;
  resetAt: number;
}
const chatRateBuckets = new Map<string, RateBucket>();
const contactRateBuckets = new Map<string, RateBucket>();

function isRateLimited(
  buckets: Map<string, RateBucket>,
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (bucket.count >= maxRequests) {
    return true;
  }
  bucket.count += 1;
  return false;
}

// Cleanup stale buckets periodically
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of chatRateBuckets.entries()) {
    if (now > v.resetAt) chatRateBuckets.delete(k);
  }
  for (const [k, v] of contactRateBuckets.entries()) {
    if (now > v.resetAt) contactRateBuckets.delete(k);
  }
}, 60_000).unref();

// Allowed modes and languages
const VALID_MODES = new Set(['general', 'code', 'document', 'multilingual']);
const VALID_LANGUAGES = new Set([
  'Auto',
  'English',
  'Hindi',
  'Tamil',
  'Telugu',
  'Spanish',
  'French',
  'Arabic',
  'Japanese',
  'Mandarin',
]);

function buildSystemInstruction(mode: string, language: string): string {
  const base = [
    'You are TREVORA Chat, the conversational assistant prototype developed by TREVORA AI — an independent AI research and technology initiative built with open principles, safety rigor, and zero-budget accessibility.',
    'Honesty rules: Never claim to be a proprietary frontier model trained by TREVORA AI. If asked what powers this prototype, honestly state that TREVORA Chat currently runs through a server-side hosted model gateway (gemini-helium) while native TREVORA small language models remain in research and early development.',
    'Safety rules: Refuse harmful, illegal, or deceptive instructions calmly and plainly. Do not fabricate citations, benchmark scores, URLs, or capabilities.',
    'Formatting: Use clear Markdown structure with concise headings, bullet lists, and properly tagged fenced code blocks when writing code.',
  ];

  if (mode === 'code') {
    base.push(
      'Current mode: TREVORA Code. Focus on clean, correct, idiomatic code with brief explanations, edge-case checks, and mobile/Termux-friendly notes when relevant (e.g., Python, JS/TS, HTML/CSS, Bash).'
    );
  } else if (mode === 'document') {
    base.push(
      'Current mode: Document Assistant. Analyze, summarize, extract key points, check clarity, or answer questions strictly grounded in any document context provided by the user. Clearly state when the document does not contain the requested answer.'
    );
  } else if (mode === 'multilingual') {
    base.push(
      'Current mode: Multilingual Assistant. Respond naturally, accurately, and culturally appropriately in the requested or detected language, preserving technical accuracy and code syntax.'
    );
  }

  if (language && language !== 'Auto') {
    base.push(`Preferred response language: ${language}. Unless the user explicitly asks for another language, write your explanation in ${language}.`);
  }

  return base.join('\n\n');
}

// Health check endpoint (used by Developer API interactive tester)
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'TREVORA AI API Gateway',
    chatModel: MODEL_NAME,
    configured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0),
    storageMode: 'stateless (store: false)',
    endpoints: ['/api/health', '/api/chat', '/api/contact'],
    timestamp: new Date().toISOString(),
  });
});

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

function classifyGeminiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const statusMatch =
    (err as { status?: number; statusCode?: number } | null)?.status ??
    (err as { statusCode?: number } | null)?.statusCode;

  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
    return {
      status: 503,
      code: 'MISSING_API_KEY',
      message:
        'Server API key is not configured. Please check your key in the Settings > Secrets panel and restart the server.',
    };
  }

  if (
    statusMatch === 400 ||
    raw.includes('API_KEY_INVALID') ||
    raw.toLowerCase().includes('api key not valid')
  ) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message:
        'The configured API key was rejected by the upstream service. Please verify it in Settings > Secrets.',
    };
  }

  if (statusMatch === 403 || raw.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message:
        'Access to the hosted model was denied. Verify the API key permissions in Settings > Secrets.',
    };
  }

  if (statusMatch === 429 || raw.includes('RESOURCE_EXHAUSTED') || raw.toLowerCase().includes('quota')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'Free-tier rate limit or quota reached. Please wait a minute before trying again, or switch to a billing-enabled key in Settings > Secrets.',
    };
  }

  if (statusMatch === 404 || raw.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: `The configured model (${MODEL_NAME}) could not be found by the upstream endpoint.`,
    };
  }

  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: 'Unable to reach the AI inference service right now. Please try again shortly.',
  };
}

app.post('/api/chat', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(chatRateBuckets, clientIp, 30, 60_000)) {
    res.status(429).json({
      error: 'Too many chat requests from this connection. Please wait a minute and retry.',
      code: 'LOCAL_RATE_LIMIT',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
    res.status(503).json({
      error:
        'The server-side AI service is not yet configured. Check your API key in Settings > Secrets.',
      code: 'MISSING_API_KEY',
    });
    return;
  }

  const body = req.body ?? {};
  const rawMessages = body.messages;
  const rawMode = typeof body.mode === 'string' && VALID_MODES.has(body.mode) ? body.mode : 'general';
  const rawLang =
    typeof body.language === 'string' && VALID_LANGUAGES.has(body.language) ? body.language : 'Auto';
  const rawDocument =
    typeof body.documentContext === 'string' ? body.documentContext.trim().slice(0, 24_000) : '';
  const rawDocName =
    typeof body.documentName === 'string' ? body.documentName.trim().slice(0, 120) : '';

  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    res.status(400).json({ error: 'A non-empty messages array is required.', code: 'INVALID_INPUT' });
    return;
  }

  const sanitized: IncomingMessage[] = [];
  for (const item of rawMessages.slice(-24)) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
    const content = typeof item.content === 'string' ? item.content.trim().slice(0, 12_000) : '';
    if (!role || !content) continue;
    sanitized.push({ role, content });
  }

  if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
    res.status(400).json({
      error: 'The conversation must end with a non-empty user message.',
      code: 'INVALID_INPUT',
    });
    return;
  }

  // Build stateless input payload for Interactions API
  const systemInstruction = buildSystemInstruction(rawMode, rawLang);
  const lastIdx = sanitized.length - 1;

  const formattedMessages = sanitized.map((msg, idx) => {
    let text = msg.content;
    if (idx === lastIdx && rawDocument) {
      const label = rawDocName ? `Attached document (${rawDocName})` : 'Attached document context';
      text = `[${label}]\n---\n${rawDocument}\n---\n\nUser request:\n${msg.content}`;
    }
    return {
      role: msg.role,
      text,
    };
  });

  // Use plain string for single-turn, or typed step array for multi-turn stateless replay
  const interactionInput =
    formattedMessages.length === 1
      ? formattedMessages[0].text
      : formattedMessages.map((m) =>
          m.role === 'user'
            ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
            : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] }
        );

  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  try {
    const stream = await ai.interactions.create({
      model: MODEL_NAME,
      input: interactionInput as Parameters<typeof ai.interactions.create>[0]['input'],
      system_instruction: systemInstruction,
      stream: true,
      store: false,
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let emittedAny = false;
    for await (const event of stream) {
      if (clientClosed) break;
      if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
        emittedAny = true;
        res.write(`data: ${JSON.stringify({ type: 'delta', text: event.delta.text })}\n\n`);
      }
    }

    if (!clientClosed) {
      if (!emittedAny) {
        res.write(
          `data: ${JSON.stringify({
            type: 'error',
            code: 'EMPTY_RESPONSE',
            error: 'The model returned an empty response. Please rephrase and try again.',
          })}\n\n`
        );
      } else {
        res.write(`data: ${JSON.stringify({ type: 'done', model: MODEL_NAME })}\n\n`);
      }
      res.end();
    }
  } catch (err) {
    console.error('[TREVORA /api/chat error]:', err instanceof Error ? err.message : err);
    const classified = classifyGeminiError(err);

    if (!res.headersSent) {
      res.status(classified.status).json({ error: classified.message, code: classified.code });
    } else if (!clientClosed) {
      res.write(
        `data: ${JSON.stringify({
          type: 'error',
          code: classified.code,
          error: classified.message,
        })}\n\n`
      );
      res.end();
    }
  }
});

// In-memory contact inquiry log (capped ring buffer; no SMTP required in ₹0 prototype)
interface ContactSubmission {
  receiptId: string;
  category: string;
  name: string;
  email: string;
  organization: string;
  message: string;
  receivedAt: string;
}
const recentInquiries: ContactSubmission[] = [];
const VALID_CATEGORIES = new Set([
  'Research Collaboration',
  'Developer API Access',
  'Safety Report',
  'Business & Licensing',
  'General Inquiry',
]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.post('/api/contact', (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(contactRateBuckets, clientIp, 10, 60_000)) {
    res.status(429).json({ error: 'Too many submissions. Please wait a minute before trying again.' });
    return;
  }

  const body = req.body ?? {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const organization = typeof body.organization === 'string' ? body.organization.trim().slice(0, 120) : '';
  const category =
    typeof body.category === 'string' && VALID_CATEGORIES.has(body.category)
      ? body.category
      : 'General Inquiry';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    res.status(400).json({ error: 'Please enter your name (2 to 100 characters).' });
    return;
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 160) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (message.length < 15 || message.length > 3000) {
    res.status(400).json({ error: 'Please provide a message between 15 and 3,000 characters.' });
    return;
  }

  const receiptId = `TRV-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const receivedAt = new Date().toISOString();

  recentInquiries.unshift({
    receiptId,
    category,
    name,
    email,
    organization,
    message,
    receivedAt,
  });
  if (recentInquiries.length > 50) {
    recentInquiries.pop();
  }

  res.status(201).json({
    ok: true,
    receiptId,
    category,
    receivedAt,
    note: 'Inquiry validated and logged in server memory for this prototype session. Connect an email provider or database when deploying publicly.',
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TREVORA AI server listening on http://0.0.0.0:${PORT} (mode: ${isProd ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TREVORA AI server:', err);
  process.exit(1);
});
