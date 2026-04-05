import { Router } from 'express';
import { listUsers, getUserSignatures } from '../controllers/usersController.js';

const router = Router();

router.get('/', listUsers);
router.get('/signatures', getUserSignatures);

export default router;
