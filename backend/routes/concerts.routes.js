// routes/concerts.routes.js
import express from 'express';
import {
    getAllConcerts,
    createConcert,
    updateConcert,
    deleteConcert
} from '../controllers/concerts.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { adminOnly } from '../middlewares/role.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Routes
router.get('/', getAllConcerts);
router.post('/', authMiddleware, adminOnly, upload.single('flyer'), createConcert);
router.put('/:id', authMiddleware, adminOnly, upload.single('flyer'), updateConcert);
router.delete('/:id', authMiddleware, adminOnly, deleteConcert);

export default router;
