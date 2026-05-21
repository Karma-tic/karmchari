import { Op } from 'sequelize';
import { Project, ROLES, Task, User, sequelize } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError, notFound } from '../utils/httpError.js';

const includeManager = [{ model: User, as: 'manager', attributes: ['id', 'name', 'email', 'phone', 'role'] }];

const projectScope = async (user) => {
  if ([ROLES.ADMIN, ROLES.MANAGER].includes(user.role)) return {};
  const tasks = await Task.findAll({ where: { assignedToId: user.id }, attributes: ['projectId'] });
  return { id: { [Op.in]: tasks.map((task) => task.projectId).filter(Boolean) } };
};

export const listProjects = asyncHandler(async (req, res) => {
  const where = await projectScope(req.user);
  const projects = await Project.findAll({
    where,
    include: includeManager,
    order: [['createdAt', 'DESC']]
  });
  res.json({ projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const body = req.validated.body;
  const managerId = req.user.role === ROLES.ADMIN ? body.managerId || req.user.id : req.user.id;

  const manager = await User.findByPk(managerId);
  if (!manager || ![ROLES.ADMIN, ROLES.MANAGER].includes(manager.role)) {
    throw new HttpError(422, 'Project manager must be an active admin or manager');
  }

  const project = await sequelize.transaction(async (transaction) =>
    Project.create({ ...body, managerId }, { transaction })
  );

  res.status(201).json({ project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const project = await Project.findByPk(id);
  if (!project) throw notFound('Project');

  if (req.user.role === ROLES.MANAGER && project.managerId !== req.user.id) {
    throw new HttpError(403, 'Managers can edit only their own projects');
  }

  const body = req.validated.body;
  if (body.managerId && req.user.role !== ROLES.ADMIN) {
    throw new HttpError(403, 'Only admins can reassign project managers');
  }

  if (body.managerId) {
    const manager = await User.findByPk(body.managerId);
    if (!manager || ![ROLES.ADMIN, ROLES.MANAGER].includes(manager.role)) {
      throw new HttpError(422, 'Project manager must be an active admin or manager');
    }
  }

  await project.update(body);
  res.json({ project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const project = await Project.findByPk(id);
  if (!project) throw notFound('Project');

  if (req.user.role === ROLES.MANAGER && project.managerId !== req.user.id) {
    throw new HttpError(403, 'Managers can delete only their own projects');
  }

  await sequelize.transaction(async (transaction) => {
    await project.destroy({ transaction });
  });

  res.status(204).send();
});
