const { mkdir, readFile, writeFile, rename } = require('node:fs/promises');
const { join } = require('node:path');

const dataDirectory = join(__dirname, '..', 'data');
const tasksFile = join(dataDirectory, 'tasks.json');

async function initializeStorage() {
    await mkdir(dataDirectory, { recursive: true });

    try {
        await writeFile(tasksFile, '[]\n', { flag: 'wx' });
    } catch (error) {
        if (error.code !== 'EEXIST') {
            throw error;
        }
    }
}

async function readTasks() {
    const text = await readFile(tasksFile, 'utf8');
    return JSON.parse(text);
}

let pendingWrite = Promise.resolve();

function writeTasks(change) {
    const operation = pendingWrite.then(async () => {
        const tasks = await readTasks();
        const result = change(tasks);

        if (result === undefined) {
            return undefined;
        }

        const temporaryFile = `${tasksFile}.tmp`;
        await writeFile(temporaryFile, JSON.stringify(tasks, null, 2) + '\n', 'utf8');
        await rename(temporaryFile, tasksFile);

        return result;
    });

    pendingWrite = operation.catch(() => { });
    return operation;
}

function addTask(task) {
    return writeTasks((tasks) => {
        tasks.push(task);
        return task;
    });
}

function updateTask(id, changeTask) {
    return writeTasks((tasks) => {
        const index = tasks.findIndex((task) => task.id === id);

        if (index === -1) {
            return undefined;
        }

        const updatedTask = changeTask(tasks[index]);
        tasks[index] = updatedTask;
        return updatedTask;
    });
}

function deleteTask(id) {
    return writeTasks((tasks) => {
        const index = tasks.findIndex((task) => task.id === id);

        if (index === -1) {
            return undefined;
        }

        const [deletedTask] = tasks.splice(index, 1);
        return deletedTask;
    });
}

module.exports = { initializeStorage, readTasks, addTask, updateTask, deleteTask };