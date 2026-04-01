import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { env } from '@shared/config/env';
import { ApiError } from '@shared/utils/ApiError';
import fs from 'fs';

// Ensure upload directories exist
const uploadBase = env.upload.dir;
['videos', 'thumbnails', 'documents', 'avatars'].forEach((sub) => {
  const dir = path.join(uploadBase, sub);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const storage = multer.diskStorage({
  destination(_req, file, cb) {
    let sub = 'documents';
    if (file.mimetype.startsWith('video/')) sub = 'videos';
    else if (file.mimetype.startsWith('image/')) sub = 'thumbnails';
    cb(null, path.join(uploadBase, sub));
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowed = [
    'image/jpeg', 'image/png', 'image/webp',
    'video/mp4', 'video/webm',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, `File type ${file.mimetype} not allowed`));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.upload.maxFileSize },
});

// Pre-configured upload handlers
export const uploadThumbnail = upload.single('thumbnail');
export const uploadVideo = upload.single('video');
export const uploadAvatar = upload.single('avatar');
export const uploadDocument = upload.single('document');
export const uploadLessonFiles = upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'document', maxCount: 1 },
]);
