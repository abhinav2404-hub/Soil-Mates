import { Router } from 'express';
import { register, login, getMe, logout, googleAuth } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);

export default router;

