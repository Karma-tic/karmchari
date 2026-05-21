import { Op } from 'sequelize';
import { ROLES, User, sequelize } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError, notFound } from '../utils/httpError.js';

const userPublicFields = ['id', 'name', 'email', 'phone', 'role', 'isActive', 'createdAt', 'updatedAt'];

export const listUsers = asyncHandler(async (req, res) => {
  const { role, active } = req.query;
  const where = req.user.role === ROLES.MANAGER ? { role: ROLES.EMPLOYEE, isActive: true } : {};
  if (req.user.role === ROLES.ADMIN) {
    if (role) where.role = role;
    if (active !== undefined) where.isActive = active === 'true';
  }

  const users = await User.findAll({
    where,
    attributes: userPublicFields,
    order: [
      ['role', 'ASC'],
      ['name', 'ASC']
    ]
  });

  res.json({ users });
});

export const createUser = asyncHandler(async (req, res) => {
  const body = req.validated.body;
  const user = await User.create({
    name: body.name,
    email: body.email.toLowerCase(),
    phone: body.phone,
    passwordHash: body.password,
    role: body.role
  });

  res.status(201).json({ user: user.toSafeJSON() });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  if (id === req.user.id && req.validated.body.isActive === false) {
    throw new HttpError(400, 'You cannot deactivate your own admin account');
  }

  const user = await User.findByPk(id);
  if (!user) throw notFound('User');
  if (user.role === ROLES.ADMIN && req.validated.body.role && req.validated.body.role !== ROLES.ADMIN) {
    throw new HttpError(400, 'Admin role cannot be changed from this screen');
  }

  const body = req.validated.body;
  await sequelize.transaction(async (transaction) => {
    await user.update(
      {
        ...body,
        email: body.email ? body.email.toLowerCase() : user.email,
        passwordHash: body.password || user.passwordHash
      },
      { transaction }
    );
  });

  res.json({ user: user.toSafeJSON() });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const { role } = req.validated.body;
  const user = await User.findByPk(id);
  if (!user) throw notFound('User');
  if (user.role === ROLES.ADMIN) throw new HttpError(400, 'Admin role cannot be changed');

  await user.update({ role });
  res.json({ user: user.toSafeJSON() });
});

export const deactivateUser = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  if (id === req.user.id) throw new HttpError(400, 'You cannot deactivate yourself');

  const user = await User.findOne({ where: { id, role: { [Op.ne]: ROLES.ADMIN } } });
  if (!user) throw notFound('User');

  await user.update({ isActive: false });
  res.json({ user: user.toSafeJSON() });
});
