import { fn, col, literal } from 'sequelize';
import { Expense, Project, Task, User } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const summaryReport = asyncHandler(async (req, res) => {
  const [counts, taskStatus, expenseStatus, recentExpenses] = await Promise.all([
    Promise.all([User.count(), Project.count(), Task.count(), Expense.count()]),
    Task.findAll({
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status']
    }),
    Expense.findAll({
      attributes: ['status', [fn('COUNT', col('id')), 'count'], [fn('SUM', col('amount')), 'total']],
      group: ['status']
    }),
    Expense.findAll({
      include: [{ model: User, as: 'employee', attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']],
      limit: 5
    })
  ]);

  res.json({
    totals: {
      users: counts[0],
      projects: counts[1],
      tasks: counts[2],
      expenses: counts[3]
    },
    taskStatus,
    expenseStatus,
    recentExpenses
  });
});
