// routes/offre.routes.js
import express from 'express';
import {
    getAllOffres, getOffrePage, getOffreContenu,
    createOffre, updateOffre, deleteOffre,
    addOffrePhotos, deleteOffrePhoto,
    createOffreAvis, updateOffreAvis, deleteOffreAvis
} from '../controllers/offre.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Routes publiques : liste des offres et page dédiée d'une offre
router.get('/', getAllOffres);
router.get('/page/:slug', getOffrePage);

// Routes protégées : gestion des offres depuis le dashboard
router.post('/', authMiddleware, upload.single('image'), createOffre);
router.put('/:id', authMiddleware, upload.single('image'), updateOffre);
router.delete('/:id', authMiddleware, deleteOffre);

// Photos de la galerie d'une offre
router.get('/:id/contenu', authMiddleware, getOffreContenu);
router.post('/:id/photos', authMiddleware, upload.array('photos', 30), addOffrePhotos);
router.delete('/photos/:photoId', authMiddleware, deleteOffrePhoto);

// Avis clients d'une offre
router.post('/:id/avis', authMiddleware, createOffreAvis);
router.put('/avis/:avisId', authMiddleware, updateOffreAvis);
router.delete('/avis/:avisId', authMiddleware, deleteOffreAvis);

export default router;
