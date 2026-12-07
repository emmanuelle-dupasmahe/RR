// components/DevisForm.jsx — demande de devis ouverte à tous, sans compte
// Reprend la fiche de renseignements du groupe ; seuls le nom et l'e-mail sont obligatoires.
import { useState, useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { devisService, offreService } from '../services/api';
import { splitTitre } from '../utils/offres';
import { TYPES_ETABLISSEMENT, CADRES, DUREES, JAUGES } from '../utils/devisOptions';

const empty = {
    nom: '', email: '', telephone: '',
    type_etablissement: '', type_autre: '', etablissement: '', fonction: '', adresse: '', code_postal_ville: '',
    offre_id: '', date_evenement: '', lieu: '', cadre: '', duree: '', jauge: '',
    fournir_son: false, fournir_light: false,
    message: '', site_web: ''
};

const labelClass = 'block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2';
const inputClass = 'w-full p-3 bg-gray-50 dark:bg-black border border-gray-200 dark:border-white/10 text-black dark:text-white focus:outline-none focus:border-primary rounded-lg transition-all text-sm';
const chipClass = 'inline-block cursor-pointer select-none px-3 py-2 rounded-lg border text-sm transition-colors border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black text-gray-700 dark:text-gray-300 hover:border-primary peer-checked:bg-primary peer-checked:border-primary peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-primary';

function SousTitre({ children }) {
    return (
        <h3 className="text-sm font-black uppercase tracking-widest text-black dark:text-white border-b border-gray-200 dark:border-white/10 pb-2 mb-4 mt-2">
            {children}
        </h3>
    );
}

// Choix unique en « pastilles » ; un second clic sur la pastille choisie la décoche (tout est facultatif)
function Choix({ legend, name, options, value, onSelect }) {
    return (
        <fieldset className="border-0 p-0 m-0 min-w-0">
            <legend className={labelClass}>{legend}</legend>
            <div className="flex flex-wrap gap-2">
                {Object.entries(options).map(([val, label]) => (
                    <label key={val}>
                        <input
                            type="radio"
                            name={name}
                            value={val}
                            checked={value === val}
                            onChange={() => {}}
                            onClick={() => onSelect(value === val ? '' : val)}
                            className="peer sr-only"
                        />
                        <span className={chipClass}>{label}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function Case({ label, checked, onChange }) {
    return (
        <label className="flex items-center gap-3 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" checked={checked} onChange={onChange} className="w-5 h-5 accent-primary cursor-pointer" />
            {label}
        </label>
    );
}

function DevisForm() {
    const [form, setForm] = useState(empty);
    const [offres, setOffres] = useState([]);
    const [status, setStatus] = useState({ type: '', text: '' });
    const [sending, setSending] = useState(false);
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const sectionRef = useRef(null);
    const offreSlug = searchParams.get('offre');

    // Liste des offres, et présélection de l'offre d'où vient le visiteur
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

    const set = (field, value) => setForm(f => ({ ...f, [field]: value }));
    const update = (field) => (e) => set(field, e.target.value);
    const toggle = (field) => (e) => set(field, e.target.checked);

    const formules = Object.fromEntries(offres.map(o => [String(o.id), splitTitre(o.titre).titre]));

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
            sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <section id="devis" ref={sectionRef} className="scroll-mt-28 mb-12">
            <div className="text-center mb-6">
                <h2 className="text-2xl md:text-3xl font-black uppercase text-black dark:text-white m-0">
                    Demande de devis
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">
                    Sans inscription. Remplissez ce que vous savez déjà, seuls le nom et l'e-mail sont obligatoires.
                    Vous pouvez aussi appeler Éric au{' '}
                    <a href="tel:+33609978124" className="font-bold text-primary whitespace-nowrap hover:underline">06 09 97 81 24</a>.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="p-[2px] rounded-xl bg-gray-200 dark:bg-gradient-to-r dark:from-primary dark:to-black">
                <div className="bg-white dark:bg-[#0a0a0a] p-4 md:p-6 rounded-[10px] space-y-6">
                    {status.text && (
                        <div role="status" className={`p-4 rounded-lg text-sm font-bold text-center ${status.type === 'success' ? 'bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-300' : 'bg-red-100 dark:bg-red-500/10 text-red-800 dark:text-red-300'}`}>
                            {status.text}
                        </div>
                    )}

                    {/* 1. Établissement demandeur */}
                    <div>
                        <SousTitre>1. Vous et votre établissement</SousTitre>
                        <div className="space-y-4">
                            <Choix
                                legend="Type d'établissement"
                                name="type_etablissement"
                                options={TYPES_ETABLISSEMENT}
                                value={form.type_etablissement}
                                onSelect={v => set('type_etablissement', v)}
                            />
                            {form.type_etablissement === 'autre' && (
                                <div>
                                    <label htmlFor="devis-type-autre" className={labelClass}>Précisez</label>
                                    <input id="devis-type-autre" type="text" value={form.type_autre} onChange={update('type_autre')} maxLength={100} className={inputClass} />
                                </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="devis-etab" className={labelClass}>Nom de l'établissement</label>
                                    <input id="devis-etab" type="text" value={form.etablissement} onChange={update('etablissement')} maxLength={150} autoComplete="organization" className={inputClass} />
                                </div>
                                <div>
                                    <label htmlFor="devis-nom" className={labelClass}>Nom & prénom *</label>
                                    <input id="devis-nom" type="text" value={form.nom} onChange={update('nom')} required maxLength={100} autoComplete="name" className={inputClass} />
                                </div>
                                <div>
                                    <label htmlFor="devis-fonction" className={labelClass}>Fonction</label>
                                    <input id="devis-fonction" type="text" value={form.fonction} onChange={update('fonction')} maxLength={100} autoComplete="organization-title" placeholder="Maire, président, gérant…" className={inputClass} />
                                </div>
                                <div>
                                    <label htmlFor="devis-tel" className={labelClass}>Téléphone</label>
                                    <input id="devis-tel" type="tel" value={form.telephone} onChange={update('telephone')} maxLength={30} autoComplete="tel" className={inputClass} />
                                </div>
                                <div className="md:col-span-2">
                                    <label htmlFor="devis-email" className={labelClass}>E-mail *</label>
                                    <input id="devis-email" type="email" value={form.email} onChange={update('email')} required maxLength={150} autoComplete="email" className={inputClass} />
                                </div>
                                <div>
                                    <label htmlFor="devis-adresse" className={labelClass}>Adresse</label>
                                    <input id="devis-adresse" type="text" value={form.adresse} onChange={update('adresse')} maxLength={255} autoComplete="street-address" className={inputClass} />
                                </div>
                                <div>
                                    <label htmlFor="devis-cpville" className={labelClass}>Code postal & ville</label>
                                    <input id="devis-cpville" type="text" value={form.code_postal_ville} onChange={update('code_postal_ville')} maxLength={150} className={inputClass} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. Événement */}
                    <div>
                        <SousTitre>2. Votre événement</SousTitre>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="devis-date" className={labelClass}>Date souhaitée</label>
                                <input id="devis-date" type="date" value={form.date_evenement} onChange={update('date_evenement')} className={inputClass} />
                            </div>
                            <Choix legend="Intérieur / extérieur" name="cadre" options={CADRES} value={form.cadre} onSelect={v => set('cadre', v)} />
                            <div className="md:col-span-2">
                                <label htmlFor="devis-lieu" className={labelClass}>Lieu exact de l'événement</label>
                                <input id="devis-lieu" type="text" value={form.lieu} onChange={update('lieu')} maxLength={150} placeholder="Salle, place, adresse…" className={inputClass} />
                            </div>
                        </div>
                    </div>

                    {/* 3. Besoins pour la prestation */}
                    <div>
                        <SousTitre>3. La prestation souhaitée</SousTitre>
                        <div className="space-y-4">
                            {offres.length > 0 && (
                                <Choix legend="Formule" name="offre_id" options={formules} value={form.offre_id} onSelect={v => set('offre_id', v)} />
                            )}
                            <Choix legend="Durée du concert" name="duree" options={DUREES} value={form.duree} onSelect={v => set('duree', v)} />
                            <Choix legend="Jauge à sonoriser (personnes sur le lieu)" name="jauge" options={JAUGES} value={form.jauge} onSelect={v => set('jauge', v)} />
                            <fieldset className="border-0 p-0 m-0">
                                <legend className={labelClass}>Équipement à fournir par le groupe</legend>
                                <div className="flex flex-wrap gap-6">
                                    <Case label="Son" checked={form.fournir_son} onChange={toggle('fournir_son')} />
                                    <Case label="Light show" checked={form.fournir_light} onChange={toggle('fournir_light')} />
                                </div>
                            </fieldset>
                        </div>
                    </div>

                    {/* 4. Informations complémentaires */}
                    <div>
                        <SousTitre>4. Informations complémentaires</SousTitre>
                        <label htmlFor="devis-message" className="sr-only">Informations complémentaires</label>
                        <textarea
                            id="devis-message"
                            value={form.message}
                            onChange={update('message')}
                            maxLength={5000}
                            rows="5"
                            placeholder="Horaires souhaités, configuration du lieu (scène couverte, accès véhicule, alimentation électrique disponible), remarques particulières…"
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
