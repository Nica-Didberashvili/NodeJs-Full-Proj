import express from 'express';
import { randomUUID } from 'node:crypto';

const app = express();
app.use(express.json({ limit: '100kb' }));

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

app.post('/api/tasks', (req, res) => {
    const title = req.body?.title;
    const priority = req.body?.priority;

    if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ error: 'Title is required' });
    }
    if (priority !== undefined && !['low', 'medium', 'high'].includes(priority)) {
        return res.status(400).json({ error: 'priority must be low, medium, or high' });
    }

    const task = {
        id: randomUUID(),
        title: title.trim(),
        priority: priority ?? 'medium',
        completed: false,
    };

    tasks.push(task);
    res.status(201).location(`/api/tasks/${task.id}`).json(task);
});

app.patch('/api/tasks/:id', (req, res) => {
    const task = tasks.find(t => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
    }

    if ('title' in req.body) {
        if (typeof req.body.title !== 'string' || !req.body.title.trim()) {
            return res.status(400).json({ error: 'title must be a non-empty string' });
        }
        task.title = req.body.title.trim();
    }

    if ('completed' in req.body) {
        if (typeof req.body.completed !== 'boolean') {
            return res.status(400).json({ error: 'completed must be boolean' });
        }
        task.completed = req.body.completed;
    } 

    if ('priority' in req.body) {
        if (!['low', 'medium', 'high'].includes(req.body.priority)) {
            return res.status(400).json({ error: 'priority must be low, medium, or high' });
        }
        task.priority = req.body.priority;
    }

    res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
    const index = tasks.findIndex(t => t.id === req.params.id);

    if (index === -1) return res.status(404).json({ error: 'Task not found' });

    tasks.splice(index, 1);
    res.sendStatus(204);
});

export default app;