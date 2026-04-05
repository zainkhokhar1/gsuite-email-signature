import { Router } from 'express';
import { getSignature, updateSignature, bulkUpdate } from '../controllers/signaturesController.js';

const router = Router();

router.post('/get', getSignature);
router.post('/update', updateSignature);
router.post('/bulk-update', bulkUpdate);

export default router;
