// routes/livredor.routes.js
import express from 'express';
import {
    getAllPublicMessages,
    createMessage,
    addResponse,
    getAllMessages,
    deleteMessage
} from '../controllers/livredor.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { adminOnly } from '../middlewares/role.middleware.js';

const router = express.Router();

// Routes spécifiques d'abord (avant les routes avec :id)
router.get('/admin/all', authMiddleware, adminOnly, getAllMessages);

// Puis les routes génériques
router.get('/', getAllPublicMessages);
router.post('/', authMiddleware, createMessage);
router.put('/:id/reponse', authMiddleware, adminOnly, addResponse);
router.delete('/:id', authMiddleware, adminOnly, deleteMessage);

export default router;