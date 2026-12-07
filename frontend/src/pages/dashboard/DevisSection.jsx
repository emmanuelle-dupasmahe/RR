// pages/dashboard/DevisSection.jsx — demandes de devis envoyées depuis la page Contact
import { useState, useEffect, useCallback } from 'react';
import { devisService } from '../../services/api';

const formatDateTime = (value) => new Date(value).toLocaleString('fr-FR', {
    timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
});

// Une colonne DATE arrive en "2026-06-20T00:00:00.000Z" ou "2026-06-20" : on garde la partie date
const formatEventDate = (value) => (value ? String(value).slice(0, 10).split('-').reverse().join('/') : '');

function DevisSection({ SectionTitle, requestConfirm }) {
    const [demandes, setDemandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtre, setFiltre] = useState('a_traiter'); // a_traiter | toutes

    const fetchDemandes = useCallback(async () => {
        try {
            const data = await devisService.getAll();
            setDemandes(data.demandes || []);
        } catch (error) {
            alert(`Erreur : ${error.message}`);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDemandes();
    }, [fetchDemandes]);

    const toggleTraitee = async (demande) => {
        try {
            await devisService.setTraitee(demande.id, !demande.traitee);
            fetchDemandes();
        } catch (error) {
            alert(`Erreur : ${error.message}`);
        }
    };

    const handleDelete = (id) => {
        requestConfirm('Supprimer définitivement cette demande de devis ?', async () => {
            try {
                await devisService.delete(id);
                fetchDemandes();
            } catch (error) {
                alert(`Erreur : ${error.message}`);
            }
        });
    };

    const aTraiter = demandes.filter(d => !d.traitee).length;
    const visibles = filtre === 'a_traiter' ? demandes.filter(d => !d.traitee) : demandes;

    const filtreBtn = (value, label) => (
        <button
            type="button"
            onClick={() => setFiltre(value)}
            className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-colors ${filtre === value ? 'bg-[#e3181f] text-white' : 'bg-white dark:bg-[#0a0a0a] text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10 hover:text-black dark:hover:text-white'}`}
        >
            {label}
        </button>
    );

    return (
        <section className="bg-gray-50 dark:bg-[#111] p-6 md:p-8 rounded-2xl border border-gray-200 dark:border-white/5">
            <SectionTitle subtitle="Envoyées depuis la page Contact, sans inscription">Demandes de devis</SectionTitle>

            <div className="flex flex-wrap gap-2 mb-6">
                {filtreBtn('a_traiter', `À traiter (${aTraiter})`)}
                {filtreBtn('toutes', `Toutes (${demandes.length})`)}
            </div>

            {loading ? (
                <p className="text-gray-500 italic">Chargement…</p>
            ) : visibles.length === 0 ? (
                <p className="text-gray-500 italic">
                    {filtre === 'a_traiter' ? 'Aucune demande à traiter.' : 'Aucune demande de devis pour le moment.'}
                </p>
            ) : (
                <ul className="space-y-4 list-none p-0 m-0">
                    {visibles.map(d => (
                        <li
                            key={d.id}
                            className={`bg-white dark:bg-[#0a0a0a] rounded-xl border p-5 md:p-6 ${d.traitee ? 'border-gray-200 dark:border-white/5 opacity-70' : 'border-[#e3181f]/40'}`}
                        >
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-4">
                                <div>
                                    <p className="font-black uppercase tracking-wide text-lg m-0">{d.nom}</p>
                                    <p className="text-xs text-gray-500 m-0 mt-1">Reçue le {formatDateTime(d.created_at)}</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {d.traitee ? (
                                        <span className="bg-green-600/15 text-green-600 dark:text-green-400 px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded">Traitée</span>
                                    ) : (
                                        <span className="bg-[#e3181f]/15 text-[#e3181f] px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded">À traiter</span>
                                    )}
                                    {!d.email_envoye && (
                                        <span title="L'e-mail de notification n'a pas pu être envoyé" className="bg-amber-500/15 text-amber-600 dark:text-amber-400 px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded">E-mail non envoyé</span>
                                    )}
                                </div>
                            </div>

                            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm m-0 mb-4">
                                <div><dt className="inline font-bold">E-mail : </dt><dd className="inline m-0"><a href={`mailto:${d.email}`} className="text-[#e3181f] hover:underline break-all">{d.email}</a></dd></div>
                                {d.telephone && <div><dt className="inline font-bold">Téléphone : </dt><dd className="inline m-0"><a href={`tel:${d.telephone.replace(/\s/g, '')}`} className="text-[#e3181f] hover:underline">{d.telephone}</a></dd></div>}
                                <div><dt className="inline font-bold">Offre : </dt><dd className="inline m-0">{d.offre_titre ? d.offre_titre.replace(/\s+/g, ' ').trim() : 'Non précisée'}</dd></div>
                                {d.date_evenement && <div><dt className="inline font-bold">Date : </dt><dd className="inline m-0">{formatEventDate(d.date_evenement)}</dd></div>}
                                {d.lieu && <div><dt className="inline font-bold">Lieu : </dt><dd className="inline m-0">{d.lieu}</dd></div>}
                            </dl>

                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line bg-gray-50 dark:bg-white/5 rounded-lg p-4 m-0 mb-4">{d.message}</p>

                            <div className="flex flex-wrap gap-2">
                                <a
                                    href={`mailto:${d.email}?subject=${encodeURIComponent('Votre demande de devis — Reservoir Rock')}`}
                                    className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 text-xs font-black uppercase tracking-widest rounded hover:bg-gray-800 dark:hover:bg-gray-200"
                                >
                                    Répondre
                                </a>
                                <button
                                    type="button"
                                    onClick={() => toggleTraitee(d)}
                                    className="border border-black dark:border-white px-4 py-2 text-xs font-black uppercase tracking-widest rounded hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                                >
                                    {d.traitee ? 'Remettre à traiter' : 'Marquer traitée'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(d.id)}
                                    className="bg-red-600 text-white px-4 py-2 text-xs font-black uppercase tracking-widest rounded hover:bg-red-700"
                                >
                                    Supprimer
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default DevisSection;
