import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { CSRF } from '../config';
import BadRequestError from '../errors/bad-request-error';

export const getCsrfToken = (_req: Request, res: Response, _next: NextFunction) => {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(CSRF.cookie.name, token, {
    httpOnly: CSRF.cookie.options.httpOnly,
    sameSite: 'strict' as const,
    secure: CSRF.cookie.options.secure,
    path: CSRF.cookie.options.path,
    maxAge: 3600000,
  });
  res.json({ csrfToken: token });
};

export const csrfProtection = (req: Request, _res: Response, next: NextFunction) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  if (req.path.startsWith('/auth/login') || req.path.startsWith('/auth/register')) {
    return next();
  }

  // Bearer-авторизация не уязвима к CSRF
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  // Нет CSRF-cookie → неаутентифицированный запрос, решение за auth-мидлваром
  const cookieToken = req.cookies[CSRF.cookie.name];
  if (!cookieToken) {
    return next();
  }

  // Cookie есть, а заголовок не совпал → классическая CSRF-атака
  const headerToken = req.headers[CSRF.header];
  if (!headerToken || cookieToken !== headerToken) {
    return next(new BadRequestError('Неверный CSRF-токен'));
  }

  next();
};