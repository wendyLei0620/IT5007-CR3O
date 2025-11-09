import { Router } from 'express';
import { listModels } from '../controllers/model.controller.js';

const router = Router();

router.get('/', listModels);

// optional
router.get('/refresh', (req, res) => {
    req.query.refresh = '1';
    return listModels(req, res);
});



export default router;