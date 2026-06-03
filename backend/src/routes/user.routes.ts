import { Router } from 'express';
import * as ctrl from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateUserSchema } from '../validators/common.validator';

const r = Router();
r.get('/me', requireAuth, ctrl.me);
r.get('/', ctrl.list);
r.get('/:id', ctrl.getOne);
r.put('/:id', requireAuth, validate(updateUserSchema), ctrl.update);
export default r;
