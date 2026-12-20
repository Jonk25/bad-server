import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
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
  // Безопасные методы не меняют состояние — CSRF не нужен
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Логин/регистрация: сессии и токена ещё нет — пропускаем
  if (req.path.startsWith('/auth/login') || req.path.startsWith('/auth/register')) {
    return next();
  }

  // Запросы с Bearer-токеном не уязвимы к CSRF (заголовок нельзя подставить из формы)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  // Остальные (cookie-based) — сверяем токен из cookie и из заголовка
  const cookieToken = req.cookies[CSRF.cookie.name];
  const headerToken = req.headers[CSRF.header];
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new BadRequestError('Неверный CSRF-токен'));
  }

  next();
};