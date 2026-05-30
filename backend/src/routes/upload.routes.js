import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { uploadImage } from '../controllers/upload.controller.js';

const r = Router();
r.post('/upload', requireAuth, upload.single('file'), uploadImage);
export default r;
