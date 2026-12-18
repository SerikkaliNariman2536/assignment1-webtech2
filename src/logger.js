function logRequest(req, res) {
    const startedAt = Date.now();
    const path = req.url.split('?')[0];

    res.on('finish', () => {
        const duration = Date.now() - startedAt;
        console.log(
            `[${new Date().toISOString()}] ${req.method} ${path} ${res.statusCode} - ${duration}ms`
        );
    });
}

module.exports = { logRequest };