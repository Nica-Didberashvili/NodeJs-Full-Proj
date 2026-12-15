import { 
    listTasks, 
    getTaskById, 
    createTask as createTaskService, 
    updateTask as updateTaskService,
    deleteTask as deleteTaskService
} from '../services/tasks.js';

export async function getTasks(req, res) {
    res.json(await listTasks(req.query));
}

export async function getTask(req, res) {
    res.json(await getTaskById(req.params.id));
}

export async function createTask(req, res) {
    const task = await createTaskService(req.validated);
    res.status(201).location(`/api/tasks/${task.id}`).json(task);
}

export async function updateTask(req, res) {
    const task = await updateTaskService(req.params.id, req.validated);
    res.json(task);
}

export async function deleteTask(req, res) {
    await deleteTaskService(req.params.id);
    res.sendStatus(204);
}