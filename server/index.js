import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { z } from 'zod';

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || '';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const ORIGIN_VERIFY_SECRET = process.env.ORIGIN_VERIFY_SECRET || '';

const feedbackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, minlength: 5, maxlength: 1000 },
  },
  { timestamps: true }
);
const Feedback = mongoose.model('Feedback', feedbackSchema);

const inputSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email').max(120),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(1000),
});

const app = express();
app.set('trust proxy', 1); // CloudFront forwards client IP in X-Forwarded-For
app.use(helmet());

if (ORIGIN_VERIFY_SECRET) {
  app.use((req, res, next) => {
    if (req.get('x-origin-verify') !== ORIGIN_VERIFY_SECRET) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  });
}

app.use(cors({ origin: CORS_ORIGIN.split(',').map((o) => o.trim()) }));
app.use(express.json({ limit: '16kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 60 }));

app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({
    ok: true,
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.get('/api/forms', async (_req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');
    const items = await Feedback.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

app.post('/api/forms', async (req, res, next) => {
  try {
    const parsed = inputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid input',
      });
    }
    const item = await Feedback.create(parsed.data);
    return res.status(201).json({ item });
  } catch (err) {
    return next(err);
  }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in server/.env');
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('Connected to MongoDB Atlas');
    app.listen(PORT, '0.0.0.0', () => console.log(`API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed:', err);
    process.exit(1);
  });
