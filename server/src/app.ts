import express from 'express';
import routs from './routes/index.js';

const app = express();

app.use(express.json());
app.use('/api', routs);

app.get('/health', (_req, res) => res.json({
    ok: true
}));

export default app;