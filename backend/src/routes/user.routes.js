import { Router } from 'express';
import * as ctrl from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateUserSchema } from '../validators/common.validator.js';

const r = Router();
r.get('/me', requireAuth, ctrl.me);
r.get('/', ctrl.list);
r.get('/:id', ctrl.getOne);
r.put('/:id', requireAuth, validate(updateUserSchema), ctrl.update);
export default r;
