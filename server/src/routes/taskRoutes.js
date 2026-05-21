import { Router } from 'express';
import { createTask, deleteTask, listTasks, updateTask, updateTaskStatus } from '../controllers/taskController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.js';
import { ROLES } from '../models/index.js';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from '../validators/taskSchemas.js';

export const taskRoutes = Router();

taskRoutes.use(requireAuth);
taskRoutes.get('/', listTasks);
taskRoutes.post('/', allowRoles(ROLES.ADMIN, ROLES.MANAGER), validate(createTaskSchema), createTask);
taskRoutes.patch('/:id', allowRoles(ROLES.ADMIN, ROLES.MANAGER), validate(updateTaskSchema), updateTask);
taskRoutes.patch('/:id/status', validate(updateTaskStatusSchema), updateTaskStatus);
taskRoutes.delete('/:id', allowRoles(ROLES.ADMIN, ROLES.MANAGER), validate(idParam), deleteTask);
