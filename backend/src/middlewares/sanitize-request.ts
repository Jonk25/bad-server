import { Request, Response, NextFunction } from 'express';
import BadRequestError from '../errors/bad-request-error';

const hasMongoOperators = (obj: unknown): boolean => {
  if (!obj || typeof obj !== 'object') return false;

  return Object.entries(obj as Record<string, unknown>).some(([key, value]) => {
    if (key.startsWith('$') || key.includes('.')) return true;
    return hasMongoOperators(value);
  });
};

export const sanitizeRequest = (req: Request, _res: Response, next: NextFunction) => {
  if (
    hasMongoOperators(req.query) ||
    hasMongoOperators(req.body) ||
    hasMongoOperators(req.params)
  ) {
    return next(new BadRequestError('Недопустимые параметры запроса'));
  }

  next();
};