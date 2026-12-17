const http = require('node:http');

const port = Number(process.env.PORT ?? 3000);

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.statusCode = 200;
    res.end(JSON.stringify({ message: 'My first server works' }));
});

server.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});