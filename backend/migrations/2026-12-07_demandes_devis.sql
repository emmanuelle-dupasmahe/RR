-- Demandes de devis envoyées depuis la page Contact, sans compte.
-- À exécuter une seule fois sur chaque base (local puis VPS).

CREATE TABLE IF NOT EXISTS demandes_devis (
    id INT NOT NULL AUTO_INCREMENT,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    telephone VARCHAR(30) NULL,
    offre_id INT NULL,
    date_evenement DATE NULL,
    lieu VARCHAR(150) NULL,
    message TEXT NOT NULL,
    traitee TINYINT(1) NOT NULL DEFAULT 0,
    email_envoye TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_demandes_devis_created (created_at),
    CONSTRAINT fk_demandes_devis_offre FOREIGN KEY (offre_id) REFERENCES offres (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
