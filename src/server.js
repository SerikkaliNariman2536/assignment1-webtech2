const http = require('node:http');
const { randomUUID } = require('node:crypto');
const { initializeStorage, readTasks, addTask, updateTask, deleteTask } = require('./storage');
const { validateTask } = require('./validate');
const { logRequest } = require('./logger');

const port = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
}

async function readTaskInput(req, res) {
    const chunks = [];
    for await (const chunk of req) {
        chunks.push(chunk);
    }

    let input;
    try {
        input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
        sendJson(res, 400, { error: { status: 400, message: 'Invalid JSON' } });
        return;
    }

    if (input === null || typeof input !== 'object' || Array.isArray(input)) {
        sendJson(res, 400, { error: { status: 400, message: 'Expected a JSON object' } });
        return;
    }

    return input;
}

async function createTask(req, res) {
    const input = await readTaskInput(req, res);
    if (input === undefined) return;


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

async function editTask(req, res, id) {
    const notFound = { error: { status: 404, message: 'Task not found' } };

    const tasks = await readTasks();
    if (!tasks.some((task) => task.id === id)) {
        return sendJson(res, 404, notFound);
    }

    const input = await readTaskInput(req, res);
    if (input === undefined) return;

    const partial = req.method === 'PATCH';
    const details = validateTask(input, { partial });

    if (details.length > 0) {
        return sendJson(res, 400, {
            error: { status: 400, message: 'Validation failed', details },
        });
    }

    const task = await updateTask(id, (current) => {
        const updated = partial
            ? { ...current }
            : { id: current.id, createdAt: current.createdAt };

        for (const field of ['title', 'status', 'description', 'dueDate']) {
            if (Object.hasOwn(input, field)) {
                updated[field] = input[field];
            }
        }

        updated.updatedAt = new Date().toISOString();
        return updated;
    });

    if (!task) return sendJson(res, 404, notFound);

    return sendJson(res, 200, { data: task });
}

const server = http.createServer(async (req, res) => {
    logRequest(req, res);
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

        if (taskRoute && (req.method === 'PUT' || req.method === 'PATCH')) {
            return await editTask(req, res, taskRoute[1]);
        }

        if (taskRoute && req.method === 'DELETE') {
            const deletedTask = await deleteTask(taskRoute[1]);

            if (!deletedTask) {
                return sendJson(res, 404, { error: { status: 404, message: 'Task not found' } });
            }

            res.writeHead(204);
            return res.end();
        }

        if (req.method !== 'GET') {
            const allowed = taskRoute ? 'GET, PUT, PATCH, DELETE' : pathname === '/api/tasks' ? 'GET, POST' : 'GET';
            res.setHeader('Allow', allowed);
            return sendJson(res, 405, { error: { status: 405, message: 'Method not allowed' } });
        }

        if (pathname === '/') {
            return sendJson(res, 200, {
                data: {
                    fullName: 'Nariman Serikkali',
                    group: 'SE-2536',
                    variant: 0,
                    resource: 'tasks',
                    endpoints: [
                        'GET /',
                        'GET /api/tasks',
                        'GET /api/tasks/:id',
                        'POST /api/tasks',
                        'PUT /api/tasks/:id',
                        'PATCH /api/tasks/:id',
                        'DELETE /api/tasks/:id',
                    ],
                },
            });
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

initializeStorage()
    .then(() => {
        server.listen(port, () => {
            console.log(`Server is listening on port ${port}`);
        });
    })
    .catch((error) => {
        console.error('Could not initialize task storage:', error.message);
        process.exitCode = 1;
    });