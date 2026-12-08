import { createServer } from 'node:http';

const products = [
  { id: 1, name: 'Laptop', category: 'electronics' },
  { id: 2, name: 'Book', category: 'media' },
];

function readJsonBody(req, maxBytes = 10_000) {
    return new Promise((resolve, reject) => {
        let raw = '';
        let size = 0;

        req.on('data', chunk => {
            size += chunk.length;
            if (size > maxBytes) {
                reject(new Error('TOO_LARGE'));
                req.pause();
                return;
            }
            raw += chunk;
        });

        req.on('end', () => {
            if (!raw) return resolve({});
            try {
                resolve(JSON.parse(raw));
            } catch {
                reject(new Error('BAD_JSON'));
            }
        });

        req.on('error', reject);
    });
}

const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    res.setHeader('Content-Type', 'application/json');
 
    if (url.pathname === '/health') {
        if (req.method !== 'GET') {
            res.statusCode = 405;
            res.setHeader('Allow', 'GET');
            return res.end(JSON.stringify({ error: 'Method not allowed' }));
        } else {
           res.end(JSON.stringify({ status: 'ok' }));            
        }  
    } else if (url.pathname === '/hello') {
        if (req.method !== 'GET') {
            res.statusCode = 405;
            res.setHeader('Allow', 'GET');
            return res.end(JSON.stringify({ error: 'Method not allowed' }));
        } else {
            const name = url.searchParams.get('name') || 'world';
            res.end(JSON.stringify({ message: `Hello ${name}` }));            
        } 
    } else if (url.pathname === '/time') {
        if (req.method !== 'GET') {
            res.statusCode = 405;
            res.setHeader('Allow', 'GET');
            return res.end(JSON.stringify({ error: 'Method not allowed' }));
        } else {
            const date = new Date().toISOString();
            res.end(JSON.stringify({ message: `Date: ${date}` }));            
        }
    } else if (url.pathname === '/products') {
        if (req.method !== 'GET') {
            res.statusCode = 405;
            res.setHeader('Allow', 'GET');
            return res.end(JSON.stringify({ error: 'Method not allowed' }));
        } else {
            const category = url.searchParams.get('category');
            const results = category
                ? products.filter(p => p.category === category)
                : products;
            res.end(JSON.stringify(results));            
        }
    } else if (url.pathname === '/echo') {
        if (req.method !== 'POST') {
            res.statusCode = 405;
            res.setHeader('Allow', 'POST');
            return res.end(JSON.stringify({ error: 'Method not allowed' }));
        }
        try {
            const body = await readJsonBody(req);
            return res.end(JSON.stringify({ received: body }));
        } catch (err) {
            if (err.message === 'TOO_LARGE') {
                res.statusCode = 413;
                res.setHeader('Connection', 'close');
                return res.end(JSON.stringify({ error: 'Payload too large' }));
            }
            if (err.message === 'BAD_JSON') {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
            res.statusCode = 500;
            return res.end(JSON.stringify({ error: 'Server error' }));
        }
    } else {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

server.listen(3000, () => console.log('http://localhost:3000'));