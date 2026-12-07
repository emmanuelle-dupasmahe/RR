// services/mail.service.js — envoi des e-mails (configuration EMAIL_* du .env)
import nodemailer from 'nodemailer';
import { TYPES_ETABLISSEMENT, CADRES, DUREES, JAUGES } from '../utils/devis.options.js';

let transporter = null;

function getTransporter() {
    const { EMAIL_SERVER_HOST, EMAIL_SERVER_PORT, EMAIL_USER, EMAIL_PASS } = process.env;
    if (!EMAIL_SERVER_HOST || !EMAIL_USER || !EMAIL_PASS) return null;
    if (!transporter) {
        const port = Number(EMAIL_SERVER_PORT) || 465;
        transporter = nodemailer.createTransport({
            host: EMAIL_SERVER_HOST,
            port,
            secure: port === 465,
            auth: { user: EMAIL_USER, pass: EMAIL_PASS }
        });
    }
    return transporter;
}

const escapeHtml = (s = '') => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// "2026-06-20" -> "20/06/2026"
const formatDate = (d) => (d ? d.split('-').reverse().join('/') : '');

// Envoie la demande de devis au groupe. Renvoie true si l'e-mail est parti.
export async function sendDevisMail(demande) {
    const transport = getTransporter();
    const to = process.env.EMAIL_DEST;
    if (!transport || !to) {
        console.warn('E-mail de devis non envoyé : configuration EMAIL_* incomplète dans le .env');
        return false;
    }

    const d = demande;
    let typeEtab = TYPES_ETABLISSEMENT[d.type_etablissement];
    if (d.type_etablissement === 'autre' && d.type_autre) typeEtab = `Autre : ${d.type_autre}`;
    const equipement = [d.fournir_son && 'Son', d.fournir_light && 'Light show'].filter(Boolean).join(' + ');

    // Mêmes rubriques que la fiche de renseignements ; les lignes vides sont omises
    const sections = [
        ['1. Établissement demandeur', [
            ["Type d'établissement", typeEtab],
            ["Nom de l'établissement", d.etablissement],
            ['Nom & prénom', d.nom],
            ['Fonction', d.fonction],
            ['Téléphone', d.telephone],
            ['E-mail', d.email],
            ['Adresse', d.adresse],
            ['Code postal & ville', d.code_postal_ville],
            ['Date souhaitée', formatDate(d.date_evenement)],
            ['Intérieur / extérieur', CADRES[d.cadre]],
            ["Lieu exact de l'événement", d.lieu]
        ]],
        ['2. Besoins pour la prestation', [
            ['Formule', d.offre_titre ? d.offre_titre.replace(/\s+/g, ' ').trim() : null],
            ['Durée', DUREES[d.duree]],
            ['Jauge à sonoriser', JAUGES[d.jauge]],
            ['Équipement à fournir', equipement]
        ]]
    ].map(([titre, lignes]) => [titre, lignes.filter(([, v]) => v)]).filter(([, lignes]) => lignes.length);

    const text = [
        'Nouvelle demande de devis reçue sur resrock.fr',
        ...sections.flatMap(([titre, lignes]) => ['', titre.toUpperCase(), ...lignes.map(([k, v]) => `${k} : ${v}`)]),
        ...(d.message ? ['', '3. INFORMATIONS COMPLÉMENTAIRES', d.message] : []),
        '',
        'Répondez directement à cet e-mail pour écrire au client.'
    ].join('\n');

    const h3 = (t) => `<h3 style="font-family:sans-serif;background:#1f2937;color:#fff;padding:6px 10px;margin:20px 0 8px;font-size:14px;text-transform:uppercase">${escapeHtml(t)}</h3>`;
    const html = `
        <h2 style="font-family:sans-serif">Nouvelle demande de devis</h2>
        ${sections.map(([titre, lignes]) => `${h3(titre)}
        <table style="font-family:sans-serif;border-collapse:collapse">
            ${lignes.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;font-weight:bold;vertical-align:top">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`).join('')}
        </table>`).join('')}
        ${d.message ? `${h3('3. Informations complémentaires')}
        <p style="font-family:sans-serif;white-space:pre-line">${escapeHtml(d.message)}</p>` : ''}
        <p style="font-family:sans-serif;color:#666;font-size:12px;margin-top:20px">Répondez directement à cet e-mail pour écrire au client.</p>`;

    const sujetOffre = demande.offre_titre ? ` — ${demande.offre_titre.replace(/\s+/g, ' ').trim()}` : '';

    await transport.sendMail({
        from: `"Site Reservoir Rock" <${process.env.EMAIL_USER}>`,
        to,
        replyTo: { name: demande.nom, address: demande.email },
        subject: `Demande de devis${sujetOffre} — ${demande.nom}${demande.etablissement ? ` (${demande.etablissement})` : ''}`,
        text,
        html
    });
    return true;
}
