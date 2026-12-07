import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new ApiError(400, 'Only JPG, PNG or WebP images are allowed')),
});

/** Stores an uploaded image and returns its public URL (Cloudinary if configured, else local disk). */
export async function saveImage(file, folder = 'foodbridge') {
  if (!file) return undefined;
  if (env.CLOUDINARY_URL) {
    const { v2: cloudinary } = await import('cloudinary');
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder }, (err, result) => (err ? reject(err) : resolve(result.secure_url)))
        .end(file.buffer);
    });
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomBytes(12).toString('hex')}${EXT[file.mimetype]}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return `/uploads/${name}`;
}
