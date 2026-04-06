import { Router } from 'express';
import { signup, login, refresh, logout, getMe } from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { authRateLimit } from '../middleware/rateLimit.middleware';

const router = Router();

// Public routes with strict rate limiting
router.post('/signup', authRateLimit, signup);
router.post('/login', authRateLimit, login);
router.post('/refresh', authRateLimit, refresh);

// Protected routes
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, getMe);

export default router;
