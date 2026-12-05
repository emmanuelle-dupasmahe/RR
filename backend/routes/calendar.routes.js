import express from 'express';
import * as calendarController from '../controllers/calendar.controller.js';
// L'import par défaut ne prend pas d'accolades { }
import authMiddleware from '../middlewares/auth.middleware.js';
import { memberOnly } from '../middlewares/role.middleware.js';

const router = express.Router();

// On place le pare-feu "authMiddleware" avant le contrôleur
router.get('/', authMiddleware, memberOnly, calendarController.getEvents);
router.post('/', authMiddleware, memberOnly, calendarController.createEvent);
router.put('/:id', authMiddleware, memberOnly, calendarController.updateEvent);
router.delete('/:id', authMiddleware, memberOnly, calendarController.deleteEvent);

export default router;
