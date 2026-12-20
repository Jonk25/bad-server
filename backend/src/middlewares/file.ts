import crypto from 'crypto';
import multer, { FileFilterCallback } from 'multer';
import { Request, Express } from 'express';
import { mkdirSync } from 'fs';
import { join } from 'path';

type DestinationCallback = (error: Error | null, destination: string) => void;
type FileNameCallback = (error: Error | null, filename: string) => void;

// SVG убираем — внутри может быть JS (XSS)
const ALLOWED_TYPES: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (_req: Request, _file: Express.Multer.File, cb: DestinationCallback) => {
    const dir = join(__dirname, '../public/temp');
    mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  // Имя файла генерирует сервер, а не берёт у пользователя
  filename: (_req: Request, file: Express.Multer.File, cb: FileNameCallback) => {
    const ext = ALLOWED_TYPES[file.mimetype] ?? '';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (!ALLOWED_TYPES[file.mimetype]) {
    return cb(null, false); // отклоняем файл, multer сам выбросит MulterError
  }
  return cb(null, true);
};

export default multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }, // тест №15: >10MB отклоняется
});