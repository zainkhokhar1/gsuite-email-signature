import { Router } from 'express';
import { listImages, deleteImage } from '../controllers/galleryController.js';

const router = Router();

router.get('/', listImages);
router.delete('/:id', deleteImage);

export default router;
