import { Router } from 'express';
import * as ctrl from '../controllers/message.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { messageSchema } from '../validators/common.validator.js';

const r = Router();
r.get('/messages', requireAuth, ctrl.inbox);
r.get('/messages/:userId', requireAuth, ctrl.conversation);
r.post('/messages', requireAuth, validate(messageSchema), ctrl.send);
r.get('/notifications', requireAuth, ctrl.notifications);
r.post('/notifications/read', requireAuth, ctrl.markNotificationsRead);
export default r;
