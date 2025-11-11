import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { uploadModel } from '../controllers/upload.controller.js';
import { authenticateJWT } from '../middlewares/auth.middleware.js';

const router = Router();
const UPLOAD_DIR = process.env.UPLOAD_DIR || '/usr/src/app/uploads';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const safe = path.basename(file.originalname).replace(/\s+/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 200 * 1024 * 1024 } });

router.post('/', authenticateJWT, upload.single('model'), uploadModel);

export default router;