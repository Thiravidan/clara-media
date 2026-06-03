import { Router } from 'express';
import * as ctrl from '../controllers/social.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { commentSchema, likeSchema, followSchema } from '../validators/common.validator';

const r = Router();

// likes
r.post('/likes', requireAuth, validate(likeSchema), ctrl.toggleLike);
r.delete('/likes', requireAuth, validate(likeSchema), ctrl.toggleLike);

// comments
r.get('/comments/:postId', ctrl.listComments);
r.post('/comments', requireAuth, validate(commentSchema), ctrl.addComment);
r.delete('/comments/:id', requireAuth, ctrl.deleteComment);

// follow
r.post('/follow', requireAuth, validate(followSchema), ctrl.toggleFollow);
r.delete('/follow', requireAuth, validate(followSchema), ctrl.toggleFollow);
r.get('/followers/:userId', ctrl.followers);
r.get('/following/:userId', ctrl.following);

export default r;
