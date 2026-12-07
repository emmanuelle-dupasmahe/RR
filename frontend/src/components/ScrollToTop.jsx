// components/ScrollToTop.jsx — remonte en haut de page à chaque changement de page
import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

function ScrollToTop() {
    const { pathname, hash } = useLocation();
    const navigationType = useNavigationType();

    useEffect(() => {
        // Bouton « retour » du navigateur : il remet lui-même la position précédente.
        // Lien vers une section (#devis…) : la page gère son propre défilement.
        if (navigationType === 'POP' || hash) return;
        window.scrollTo(0, 0);
    }, [pathname, hash, navigationType]);

    return null;
}

export default ScrollToTop;
