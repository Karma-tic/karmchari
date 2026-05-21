import { Router } from 'express';
import { createProject, deleteProject, listProjects, updateProject } from '../controllers/projectController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.js';
import { ROLES } from '../models/index.js';
import { createProjectSchema, updateProjectSchema } from '../validators/projectSchemas.js';

export const projectRoutes = Router();

projectRoutes.use(requireAuth);
projectRoutes.get('/', listProjects);
projectRoutes.post('/', allowRoles(ROLES.ADMIN, ROLES.MANAGER), validate(createProjectSchema), createProject);
projectRoutes.patch('/:id', allowRoles(ROLES.ADMIN, ROLES.MANAGER), validate(updateProjectSchema), updateProject);
projectRoutes.delete('/:id', allowRoles(ROLES.ADMIN, ROLES.MANAGER), validate(idParam), deleteProject);
