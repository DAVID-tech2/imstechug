import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import crypto from 'node:crypto';
import admin from 'firebase-admin';
import { answerAssistantMessage, getCatalogCount } from './rag.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);

let firestoreDb = null;
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const cred = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({ credential: admin.credential.cert(cred) });
    firestoreDb = admin.firestore();
    console.log('[Firebase Admin] Initialized from FIREBASE_SERVICE_ACCOUNT_JSON');
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({ credential: admin.credential.applicationDefault() });
    firestoreDb = admin.firestore();
    console.log('[Firebase Admin] Initialized from GOOGLE_APPLICATION_CREDENTIALS');
  } else {
    console.log('[Firebase Admin] Not configured yet; RAG using fallback catalog.');
  }
} catch (err) {
  console.warn('[Firebase Admin] Init skipped:', err.message);
}

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN
      ? process.env.FRONTEND_ORIGIN.split(',').map((s) => s.trim())
      : true,
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    ok: true,
    service: 'imstechug-api',
    status: 'live',
    health: '/api/health',
    catalogItems: getCatalogCount(),
    firestoreConnected: Boolean(firestoreDb),
    aiConfigured: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      groq: Boolean(process.env.GROQ_API_KEY)
    },
    imagekitConfigured: Boolean(process.env.IMAGEKIT_PUBLIC_KEY && process.env.IMAGEKIT_PRIVATE_KEY)
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'imstechug-api',
    catalogItems: getCatalogCount(),
    firestoreConnected: Boolean(firestoreDb),
    timestamp: new Date().toISOString()
  });
});

// RAG AI Assistant (Gemini primary -> Groq fallback -> Local)
app.post('/api/assistant/chat', async (req, res) => {
  try {
    const { message, history } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }
    const result = await answerAssistantMessage(message.slice(0, 1000), history, firestoreDb);
    res.json(result);
  } catch (err) {
    console.error('[Assistant Error]', err);
    res.status(500).json({ error: 'Assistant temporarily unavailable.' });
  }
});

// ImageKit signed upload authentication
app.get('/api/media/imagekit-auth', (req, res) => {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/gnl3sp2hb';
  if (!privateKey || !publicKey) {
    return res.status(503).json({
      error: 'IMAGEKIT_PRIVATE_KEY or IMAGEKIT_PUBLIC_KEY is not configured on the backend.'
    });
  }
  const token = req.query.token ? String(req.query.token) : crypto.randomUUID();
  const expire = req.query.expire ? Number(req.query.expire) : Math.floor(Date.now() / 1000) + 1800;
  const signature = crypto
    .createHmac('sha1', privateKey)
    .update(`${token}${expire}`)
    .digest('hex');

  res.json({ token, expire, signature, publicKey, urlEndpoint });
});

app.listen(PORT, () => {
  console.log(`IMSTECH API listening on port ${PORT}`);
});
