// routes/offre.routes.js
import express from 'express';
import {
    getAllOffres, getOffrePage, getOffreContenu,
    createOffre, updateOffre, deleteOffre,
    addOffrePhotos, deleteOffrePhoto,
    createOffreAvis, updateOffreAvis, deleteOffreAvis
} from '../controllers/offre.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { adminOnly } from '../middlewares/role.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Routes publiques : liste des offres et page dédiée d'une offre
router.get('/', getAllOffres);
router.get('/page/:slug', getOffrePage);

// Routes protégées : gestion des offres depuis le dashboard
router.post('/', authMiddleware, adminOnly, upload.single('image'), createOffre);
router.put('/:id', authMiddleware, adminOnly, upload.single('image'), updateOffre);
router.delete('/:id', authMiddleware, adminOnly, deleteOffre);

// Photos de la galerie d'une offre
router.get('/:id/contenu', authMiddleware, adminOnly, getOffreContenu);
router.post('/:id/photos', authMiddleware, adminOnly, upload.array('photos', 30), addOffrePhotos);
router.delete('/photos/:photoId', authMiddleware, adminOnly, deleteOffrePhoto);

// Avis clients d'une offre
router.post('/:id/avis', authMiddleware, adminOnly, createOffreAvis);
router.put('/avis/:avisId', authMiddleware, adminOnly, updateOffreAvis);
router.delete('/avis/:avisId', authMiddleware, adminOnly, deleteOffreAvis);

export default router;
