// models/offre.model.js
import db from '../config/db.js';
import { slugify } from '../utils/offre.utils.js';

class Offre {
    // Récupérer les offres (avec l'option de ne filtrer que les offres actives pour le site public)
    static async findAll(onlyActive = false) {
        let query = 'SELECT * FROM offres';
        if (onlyActive) {
            query += ' WHERE is_active = 1';
        }
        query += ' ORDER BY id ASC';

        const [rows] = await db.query(query);
        return rows;
    }

    // Trouver une offre spécifique par son ID
    static async findById(id) {
        const [rows] = await db.query('SELECT * FROM offres WHERE id = ?', [id]);
        return rows[0];
    }

    // Trouver une offre par son adresse (slug) — un ID numérique est aussi accepté
    static async findBySlug(slugOrId) {
        const [rows] = await db.query('SELECT * FROM offres WHERE slug = ? LIMIT 1', [slugOrId]);
        if (rows[0]) return rows[0];
        return /^\d+$/.test(slugOrId) ? Offre.findById(Number(slugOrId)) : undefined;
    }

    // Génère un slug libre à partir d'un texte (ajoute -2, -3… si déjà pris)
    static async uniqueSlug(source, excludeId = null) {
        const base = slugify(source);
        let candidate = base;
        let n = 2;
        // eslint-disable-next-line no-constant-condition
        while (true) {
            const [rows] = await db.query(
                'SELECT id FROM offres WHERE slug = ? AND id <> ?',
                [candidate, excludeId ?? 0]
            );
            if (rows.length === 0) return candidate;
            candidate = `${base}-${n++}`;
        }
    }

    // Remplit le slug des offres qui n'en ont pas encore (offres créées avant la migration)
    static async ensureSlugs() {
        const [rows] = await db.query('SELECT id, titre FROM offres WHERE slug IS NULL OR slug = ""');
        for (const row of rows) {
            const slug = await Offre.uniqueSlug(row.titre, row.id);
            await db.query('UPDATE offres SET slug = ? WHERE id = ?', [slug, row.id]);
        }
    }

    // Créer une nouvelle offre
    static async create(titre, slug, description, prix, image_url, youtube_id, is_active = 1) {
        const [result] = await db.query(
            'INSERT INTO offres (titre, slug, description, prix, image_url, youtube_id, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [titre, slug, description, prix, image_url, youtube_id, is_active]
        );
        return result.insertId;
    }

    // Mettre à jour une offre existante
    static async update(id, titre, slug, description, prix, image_url, youtube_id, is_active) {
        const [result] = await db.query(
            'UPDATE offres SET titre = ?, slug = ?, description = ?, prix = ?, image_url = ?, youtube_id = ?, is_active = ? WHERE id = ?',
            [titre, slug, description, prix, image_url, youtube_id, is_active, id]
        );
        return result.affectedRows > 0;
    }

    // Supprimer une offre (photos et avis supprimés en cascade)
    static async delete(id) {
        const [result] = await db.query('DELETE FROM offres WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    // --- PHOTOS DE LA GALERIE ---
    static async findPhotos(offreId) {
        const [rows] = await db.query(
            'SELECT * FROM offre_photos WHERE offre_id = ? ORDER BY ordre ASC, id ASC',
            [offreId]
        );
        return rows;
    }

    static async addPhotos(offreId, imageUrls) {
        if (imageUrls.length === 0) return;
        const [[{ maxOrdre }]] = await db.query(
            'SELECT COALESCE(MAX(ordre), 0) AS maxOrdre FROM offre_photos WHERE offre_id = ?',
            [offreId]
        );
        const values = imageUrls.map((url, i) => [offreId, url, maxOrdre + i + 1]);
        await db.query('INSERT INTO offre_photos (offre_id, image_url, ordre) VALUES ?', [values]);
    }

    static async findPhotoById(photoId) {
        const [rows] = await db.query('SELECT * FROM offre_photos WHERE id = ?', [photoId]);
        return rows[0];
    }

    static async deletePhoto(photoId) {
        const [result] = await db.query('DELETE FROM offre_photos WHERE id = ?', [photoId]);
        return result.affectedRows > 0;
    }

    // --- AVIS CLIENTS ---
    static async findAvis(offreId) {
        const [rows] = await db.query(
            'SELECT * FROM offre_avis WHERE offre_id = ? ORDER BY ordre ASC, id DESC',
            [offreId]
        );
        return rows;
    }

    static async createAvis(offreId, auteur, evenement, texte) {
        const [result] = await db.query(
            'INSERT INTO offre_avis (offre_id, auteur, evenement, texte) VALUES (?, ?, ?, ?)',
            [offreId, auteur, evenement, texte]
        );
        return result.insertId;
    }

    static async updateAvis(avisId, auteur, evenement, texte) {
        const [result] = await db.query(
            'UPDATE offre_avis SET auteur = ?, evenement = ?, texte = ? WHERE id = ?',
            [auteur, evenement, texte, avisId]
        );
        return result.affectedRows > 0;
    }

    static async deleteAvis(avisId) {
        const [result] = await db.query('DELETE FROM offre_avis WHERE id = ?', [avisId]);
        return result.affectedRows > 0;
    }
}

export default Offre;
