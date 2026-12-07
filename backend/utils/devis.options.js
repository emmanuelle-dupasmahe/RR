// utils/devis.options.js — choix possibles de la fiche de demande de devis
// (même liste dans frontend/src/utils/devisOptions.js)

export const TYPES_ETABLISSEMENT = {
    mairie: 'Mairie',
    comite_fetes: 'Comité des fêtes',
    salle_concert: 'Salle de concert',
    camping: 'Camping',
    pub: 'Pub',
    restaurant: 'Restaurant',
    producteur: 'Producteur',
    autre: 'Autre'
};

export const CADRES = {
    interieur: 'Intérieur',
    exterieur: 'Extérieur'
};

export const DUREES = {
    '2h30': 'Concert 2h30',
    '1h45': 'Concert 1h45'
};

export const JAUGES = {
    '250': 'Moins de 250 personnes',
    '500': 'Moins de 500 personnes',
    '1000': 'Moins de 1 000 personnes',
    autre: 'Autre, nous contacter'
};

// Renvoie la valeur si elle fait partie de la liste, sinon null
export const pick = (liste, value) => (typeof value === 'string' && Object.hasOwn(liste, value) ? value : null);
