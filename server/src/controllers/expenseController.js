import { Expense, Project, ROLES, User, sequelize } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError, notFound } from '../utils/httpError.js';
import { notifyUser } from '../services/notificationService.js';

const expenseIncludes = [
  { model: User, as: 'employee', attributes: ['id', 'name', 'email', 'phone', 'role'] },
  { model: Project, as: 'project', attributes: ['id', 'name', 'managerId'] },
  { model: User, as: 'approvedBy', attributes: ['id', 'name', 'email', 'role'] }
];

export const listExpenses = asyncHandler(async (req, res) => {
  const where = req.user.role === ROLES.EMPLOYEE ? { employeeId: req.user.id } : {};
  const expenses = await Expense.findAll({ where, include: expenseIncludes, order: [['createdAt', 'DESC']] });
  res.json({ expenses });
});

export const createExpense = asyncHandler(async (req, res) => {
  const body = req.validated.body;
  if (body.projectId) {
    const project = await Project.findByPk(body.projectId);
    if (!project) throw notFound('Project');
  }

  const billPath = req.file ? `/uploads/${req.file.filename}` : null;
  const expense = await sequelize.transaction(async (transaction) => {
    const created = await Expense.create(
      { ...body, billPath, status: 'pending', employeeId: req.user.id },
      { transaction }
    );
    return created;
  });

  const createdExpense = await Expense.findByPk(expense.id, { include: expenseIncludes });
  res.status(201).json({ expense: createdExpense });
});

export const decideExpense = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const { status, decisionNote } = req.validated.body;
  const expense = await Expense.findByPk(id, { include: [{ model: Project, as: 'project' }] });
  if (!expense) throw notFound('Expense');

  if (req.user.role === ROLES.MANAGER && expense.project?.managerId && expense.project.managerId !== req.user.id) {
    throw new HttpError(403, 'Managers can decide expenses only for their projects');
  }

  const updated = await sequelize.transaction(async (transaction) => {
    await expense.update(
      {
        status,
        decisionNote,
        approvedById: req.user.id,
        decidedAt: new Date()
      },
      { transaction }
    );
    await notifyUser({
      userId: expense.employeeId,
      title: `Expense ${status}`,
      message: `Your expense "${expense.title}" was ${status}.`,
      transaction
    });
    return expense;
  });

  const decidedExpense = await Expense.findByPk(updated.id, { include: expenseIncludes });
  res.json({ expense: decidedExpense });
});
