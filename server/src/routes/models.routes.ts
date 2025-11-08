import { Router } from 'express';
import { listModels } from '../controllers/model.controller.js';
import { upload3DFile } from '../middlewares/upload.middleware.js';
import { upload3DFileController } from '../controllers/uploads.controller.js';
import { authenticateJWT } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', listModels);

// optional
router.get('/refresh', (req, res) => {
    req.query.refresh = '1';
    return listModels(req, res);
});

// Upload 3D file route
router.post('/upload', authenticateJWT, upload3DFile, upload3DFileController);

export default router;