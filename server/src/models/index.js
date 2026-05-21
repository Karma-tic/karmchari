import { sequelize } from '../config/database.js';
import { User, ROLES } from './user.js';
import { Project } from './project.js';
import { Task } from './task.js';
import { Expense } from './expense.js';
import { Notification } from './notification.js';

User.hasMany(Project, { foreignKey: 'managerId', as: 'managedProjects' });
Project.belongsTo(User, { foreignKey: 'managerId', as: 'manager' });

Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

User.hasMany(Task, { foreignKey: 'assignedToId', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assignedToId', as: 'assignedTo' });

User.hasMany(Task, { foreignKey: 'assignedById', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'assignedById', as: 'assignedBy' });

User.hasMany(Expense, { foreignKey: 'employeeId', as: 'expenses' });
Expense.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });

Project.hasMany(Expense, { foreignKey: 'projectId', as: 'expenses' });
Expense.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

User.hasMany(Expense, { foreignKey: 'approvedById', as: 'approvedExpenses' });
Expense.belongsTo(User, { foreignKey: 'approvedById', as: 'approvedBy' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

export { sequelize, User, ROLES, Project, Task, Expense, Notification };
