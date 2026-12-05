// routes/auth.routes.js
import { Router } from 'express';
import {
    register,
    login,
    getProfile,
    getAllUsers,
    updateUserRole,
    deleteUser
} from '../controllers/auth.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { adminOnly } from '../middlewares/role.middleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getProfile);
router.get('/users', authMiddleware, adminOnly, getAllUsers);
router.put('/users/:id/role', authMiddleware, adminOnly, updateUserRole);
router.delete('/users/:id', authMiddleware, adminOnly, deleteUser);

export default router;