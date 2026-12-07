// services/mail.service.js — envoi des e-mails (configuration EMAIL_* du .env)
import nodemailer from 'nodemailer';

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

    const lignes = [
        ['Nom', demande.nom],
        ['E-mail', demande.email],
        ['Téléphone', demande.telephone],
        ['Offre', demande.offre_titre],
        ["Date de l'événement", formatDate(demande.date_evenement)],
        ['Lieu', demande.lieu]
    ].filter(([, v]) => v);

    const text = [
        'Nouvelle demande de devis reçue sur resrock.fr',
        '',
        ...lignes.map(([k, v]) => `${k} : ${v}`),
        '',
        'Message :',
        demande.message,
        '',
        'Répondez directement à cet e-mail pour écrire au client.'
    ].join('\n');

    const html = `
        <h2 style="font-family:sans-serif">Nouvelle demande de devis</h2>
        <table style="font-family:sans-serif;border-collapse:collapse">
            ${lignes.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;font-weight:bold">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`).join('')}
        </table>
        <p style="font-family:sans-serif;font-weight:bold;margin-top:16px">Message :</p>
        <p style="font-family:sans-serif;white-space:pre-line">${escapeHtml(demande.message)}</p>
        <p style="font-family:sans-serif;color:#666;font-size:12px">Répondez directement à cet e-mail pour écrire au client.</p>`;

    const sujetOffre = demande.offre_titre ? ` — ${demande.offre_titre.replace(/\s+/g, ' ').trim()}` : '';

    await transport.sendMail({
        from: `"Site Reservoir Rock" <${process.env.EMAIL_USER}>`,
        to,
        replyTo: { name: demande.nom, address: demande.email },
        subject: `Demande de devis${sujetOffre} — ${demande.nom}`,
        text,
        html
    });
    return true;
}
