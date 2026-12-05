// controllers/offre.controller.js
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Offre from '../models/offre.model.js';
import { extractYoutubeId } from '../utils/offre.utils.js';

const uploadsRoot = fileURLToPath(new URL('../', import.meta.url));

// Supprime un fichier "/uploads/xxx.jpg" du disque, sans bloquer si le fichier n'existe plus
async function removeUpload(url) {
    if (!url || !url.startsWith('/uploads/')) return;
    try {
        await fs.unlink(path.join(uploadsRoot, url));
    } catch {
        // fichier déjà absent : rien à faire
    }
}

// Lit le lien YouTube envoyé par le formulaire. Renvoie { id } ou { error }.
function readYoutube(value) {
    if (!value || !String(value).trim()) return { id: null };
    const id = extractYoutubeId(value);
    return id ? { id } : { error: 'Lien YouTube non reconnu (collez le lien de la vidéo, ex : https://youtu.be/xxxxxxxxxxx)' };
}

// GET /api/offres (Avec option de filtre : /api/offres?active=true)
export const getAllOffres = async (req, res) => {
    try {
        // Si true, on ne renvoie que les offres actives (pour le site public)
        const onlyActive = req.query.active === 'true';
        const offres = await Offre.findAll(onlyActive);
        res.json({ offres });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des offres' });
    }
};

// GET /api/offres/page/:slug — page publique d'une offre (lien envoyé par mail)
export const getOffrePage = async (req, res) => {
    try {
        const offre = await Offre.findBySlug(req.params.slug);
        if (!offre || !offre.is_active) {
            return res.status(404).json({ error: 'Offre introuvable' });
        }
        const [photos, avis] = await Promise.all([Offre.findPhotos(offre.id), Offre.findAvis(offre.id)]);
        res.json({ offre, photos, avis });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération de l\'offre' });
    }
};

// GET /api/offres/:id/contenu — photos et avis d'une offre (dashboard)
export const getOffreContenu = async (req, res) => {
    try {
        const { id } = req.params;
        const [photos, avis] = await Promise.all([Offre.findPhotos(id), Offre.findAvis(id)]);
        res.json({ photos, avis });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération du contenu de l\'offre' });
    }
};

// POST /api/offres
export const createOffre = async (req, res) => {
    try {
        const { titre, description, prix, is_active, slug, youtube } = req.body;
        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        if (!titre || !description) {
            return res.status(400).json({ error: 'Le titre et la description sont obligatoires' });
        }

        const yt = readYoutube(youtube);
        if (yt.error) return res.status(400).json({ error: yt.error });

        // On gère la conversion de la case à cocher (true/false) en 1 ou 0 pour MySQL
        const active = (is_active === 'false' || is_active === '0') ? 0 : 1;
        const finalSlug = await Offre.uniqueSlug(slug?.trim() || titre);

        await Offre.create(titre, finalSlug, description, prix || 'Sur devis', image_url, yt.id, active);
        res.status(201).json({ message: 'Offre créée avec succès !', slug: finalSlug });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Impossible de créer l\'offre' });
    }
};

// PUT /api/offres/:id
export const updateOffre = async (req, res) => {
    try {
        const { id } = req.params;
        const { titre, description, prix, is_active, existing_image, slug, youtube } = req.body;

        if (!titre || !description) {
            return res.status(400).json({ error: 'Le titre et la description sont obligatoires' });
        }

        const current = await Offre.findById(id);
        if (!current) {
            return res.status(404).json({ error: 'Offre non trouvée' });
        }

        const yt = readYoutube(youtube);
        if (yt.error) return res.status(400).json({ error: yt.error });

        // Si une nouvelle image est uploadée, on l'utilise, sinon on garde l'ancienne (existing_image)
        const image_url = req.file ? `/uploads/${req.file.filename}` : (existing_image || null);
        const active = (is_active === 'false' || is_active === '0') ? 0 : 1;

        // L'adresse de la page ne change que si on la modifie explicitement :
        // renommer l'offre ne doit pas casser les liens déjà envoyés par mail.
        const finalSlug = slug?.trim()
            ? await Offre.uniqueSlug(slug.trim(), current.id)
            : (current.slug || await Offre.uniqueSlug(titre, current.id));

        await Offre.update(id, titre, finalSlug, description, prix, image_url, yt.id, active);
        res.json({ message: 'Offre mise à jour avec succès', slug: finalSlug });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la modification' });
    }
};

// DELETE /api/offres/:id
export const deleteOffre = async (req, res) => {
    try {
        const { id } = req.params;
        const photos = await Offre.findPhotos(id);
        const success = await Offre.delete(id);

        if (!success) {
            return res.status(404).json({ error: 'Offre non trouvée' });
        }

        await Promise.all(photos.map(p => removeUpload(p.image_url)));
        res.json({ message: 'Offre supprimée avec succès' });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la suppression' });
    }
};

// POST /api/offres/:id/photos (plusieurs fichiers, champ "photos")
export const addOffrePhotos = async (req, res) => {
    try {
        const { id } = req.params;
        const files = req.files || [];

        if (files.length === 0) {
            return res.status(400).json({ error: 'Aucune photo envoyée' });
        }

        const offre = await Offre.findById(id);
        if (!offre) {
            await Promise.all(files.map(f => removeUpload(`/uploads/${f.filename}`)));
            return res.status(404).json({ error: 'Offre non trouvée' });
        }

        await Offre.addPhotos(id, files.map(f => `/uploads/${f.filename}`));
        res.status(201).json({ message: `${files.length} photo(s) ajoutée(s)` });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Impossible d\'ajouter les photos' });
    }
};

// DELETE /api/offres/photos/:photoId
export const deleteOffrePhoto = async (req, res) => {
    try {
        const photo = await Offre.findPhotoById(req.params.photoId);
        if (!photo) {
            return res.status(404).json({ error: 'Photo non trouvée' });
        }
        await Offre.deletePhoto(photo.id);
        await removeUpload(photo.image_url);
        res.json({ message: 'Photo supprimée' });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la suppression de la photo' });
    }
};

// POST /api/offres/:id/avis
export const createOffreAvis = async (req, res) => {
    try {
        const { id } = req.params;
        const { auteur, evenement, texte } = req.body;

        if (!auteur?.trim() || !texte?.trim()) {
            return res.status(400).json({ error: 'Le nom et le texte de l\'avis sont obligatoires' });
        }

        const offre = await Offre.findById(id);
        if (!offre) {
            return res.status(404).json({ error: 'Offre non trouvée' });
        }

        await Offre.createAvis(id, auteur.trim(), evenement?.trim() || null, texte.trim());
        res.status(201).json({ message: 'Avis ajouté' });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Impossible d\'ajouter l\'avis' });
    }
};

// PUT /api/offres/avis/:avisId
export const updateOffreAvis = async (req, res) => {
    try {
        const { auteur, evenement, texte } = req.body;

        if (!auteur?.trim() || !texte?.trim()) {
            return res.status(400).json({ error: 'Le nom et le texte de l\'avis sont obligatoires' });
        }

        const success = await Offre.updateAvis(req.params.avisId, auteur.trim(), evenement?.trim() || null, texte.trim());
        if (!success) {
            return res.status(404).json({ error: 'Avis non trouvé' });
        }
        res.json({ message: 'Avis modifié' });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la modification de l\'avis' });
    }
};

// DELETE /api/offres/avis/:avisId
export const deleteOffreAvis = async (req, res) => {
    try {
        const success = await Offre.deleteAvis(req.params.avisId);
        if (!success) {
            return res.status(404).json({ error: 'Avis non trouvé' });
        }
        res.json({ message: 'Avis supprimé' });
    } catch (error) {
        console.error('Erreur SQL:', error);
        res.status(500).json({ error: 'Erreur lors de la suppression de l\'avis' });
    }
};
