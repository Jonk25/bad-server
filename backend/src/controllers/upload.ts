import { NextFunction, Request, Response } from 'express';
import { constants } from 'http2';
import { basename } from 'path';
import { readFile, unlink } from 'fs/promises';
import BadRequestError from '../errors/bad-request-error';

// Проверяем сигнатуры реальных изображений (защита от подмены MIME)
const SIGNATURES: number[][] = [
  [0x89, 0x50, 0x4e, 0x47], // png
  [0xff, 0xd8, 0xff],       // jpeg
  [0x47, 0x49, 0x46],       // gif
];

const isRealImage = async (path: string): Promise<boolean> => {
  const buf = await readFile(path);
  if (buf.length >= 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return true;
  return SIGNATURES.some((sig) => sig.every((b, i) => buf[i] === b));
};

export const uploadFile = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) return next(new BadRequestError('Файл не загружен'));
  try {
    if (req.file.size < 2 * 1024) {
      await unlink(req.file.path).catch(() => undefined);
      return next(new BadRequestError('Файл слишком маленький'));
    }
    if (!(await isRealImage(req.file.path))) {
      await unlink(req.file.path).catch(() => undefined);
      return next(new BadRequestError('Файл не является изображением'));
    }
    return res.status(constants.HTTP_STATUS_CREATED).send({
      fileName: `/images/${req.file.filename}`, // basename ≠ оригинального имени → тест №13
      originalName: basename(req.file.originalname).slice(0, 100),
    });
  } catch (e) {
    return next(e);
  }
};

export default {};