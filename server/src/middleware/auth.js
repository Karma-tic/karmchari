import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { HttpError } from '../utils/httpError.js';

export const sessionCookieName = 'karmchari_session';

export const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.[sessionCookieName];
    if (!token) throw new HttpError(401, 'Login required');

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findByPk(payload.sub);

    if (!user || !user.isActive) throw new HttpError(401, 'Session is no longer valid');

    req.user = user;
    return next();
  } catch (err) {
    return next(err.status ? err : new HttpError(401, 'Invalid or expired session'));
  }
};

export const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user) return next(new HttpError(401, 'Login required'));
  if (!roles.includes(req.user.role)) return next(new HttpError(403, 'You do not have permission'));
  return next();
};

export const issueSession = (res, user) => {
  const token = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });

  res.cookie(sessionCookieName, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? 'none' : 'lax',
    maxAge: 8 * 60 * 60 * 1000
  });
};

export const clearSession = (res) => {
  res.clearCookie(sessionCookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? 'none' : 'lax'
  });
};
