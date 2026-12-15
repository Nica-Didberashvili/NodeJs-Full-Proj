export const tasks = [];

export const findAll = async () => tasks;
export const findById = async (id) => tasks.find(t => t.id === id);

export const create = async (task) => {
    tasks.push(task);
    return task;
};

export const update = async (id, data) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return null;
    Object.assign(task, data);
    return task;
};

export const remove = async (id) => {
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return false;
    tasks.splice(index, 1);
    return true;
};