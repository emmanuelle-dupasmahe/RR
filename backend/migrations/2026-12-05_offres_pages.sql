-- Pages dédiées pour chaque offre : adresse propre (slug), teaser YouTube,
-- galerie de photos et avis clients.
-- À exécuter une seule fois sur chaque base (local puis VPS).
-- Les slugs des offres existantes sont remplis automatiquement au démarrage du serveur.

ALTER TABLE offres
    ADD COLUMN slug VARCHAR(120) NULL AFTER titre,
    ADD COLUMN youtube_id VARCHAR(20) NULL AFTER image_url,
    ADD UNIQUE KEY uniq_offres_slug (slug);

CREATE TABLE IF NOT EXISTS offre_photos (
    id INT NOT NULL AUTO_INCREMENT,
    offre_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    ordre INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_offre_photos_offre (offre_id),
    CONSTRAINT fk_offre_photos_offre FOREIGN KEY (offre_id) REFERENCES offres (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS offre_avis (
    id INT NOT NULL AUTO_INCREMENT,
    offre_id INT NOT NULL,
    auteur VARCHAR(100) NOT NULL,
    evenement VARCHAR(150) NULL,
    texte TEXT NOT NULL,
    ordre INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_offre_avis_offre (offre_id),
    CONSTRAINT fk_offre_avis_offre FOREIGN KEY (offre_id) REFERENCES offres (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
