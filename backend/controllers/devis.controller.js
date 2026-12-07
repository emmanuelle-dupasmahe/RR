// controllers/devis.controller.js
import Devis from '../models/devis.model.js';
import Offre from '../models/offre.model.js';
import { sendDevisMail } from '../services/mail.service.js';
import { TYPES_ETABLISSEMENT, CADRES, DUREES, JAUGES, pick } from '../utils/devis.options.js';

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

        const b = req.body;
        const nom = clean(b.nom);
        const email = clean(b.email);
        const date_evenement = clean(b.date_evenement);

        // Champs texte facultatifs et leur longueur maximale
        const textes = {
            telephone: 30, type_autre: 100, etablissement: 150, fonction: 100,
            adresse: 255, code_postal_ville: 150, lieu: 150, message: 5000
        };

        // Seuls le nom et l'e-mail sont obligatoires : il faut pouvoir répondre au client
        if (!nom || !email) {
            return res.status(400).json({ error: 'Le nom et l\'e-mail sont obligatoires.' });
        }
        if (nom.length > 100 || email.length > 150 || Object.entries(textes).some(([k, max]) => clean(b[k]).length > max)) {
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
            ...Object.fromEntries(Object.keys(textes).map(k => [k, clean(b[k]) || null])),
            type_etablissement: pick(TYPES_ETABLISSEMENT, b.type_etablissement),
            cadre: pick(CADRES, b.cadre),
            duree: pick(DUREES, b.duree),
            jauge: pick(JAUGES, b.jauge),
            fournir_son: b.fournir_son === true || b.fournir_son === 1 ? 1 : 0,
            fournir_light: b.fournir_light === true || b.fournir_light === 1 ? 1 : 0,
            offre_id: offre ? offre.id : null,
            date_evenement: date_evenement || null
        };
        // « Si autre, préciser » n'a de sens qu'avec le type « Autre »
        if (demande.type_etablissement !== 'autre') demande.type_autre = null;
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
