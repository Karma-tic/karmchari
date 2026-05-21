import { ZodError } from 'zod';
import { ValidationError, UniqueConstraintError } from 'sequelize';

export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(422).json({
      message: 'Validation failed',
      details: err.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }))
    });
  }

  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ message: 'A record with these details already exists' });
  }

  if (err instanceof ValidationError) {
    return res.status(422).json({ message: err.errors[0]?.message || 'Validation failed' });
  }

  const status = err.status || 500;
  const message = status === 500 ? 'Something went wrong' : err.message;

  if (status === 500) {
    console.error(err);
  }

  return res.status(status).json({ message });
};
