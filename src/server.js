const http = require('node:http');
const { readTasks } = require('./storage');

const port = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, 'http://localhost');
        const { pathname } = url;
        const taskRoute = pathname.match(/^\/api\/tasks\/([^/]+)$/);

        if (pathname !== '/' && pathname !== '/api/tasks' && !taskRoute) {
            return sendJson(res, 404, { error: { status: 404, message: 'Route not found' } });
        }

        if (req.method !== 'GET') {
            res.setHeader('Allow', 'GET');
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