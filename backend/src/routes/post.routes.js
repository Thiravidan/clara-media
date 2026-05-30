import { Router } from 'express';
import * as ctrl from '../controllers/post.controller.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { postSchema } from '../validators/common.validator.js';

const r = Router();
r.get('/', optionalAuth, ctrl.list);
r.get('/trending', ctrl.trending);
r.get('/search', ctrl.search);
r.get('/user/:userId', ctrl.byUser);
r.post('/', requireAuth, validate(postSchema), ctrl.create);
r.put('/:id', requireAuth, validate(postSchema), ctrl.update);
r.delete('/:id', requireAuth, ctrl.remove);
export default r;
