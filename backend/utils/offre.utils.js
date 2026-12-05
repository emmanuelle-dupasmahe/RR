// utils/offre.utils.js

// "Option N°1 Concert POP ROCK" -> "concert-pop-rock"
// Le préfixe "Option N°x" est retiré pour que l'adresse reste parlante même si l'ordre change.
export function slugify(titre = '') {
    const sansOption = titre.replace(/^\s*option\s*n\s*[°º]?\s*\d+\s*[:\-–—.]?\s*/i, '');
    return (sansOption || titre)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/&/g, ' ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100) || 'offre';
}

// Accepte un ID brut ou n'importe quel lien YouTube (watch, youtu.be, shorts, embed)
// et renvoie l'ID de 11 caractères, ou null si rien n'est reconnu.
export function extractYoutubeId(input = '') {
    const value = String(input).trim();
    if (!value) return null;
    if (/^[\w-]{11}$/.test(value)) return value;
    const match = value.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
    return match ? match[1] : null;
}
