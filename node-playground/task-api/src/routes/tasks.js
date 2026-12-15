import { Router } from 'express';
import { 
    createTask, 
    getTask, 
    getTasks, 
    updateTask, 
    deleteTask 
} from '../controllers/tasks.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema, updateTaskSchema } from '../schemas/validate.js';

const router = Router();

router.get('/', getTasks);
router.get('/:id', getTask);

router.post('/', validate(createTaskSchema), createTask);

router.patch('/:id', validate(updateTaskSchema), updateTask);

router.delete('/:id', deleteTask);

export default router;