import { Op } from 'sequelize';
import { User } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';
import { clearSession, issueSession } from '../middleware/auth.js';

export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.validated.body;
  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier.toLowerCase() }, { phone: identifier }]
    }
  });

  if (!user || !user.isActive || !(await user.verifyPassword(password))) {
    throw new HttpError(401, 'Invalid credentials');
  }

  issueSession(res, user);
  res.json({ user: user.toSafeJSON() });
});

export const logout = asyncHandler(async (req, res) => {
  clearSession(res);
  res.json({ message: 'Logged out' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});
