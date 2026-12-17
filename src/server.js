const http = require('node:http');
const { randomUUID } = require('node:crypto');
const { readTasks, addTask } = require('./storage');
const { validateTask } = require('./validate');

const port = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
}

async function createTask(req, res) {
    const chunks = [];

    for await (const chunk of req) {
        chunks.push(chunk);
    }

    let input;
    try {
        input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
        return sendJson(res, 400, { error: { status: 400, message: 'Invalid JSON' } });
    }

    if (input === null || typeof input !== 'object' || Array.isArray(input)) {
        return sendJson(res, 400, { error: { status: 400, message: 'Expected a JSON object' } });
    }

    const details = validateTask(input);
    if (details.length > 0) {
        return sendJson(res, 400, {
            error: { status: 400, message: 'Validation failed', details },
        });
    }

    const now = new Date().toISOString();
    const task = {
        id: randomUUID(),
        title: input.title,
        status: input.status,
        description: input.description,
        dueDate: input.dueDate,
        createdAt: now,
        updatedAt: now,
    };

    await addTask(task);
    res.setHeader('Location', `/api/tasks/${task.id}`);
    return sendJson(res, 201, { data: task });
}

const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, 'http://localhost');
        const { pathname } = url;
        const taskRoute = pathname.match(/^\/api\/tasks\/([^/]+)$/);

        if (pathname !== '/' && pathname !== '/api/tasks' && !taskRoute) {
            return sendJson(res, 404, { error: { status: 404, message: 'Route not found' } });
        }

        if (pathname === '/api/tasks' && req.method === 'POST') {
            return await createTask(req, res);
        }

        if (req.method !== 'GET') {
            res.setHeader('Allow', pathname === '/api/tasks' ? 'GET, POST' : 'GET');
            return sendJson(res, 405, { error: { status: 405, message: 'Method not allowed' } });
        }

        if (pathname === '/') {
            return sendJson(res, 200, { message: 'My first server works' });
        }

        const tasks = await readTasks();

        if (taskRoute) {
            const task = tasks.find((item) => item.id === taskRoute[1]);

            if (!task) {
                return sendJson(res, 404, { error: { status: 404, message: 'Task not found' } });
            }

            return sendJson(res, 200, { data: task });
        }

        const status = url.searchParams.get('status');
        const results = status === null
            ? tasks
            : tasks.filter((task) => task.status.toLowerCase() === status.toLowerCase());

        return sendJson(res, 200, { count: results.length, data: results });
    } catch (error) {
        console.error(error);
        return sendJson(res, 500, { error: { status: 500, message: 'Internal server error' } });
    }
});

server.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});