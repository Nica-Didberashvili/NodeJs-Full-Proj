import express from 'express';
import { randomUUID } from 'node:crypto';
import { validate, createTaskSchema, updateTaskSchema } from './validate.js';

const app = express();

app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        console.log(`${req.method} ${req.path} - ${Date.now() - start}ms`);
    });
    next();
});

const tasks = [];

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/tasks', (req, res) => {
    let results = tasks;

    if (req.query.completed !== undefined) {
        if (req.query.completed !== 'true' && req.query.completed !== 'false') {
            return res.status(400).json({ error: 'completed must be true or false' });
        }
        const wanted = req.query.completed === 'true';
        results = results.filter(t => t.completed === wanted);
    }

    if (req.query.search) {
        const q = req.query.search.toLowerCase();
        results = results.filter(t => t.title.toLowerCase().includes(q));
    }

    res.json(results);
});

app.get('/api/tasks/:id', (req, res) => {
    const task = tasks.find(t => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
});

app.post('/api/tasks', validate(createTaskSchema), (req, res) => {
    const task = { id: randomUUID(), ...req.validated, completed: false };
    tasks.push(task);
    
    res.status(201).location(`/api/tasks/${task.id}`).json(task);
});

app.patch('/api/tasks/:id', validate(updateTaskSchema), (req, res) => {
    const task = tasks.find(t => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found'});

    Object.assign(task, req.validated);
    res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
    const index = tasks.findIndex(t => t.id === req.params.id);

    if (index === -1) return res.status(404).json({ error: 'Task not found' });

    tasks.splice(index, 1);
    res.sendStatus(204);
});

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((err, req, res, next) => {
    const status = Number.isSafeInteger(err.status) && err.status >= 400 && err.status < 500
        ? err.status
        : 500;
    
    if (status === 500) console.error(err);
    res.status(status).json({
        error: status === 500 ? 'Internal server error' : 'Invalid request'
    });
});

export default app;