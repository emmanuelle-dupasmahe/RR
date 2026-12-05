// middlewares/role.middleware.js
// À placer APRÈS authMiddleware (qui recharge l'utilisateur depuis la base dans req.user).

export const requireRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Accès refusé' });
    }
    next();
};

// Gestion du site (dashboard)
export const adminOnly = requireRole('admin');

// Espace du groupe (agenda…)
export const memberOnly = requireRole('admin', 'member');
