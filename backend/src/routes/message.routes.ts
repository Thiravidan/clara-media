import { Router } from 'express';
import * as ctrl from '../controllers/message.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { messageSchema } from '../validators/common.validator';

const r = Router();
r.get('/messages', requireAuth, ctrl.inbox);
r.get('/messages/:userId', requireAuth, ctrl.conversation);
r.post('/messages', requireAuth, validate(messageSchema), ctrl.send);
r.get('/notifications', requireAuth, ctrl.notifications);
r.post('/notifications/read', requireAuth, ctrl.markNotificationsRead);
export default r;
