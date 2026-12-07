// middlewares/rateLimit.middleware.js — limite simple en mémoire, par adresse IP
// Suffisant pour un petit site sur un seul serveur (les compteurs repartent à zéro au redémarrage).

export function rateLimit({ max, windowMs, message }) {
    const hits = new Map(); // ip -> [horodatages]

    // Ménage régulier pour que la mémoire ne grossisse pas
    setInterval(() => {
        const limit = Date.now() - windowMs;
        for (const [ip, times] of hits) {
            const recent = times.filter(t => t > limit);
            if (recent.length) hits.set(ip, recent); else hits.delete(ip);
        }
    }, windowMs).unref();

    return (req, res, next) => {
        const ip = req.ip || 'inconnu';
        const now = Date.now();
        const recent = (hits.get(ip) || []).filter(t => t > now - windowMs);
        if (recent.length >= max) {
            return res.status(429).json({ error: message });
        }
        hits.set(ip, recent);
        // Seules les requêtes acceptées comptent : une faute de frappe ne doit pas bloquer le visiteur
        res.on('finish', () => {
            if (res.statusCode < 400) {
                const list = hits.get(ip) || [];
                list.push(Date.now());
                hits.set(ip, list);
            }
        });
        next();
    };
}
