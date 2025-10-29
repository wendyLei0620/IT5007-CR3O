import express from 'express';
import cors from 'cors';
import routs from './routes/index.js';

const app = express();


app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use('/api', routs);

app.get('/health', (_req, res) => res.json({
    ok: true
}));

export default app;