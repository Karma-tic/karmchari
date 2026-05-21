import { Task, Project, ROLES, User, sequelize } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError, notFound } from '../utils/httpError.js';
import { notifyUser } from '../services/notificationService.js';

const taskIncludes = [
  { model: Project, as: 'project', attributes: ['id', 'name', 'status', 'managerId'] },
  { model: User, as: 'assignedTo', attributes: ['id', 'name', 'email', 'phone', 'role'] },
  { model: User, as: 'assignedBy', attributes: ['id', 'name', 'email', 'role'] }
];

const canManageTask = async (user, taskOrProject) => {
  if (user.role === ROLES.ADMIN) return true;
  if (user.role !== ROLES.MANAGER) return false;
  const managerId = taskOrProject.managerId || taskOrProject.project?.managerId;
  return managerId === user.id;
};

export const listTasks = asyncHandler(async (req, res) => {
  const where = req.user.role === ROLES.EMPLOYEE ? { assignedToId: req.user.id } : {};
  const tasks = await Task.findAll({ where, include: taskIncludes, order: [['createdAt', 'DESC']] });
  res.json({ tasks });
});

export const createTask = asyncHandler(async (req, res) => {
  const body = req.validated.body;
  const project = await Project.findByPk(body.projectId);
  if (!project) throw notFound('Project');
  if (!(await canManageTask(req.user, project))) throw new HttpError(403, 'You cannot assign tasks for this project');

  const employee = await User.findByPk(body.assignedToId);
  if (!employee || !employee.isActive || employee.role !== ROLES.EMPLOYEE) {
    throw new HttpError(422, 'Tasks can be assigned only to active employees');
  }

  const task = await sequelize.transaction(async (transaction) => {
    const created = await Task.create({ ...body, assignedById: req.user.id }, { transaction });
    await notifyUser({
      userId: body.assignedToId,
      title: 'New task assigned',
      message: `${req.user.name} assigned "${body.title}" to you.`,
      transaction
    });
    return created;
  });

  const createdTask = await Task.findByPk(task.id, { include: taskIncludes });
  res.status(201).json({ task: createdTask });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const task = await Task.findByPk(id, { include: [{ model: Project, as: 'project' }] });
  if (!task) throw notFound('Task');
  if (!(await canManageTask(req.user, task))) throw new HttpError(403, 'You cannot edit this task');

  await task.update(req.validated.body);
  const updatedTask = await Task.findByPk(task.id, { include: taskIncludes });
  res.json({ task: updatedTask });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const task = await Task.findByPk(id, { include: [{ model: Project, as: 'project' }] });
  if (!task) throw notFound('Task');

  const isOwner = task.assignedToId === req.user.id;
  if (!isOwner && !(await canManageTask(req.user, task))) {
    throw new HttpError(403, 'You cannot update this task');
  }

  await task.update({ status: req.validated.body.status });
  const updatedTask = await Task.findByPk(task.id, { include: taskIncludes });
  res.json({ task: updatedTask });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const task = await Task.findByPk(id, { include: [{ model: Project, as: 'project' }] });
  if (!task) throw notFound('Task');
  if (!(await canManageTask(req.user, task))) throw new HttpError(403, 'You cannot delete this task');

  await task.destroy();
  res.status(204).send();
});
