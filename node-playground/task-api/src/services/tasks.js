import { findAll, findById, create, update, remove } from '../repositories/tasks.js';
import { AppError } from '../errors.js';
import { randomUUID } from 'node:crypto';

export const listTasks = () => findAll();

export const getTaskById = async (id) => {
    const task = await findById(id);
    if (!task) throw new AppError(404, 'Task not found');
    return task;
};

export const createTask = async (data) => {
    const task = { id: randomUUID(), ...data, completed: false};
    return create(task);
};

export const updateTask = async (id, data) => {
    const task = await update(id, data);
    if (!task) throw new AppError(404, 'Task not found');
    return task;
};

export const deleteTask = async (id) => {
    const removed = await remove(id);
    if (!removed) throw new AppError(404, 'Task not found');
};