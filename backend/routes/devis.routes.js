// routes/devis.routes.js
import express from 'express';
import { createDemande, getAllDemandes, updateDemande, deleteDemande } from '../controllers/devis.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { adminOnly } from '../middlewares/role.middleware.js';
import { rateLimit } from '../middlewares/rateLimit.middleware.js';

const router = express.Router();

// Public : demande de devis sans compte (5 envois max par heure et par visiteur)
router.post('/', rateLimit({
    max: 5,
    windowMs: 60 * 60 * 1000,
    message: 'Trop de demandes envoyées. Réessayez plus tard ou appelez-nous directement.'
}), createDemande);

// Dashboard
router.get('/', authMiddleware, adminOnly, getAllDemandes);
router.put('/:id', authMiddleware, adminOnly, updateDemande);
router.delete('/:id', authMiddleware, adminOnly, deleteDemande);

export default router;
