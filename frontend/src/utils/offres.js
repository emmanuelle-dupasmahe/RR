// utils/offres.js

// Sépare "Option N°1 Concert Pop Rock" en { label: "Option N°1", titre: "Concert Pop Rock" }
export function splitTitre(titre = '') {
    const match = titre.match(/^\s*(option\s*n\s*[°º]?\s*\d+)\s*[:\-–—.]?\s*(.+)$/i);
    return match ? { label: match[1], titre: match[2] } : { label: null, titre };
}

// Adresse complète de la page d'une offre, à coller dans un mail
export function offrePublicUrl(slug) {
    return new URL(`offres/${slug}`, window.location.origin + import.meta.env.BASE_URL).href;
}
