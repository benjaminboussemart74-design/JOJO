import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { joRouter } from './routes/jo';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/jo', joRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 API Journal Officiel running on http://localhost:${PORT}`);
});
