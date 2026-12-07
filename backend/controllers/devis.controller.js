// controllers/devis.controller.js
import Devis from '../models/devis.model.js';
import Offre from '../models/offre.model.js';
import { sendDevisMail } from '../services/mail.service.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const clean = (v) => (typeof v === 'string' ? v.trim() : '');

// POST /api/devis — public : demande de devis sans compte
export const createDemande = async (req, res) => {
    try {
        // Champ piège invisible : un humain ne le remplit jamais, un robot si.
        // On fait comme si tout s'était bien passé pour ne pas renseigner le robot.
        if (clean(req.body.site_web)) {
            return res.status(201).json({ message: 'Demande envoyée' });
        }

        const nom = clean(req.body.nom);
        const email = clean(req.body.email);
        const telephone = clean(req.body.telephone);
        const lieu = clean(req.body.lieu);
        const message = clean(req.body.message);
        const date_evenement = clean(req.body.date_evenement);

        if (!nom || !email || !message) {
            return res.status(400).json({ error: 'Le nom, l\'e-mail et le message sont obligatoires.' });
        }
        if (nom.length > 100 || email.length > 150 || telephone.length > 30 || lieu.length > 150 || message.length > 5000) {
            return res.status(400).json({ error: 'Un des champs est trop long.' });
        }
        if (!EMAIL_RE.test(email)) {
            return res.status(400).json({ error: 'L\'adresse e-mail n\'est pas valide.' });
        }
        if (date_evenement && (!DATE_RE.test(date_evenement) || Number.isNaN(Date.parse(date_evenement)))) {
            return res.status(400).json({ error: 'La date de l\'événement n\'est pas valide.' });
        }

        // Offre choisie : uniquement une offre existante et active
        let offre = null;
        const offreId = Number(req.body.offre_id);
        if (Number.isInteger(offreId) && offreId > 0) {
            const found = await Offre.findById(offreId);
            if (found && found.is_active) offre = found;
        }

        const demande = {
            nom,
            email,
            telephone: telephone || null,
            offre_id: offre ? offre.id : null,
            date_evenement: date_evenement || null,
            lieu: lieu || null,
            message
        };
        const id = await Devis.create(demande);

        // La demande est enregistrée : un e-mail en échec ne doit pas faire échouer l'envoi du visiteur
        try {
            const sent = await sendDevisMail({ ...demande, offre_titre: offre?.titre });
            if (sent) await Devis.markEmailSent(id);
        } catch (mailError) {
            console.error('Erreur envoi e-mail devis :', mailError.message);
        }

        res.status(201).json({ message: 'Demande envoyée' });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Impossible d\'envoyer la demande pour le moment.' });
    }
};

// GET /api/devis — dashboard
export const getAllDemandes = async (req, res) => {
    try {
        const demandes = await Devis.findAll();
        res.json({ demandes });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des demandes' });
    }
};

// PUT /api/devis/:id — dashboard : marquer traitée / à traiter
export const updateDemande = async (req, res) => {
    try {
        const success = await Devis.setTraitee(req.params.id, Boolean(req.body.traitee));
        if (!success) return res.status(404).json({ error: 'Demande non trouvée' });
        res.json({ message: 'Demande mise à jour' });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la mise à jour' });
    }
};

// DELETE /api/devis/:id — dashboard
export const deleteDemande = async (req, res) => {
    try {
        const success = await Devis.delete(req.params.id);
        if (!success) return res.status(404).json({ error: 'Demande non trouvée' });
        res.json({ message: 'Demande supprimée' });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la suppression' });
    }
};
