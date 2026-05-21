import { Router } from 'express';
import { createUser, deactivateUser, listUsers, updateUser, updateUserRole } from '../controllers/userController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.js';
import { createUserSchema, updateRoleSchema, updateUserSchema } from '../validators/userSchemas.js';
import { ROLES } from '../models/index.js';

export const userRoutes = Router();

userRoutes.use(requireAuth);
userRoutes.get('/', allowRoles(ROLES.ADMIN, ROLES.MANAGER), listUsers);

userRoutes.use(allowRoles(ROLES.ADMIN));
userRoutes.post('/', validate(createUserSchema), createUser);
userRoutes.patch('/:id', validate(updateUserSchema), updateUser);
userRoutes.patch('/:id/role', validate(updateRoleSchema), updateUserRole);
userRoutes.delete('/:id', validate(idParam), deactivateUser);
