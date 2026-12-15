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