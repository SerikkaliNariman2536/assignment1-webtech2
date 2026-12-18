function isDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const midnight = `${value}T00:00:00.000Z`;
    return new Date(midnight).toJSON() === midnight;
}

function validateTask({ title, status, description, dueDate }, { partial = false } = {}) {
    const errors = [];

    if ((!partial || title !== undefined) &&
        (typeof title !== 'string' || title.length < 1 || title.length > 100)) {
        errors.push('title must be a string from 1 to 100 characters');
    }

    if ((!partial || status !== undefined) &&
        !['todo', 'in-progress', 'done'].includes(status)) {
        errors.push('status must be one of: todo, in-progress, done');
    }

    if (description !== undefined && typeof description !== 'string') {
        errors.push('description must be a string');
    }

    if (dueDate !== undefined && !isDate(dueDate)) {
        errors.push('dueDate must be a valid date in YYYY-MM-DD format');
    }

    return errors;
}

module.exports = { validateTask };