const { readFile } = require('node:fs/promises');
const { join } = require('node:path');

const tasksFile = join(__dirname, '..', 'data', 'tasks.json');

async function readTasks() {
    const text = await readFile(tasksFile, 'utf8');
    return JSON.parse(text);
}

module.exports = { readTasks };