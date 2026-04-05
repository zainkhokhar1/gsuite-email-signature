import { Router } from 'express';
import { getAudit } from '../controllers/auditController.js';

const router = Router();

router.get('/', getAudit);

export default router;
