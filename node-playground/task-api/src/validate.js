import { z } from 'zod';

export const createTaskSchema = z.object({
    title: z.string().trim().min(1).max(120),
    priority: z.enum(['low', 'medium', 'high']).default('medium')
}).strict();

export const updateTaskSchema = z.object({
    title: z.string().trim().min(1).max(120).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    completed: z.boolean().optional(),
}).strict().refine(
    obj => Object.keys(obj).length > 0,
    { message: "At least one field is required" }
);

export function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                error: 'Invalid input',
                details: result.error.issues.map(({ path, message }) => ({ path, message }))
            });
        }
        req.validated = result.data;
        next();
    }
}