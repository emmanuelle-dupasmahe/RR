-- Fiche de renseignements complète dans la demande de devis (tous les champs facultatifs).
-- À exécuter une seule fois sur chaque base (local puis VPS), après 2026-12-07_demandes_devis.sql.

ALTER TABLE demandes_devis
    ADD COLUMN type_etablissement VARCHAR(30) NULL AFTER telephone,
    ADD COLUMN type_autre VARCHAR(100) NULL AFTER type_etablissement,
    ADD COLUMN etablissement VARCHAR(150) NULL AFTER type_autre,
    ADD COLUMN fonction VARCHAR(100) NULL AFTER etablissement,
    ADD COLUMN adresse VARCHAR(255) NULL AFTER fonction,
    ADD COLUMN code_postal_ville VARCHAR(150) NULL AFTER adresse,
    ADD COLUMN cadre VARCHAR(20) NULL AFTER lieu,
    ADD COLUMN duree VARCHAR(10) NULL AFTER cadre,
    ADD COLUMN jauge VARCHAR(20) NULL AFTER duree,
    ADD COLUMN fournir_son TINYINT(1) NOT NULL DEFAULT 0 AFTER jauge,
    ADD COLUMN fournir_light TINYINT(1) NOT NULL DEFAULT 0 AFTER fournir_son,
    MODIFY message TEXT NULL;
