// components/DevisForm.jsx — demande de devis ouverte à tous, sans compte
import { useState, useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { devisService, offreService } from '../services/api';
import { splitTitre } from '../utils/offres';

const empty = { nom: '', email: '', telephone: '', offre_id: '', date_evenement: '', lieu: '', message: '', site_web: '' };

const labelClass = 'block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2';
const inputClass = 'w-full p-3 bg-gray-50 dark:bg-black border border-gray-200 dark:border-white/10 text-black dark:text-white focus:outline-none focus:border-primary rounded-lg transition-all text-sm';

function DevisForm() {
    const [form, setForm] = useState(empty);
    const [offres, setOffres] = useState([]);
    const [status, setStatus] = useState({ type: '', text: '' });
    const [sending, setSending] = useState(false);
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const sectionRef = useRef(null);
    const offreSlug = searchParams.get('offre');

    // Liste des offres pour le menu, et présélection de l'offre d'où vient le visiteur
    useEffect(() => {
        offreService.getAll(true)
            .then(data => {
                const list = data.offres || [];
                setOffres(list);
                const choisie = offreSlug && list.find(o => o.slug === offreSlug || String(o.id) === offreSlug);
                if (choisie) setForm(f => (f.offre_id ? f : { ...f, offre_id: String(choisie.id) }));
            })
            .catch(() => setOffres([]));
    }, [offreSlug]);

    // Arrivée depuis le bouton « Demander un devis » : on descend jusqu'au formulaire
    useEffect(() => {
        if (location.hash === '#devis') {
            setTimeout(() => sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        }
    }, [location.hash]);

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSending(true);
        setStatus({ type: '', text: '' });
        try {
            await devisService.create({ ...form, offre_id: form.offre_id ? Number(form.offre_id) : null });
            setForm({ ...empty, offre_id: form.offre_id });
            setStatus({ type: 'success', text: 'Merci ! Votre demande a bien été envoyée. Nous revenons vers vous rapidement.' });
        } catch (error) {
            setStatus({ type: 'error', text: error.message || 'Erreur lors de l\'envoi. Vous pouvez aussi nous appeler.' });
        } finally {
            setSending(false);
        }
    };

    return (
        <section id="devis" ref={sectionRef} className="scroll-mt-28 mb-12">
            <div className="text-center mb-6">
                <h2 className="text-2xl md:text-3xl font-black uppercase text-black dark:text-white m-0">
                    Demande de devis
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">
                    Sans inscription. Vous pouvez aussi appeler Éric au{' '}
                    <a href="tel:+33609978124" className="font-bold text-primary whitespace-nowrap hover:underline">06 09 97 81 24</a>.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="p-[2px] rounded-xl bg-gray-200 dark:bg-gradient-to-r dark:from-primary dark:to-black">
                <div className="bg-white dark:bg-[#0a0a0a] p-4 md:p-6 rounded-[10px] space-y-4">
                    {status.text && (
                        <div role="status" className={`p-4 rounded-lg text-sm font-bold text-center ${status.type === 'success' ? 'bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-300' : 'bg-red-100 dark:bg-red-500/10 text-red-800 dark:text-red-300'}`}>
                            {status.text}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="devis-nom" className={labelClass}>Nom *</label>
                            <input id="devis-nom" type="text" value={form.nom} onChange={update('nom')} required maxLength={100} autoComplete="name" className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="devis-email" className={labelClass}>E-mail *</label>
                            <input id="devis-email" type="email" value={form.email} onChange={update('email')} required maxLength={150} autoComplete="email" className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="devis-tel" className={labelClass}>Téléphone</label>
                            <input id="devis-tel" type="tel" value={form.telephone} onChange={update('telephone')} maxLength={30} autoComplete="tel" className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="devis-offre" className={labelClass}>Offre</label>
                            <select id="devis-offre" value={form.offre_id} onChange={update('offre_id')} className={inputClass}>
                                <option value="">Je ne sais pas encore</option>
                                {offres.map(o => {
                                    const { label, titre } = splitTitre(o.titre);
                                    return <option key={o.id} value={o.id}>{label ? `${label} — ${titre}` : titre}</option>;
                                })}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="devis-date" className={labelClass}>Date de l'événement</label>
                            <input id="devis-date" type="date" value={form.date_evenement} onChange={update('date_evenement')} className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="devis-lieu" className={labelClass}>Lieu</label>
                            <input id="devis-lieu" type="text" value={form.lieu} onChange={update('lieu')} maxLength={150} placeholder="Ville, salle…" className={inputClass} />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="devis-message" className={labelClass}>Votre projet *</label>
                        <textarea
                            id="devis-message"
                            value={form.message}
                            onChange={update('message')}
                            required
                            maxLength={5000}
                            rows="5"
                            placeholder="Type d'événement (mariage, fête de village, festival…), nombre de personnes, horaires, questions…"
                            className={`${inputClass} resize-y`}
                        ></textarea>
                    </div>

                    {/* Champ piège anti-robots : invisible pour les visiteurs */}
                    <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                        <label htmlFor="devis-site">Ne pas remplir</label>
                        <input id="devis-site" type="text" tabIndex={-1} autoComplete="off" value={form.site_web} onChange={update('site_web')} />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <p className="text-[11px] text-gray-500 dark:text-[#777] m-0">
                            * Obligatoire. Vos informations servent uniquement à répondre à votre demande.
                        </p>
                        <button
                            type="submit"
                            disabled={sending}
                            className="bg-primary text-white px-8 py-3 font-black uppercase tracking-widest hover:bg-black dark:hover:bg-white dark:hover:text-black transition-all duration-300 rounded-sm text-[11px] shadow-lg disabled:opacity-60 disabled:cursor-wait shrink-0"
                        >
                            {sending ? 'Envoi…' : 'Envoyer ma demande'}
                        </button>
                    </div>
                </div>
            </form>
        </section>
    );
}

export default DevisForm;
