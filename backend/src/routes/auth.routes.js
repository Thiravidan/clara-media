import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema, forgotSchema, resetSchema } from '../validators/auth.validator.js';

const r = Router();
r.post('/register', validate(registerSchema), ctrl.register);
r.post('/login', validate(loginSchema), ctrl.login);
r.post('/logout', ctrl.logout);
r.post('/refresh', ctrl.refresh);
r.get('/verify/:token', ctrl.verify);
r.post('/forgot-password', validate(forgotSchema), ctrl.forgot);
r.post('/reset-password', validate(resetSchema), ctrl.reset);
export default r;
