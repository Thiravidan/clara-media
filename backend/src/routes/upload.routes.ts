import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { uploadImage } from '../controllers/upload.controller';

const r = Router();
r.post('/upload', requireAuth, upload.single('file'), uploadImage);
export default r;
