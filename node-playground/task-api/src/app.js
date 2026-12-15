import express from 'express';
import healthRouter from './routes/health.js';
import router from './routes/tasks.js';

const app = express();

app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        console.log(`${req.method} ${req.path} - ${Date.now() - start}ms`);
    });
    next();
});

app.use('/health', healthRouter);
app.use('/api/tasks', router);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((err, req, res, next) => {
    const status = Number.isSafeInteger(err.status) && err.status >= 400 && err.status < 500
        ? err.status
        : 500;
    
    if (status === 500) console.error(err);
    res.status(status).json({
        error: status < 500 ? err.message : 'Internal server error'
    });
});

export default app;