// models/devis.model.js
import db from '../config/db.js';

class Devis {
    // Toutes les demandes, les plus récentes d'abord, avec le titre de l'offre choisie
    static async findAll() {
        const [rows] = await db.query(
            `SELECT d.*, DATE_FORMAT(d.date_evenement, '%Y-%m-%d') AS date_evenement, o.titre AS offre_titre
             FROM demandes_devis d
             LEFT JOIN offres o ON o.id = d.offre_id
             ORDER BY d.created_at DESC, d.id DESC`
        );
        return rows;
    }

    static async create({ nom, email, telephone, offre_id, date_evenement, lieu, message }) {
        const [result] = await db.query(
            `INSERT INTO demandes_devis (nom, email, telephone, offre_id, date_evenement, lieu, message)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [nom, email, telephone, offre_id, date_evenement, lieu, message]
        );
        return result.insertId;
    }

    static async markEmailSent(id) {
        await db.query('UPDATE demandes_devis SET email_envoye = 1 WHERE id = ?', [id]);
    }

    static async setTraitee(id, traitee) {
        const [result] = await db.query('UPDATE demandes_devis SET traitee = ? WHERE id = ?', [traitee ? 1 : 0, id]);
        return result.affectedRows > 0;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM demandes_devis WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

export default Devis;
