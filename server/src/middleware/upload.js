import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { HttpError } from '../utils/httpError.js';

const uploadRoot = path.resolve('uploads');
fs.mkdirSync(uploadRoot, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadRoot),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

export const uploadBill = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new HttpError(422, 'Bill must be PDF, PNG, JPG, or WEBP'));
    }
    return cb(null, true);
  }
});
