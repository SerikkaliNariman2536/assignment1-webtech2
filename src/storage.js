const { readFile, writeFile, rename } = require('node:fs/promises');
const { join } = require('node:path');

const tasksFile = join(__dirname, '..', 'data', 'tasks.json');

async function readTasks() {
    const text = await readFile(tasksFile, 'utf8');
    return JSON.parse(text);
}

let pendingWrite = Promise.resolve();

function addTask(task) {
    const operation = pendingWrite.then(async () => {
        const tasks = await readTasks();
        tasks.push(task);

        const temporaryFile = `${tasksFile}.tmp`;
        await writeFile(temporaryFile, JSON.stringify(tasks, null, 2) + '\n', 'utf8');
        await rename(temporaryFile, tasksFile);
    });

    pendingWrite = operation.catch(() => { });
    return operation;
}

module.exports = { readTasks, addTask };