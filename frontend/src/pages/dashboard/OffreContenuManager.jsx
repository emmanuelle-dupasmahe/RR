// pages/dashboard/OffreContenuManager.jsx — galerie photos et avis clients d'une offre
import { useState, useEffect, useCallback } from 'react';

const emptyAvis = { auteur: '', evenement: '', texte: '' };

function OffreContenuManager({ offre, offreService, inputClass, btnClass, BASE_URL, requestConfirm, onClose }) {
    const [photos, setPhotos] = useState([]);
    const [avis, setAvis] = useState([]);
    const [loading, setLoading] = useState(true);
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [avisForm, setAvisForm] = useState(emptyAvis);
    const [editingAvisId, setEditingAvisId] = useState(null);

    const fetchContenu = useCallback(async () => {
        try {
            const data = await offreService.getContenu(offre.id);
            setPhotos(data.photos || []);
            setAvis(data.avis || []);
        } catch (err) {
            alert(`Erreur : ${err.message}`);
        } finally {
            setLoading(false);
        }
    }, [offre.id, offreService]);

    // Le parent remonte ce composant (key={offre.id}) quand on change d'offre : un seul chargement suffit
    useEffect(() => {
        fetchContenu();
    }, [fetchContenu]);

    // --- PHOTOS ---
    const handleUpload = async (e) => {
        e.preventDefault();
        if (files.length === 0) return;
        const formData = new FormData();
        files.forEach(f => formData.append('photos', f));
        setUploading(true);
        try {
            await offreService.addPhotos(offre.id, formData);
            setFiles([]);
            const input = document.getElementById('offre-photos-upload');
            if (input) input.value = '';
            fetchContenu();
        } catch (err) {
            alert(`Erreur : ${err.message}`);
        } finally {
            setUploading(false);
        }
    };

    const handleDeletePhoto = (photoId) => {
        requestConfirm('Retirer cette photo de la galerie de l\'offre ?', async () => {
            try {
                await offreService.deletePhoto(photoId);
                fetchContenu();
            } catch (err) {
                alert(`Erreur : ${err.message}`);
            }
        });
    };

    // --- AVIS ---
    const resetAvis = () => {
        setAvisForm(emptyAvis);
        setEditingAvisId(null);
    };

    const handleSubmitAvis = async (e) => {
        e.preventDefault();
        try {
            if (editingAvisId) {
                await offreService.updateAvis(editingAvisId, avisForm);
            } else {
                await offreService.addAvis(offre.id, avisForm);
            }
            resetAvis();
            fetchContenu();
        } catch (err) {
            alert(`Erreur : ${err.message}`);
        }
    };

    const handleEditAvis = (a) => {
        setEditingAvisId(a.id);
        setAvisForm({ auteur: a.auteur, evenement: a.evenement || '', texte: a.texte });
        document.getElementById('offre-avis-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const handleDeleteAvis = (avisId) => {
        requestConfirm('Supprimer définitivement cet avis ?', async () => {
            try {
                await offreService.deleteAvis(avisId);
                if (editingAvisId === avisId) resetAvis();
                fetchContenu();
            } catch (err) {
                alert(`Erreur : ${err.message}`);
            }
        });
    };

    const labelClass = 'block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2';

    return (
        <div className="mt-10 bg-white dark:bg-[#0a0a0a] p-6 rounded-xl border-2 border-[#e3181f]/40 shadow-sm">
            <div className="flex justify-between items-start gap-4 mb-6 border-b pb-3">
                <div>
                    <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#e3181f]">Photos & avis</span>
                    <h3 className="text-xl font-bold uppercase tracking-wider">{offre.titre}</h3>
                </div>
                <button type="button" onClick={onClose} className="text-xs text-gray-500 hover:text-red-500 uppercase tracking-widest font-bold shrink-0">
                    Fermer
                </button>
            </div>

            {loading ? (
                <p className="text-gray-500 italic">Chargement…</p>
            ) : (
                <div className="space-y-12">
                    {/* GALERIE */}
                    <div>
                        <h4 className="font-black uppercase tracking-wider mb-4">Galerie photos ({photos.length})</h4>
                        <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-3 md:items-end mb-6">
                            <div className="flex-1">
                                <label htmlFor="offre-photos-upload" className={labelClass}>
                                    Ajouter des photos (vous pouvez en sélectionner plusieurs)
                                </label>
                                <input
                                    id="offre-photos-upload"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                                    className={inputClass}
                                />
                            </div>
                            <button type="submit" disabled={files.length === 0 || uploading} className={`${btnClass} md:w-auto disabled:opacity-50 disabled:cursor-not-allowed`}>
                                {uploading ? 'Envoi…' : `Ajouter${files.length ? ` (${files.length})` : ''}`}
                            </button>
                        </form>

                        {photos.length === 0 ? (
                            <p className="text-gray-500 italic text-sm">Aucune photo pour cette offre.</p>
                        ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                {photos.map(photo => (
                                    <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden bg-black group">
                                        <img src={`${BASE_URL}${photo.image_url}`} alt="" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => handleDeletePhoto(photo.id)}
                                            title="Retirer la photo"
                                            aria-label="Retirer la photo"
                                            className="absolute top-1 right-1 w-7 h-7 flex items-center justify-center rounded-full bg-red-600 text-white text-lg leading-none shadow hover:bg-red-700"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* AVIS */}
                    <div>
                        <h4 className="font-black uppercase tracking-wider mb-4">Avis clients ({avis.length})</h4>
                        <form id="offre-avis-form" onSubmit={handleSubmitAvis} className="space-y-4 mb-6 bg-gray-50 dark:bg-[#111] p-4 rounded-lg">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Nom de la personne</label>
                                    <input
                                        type="text"
                                        value={avisForm.auteur}
                                        onChange={(e) => setAvisForm({ ...avisForm, auteur: e.target.value })}
                                        placeholder="Ex : Sophie M."
                                        maxLength={100}
                                        className={inputClass}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Événement (facultatif)</label>
                                    <input
                                        type="text"
                                        value={avisForm.evenement}
                                        onChange={(e) => setAvisForm({ ...avisForm, evenement: e.target.value })}
                                        placeholder="Ex : Mariage, juin 2026"
                                        maxLength={150}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>Avis (copier-coller le message reçu)</label>
                                <textarea
                                    value={avisForm.texte}
                                    onChange={(e) => setAvisForm({ ...avisForm, texte: e.target.value })}
                                    placeholder="Collez ici le commentaire de la personne…"
                                    className={`${inputClass} min-h-[120px] resize-y`}
                                    required
                                />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button type="submit" className={`${btnClass} sm:w-auto sm:px-8`}>
                                    {editingAvisId ? 'Mettre à jour l\'avis' : 'Ajouter l\'avis'}
                                </button>
                                {editingAvisId && (
                                    <button type="button" onClick={resetAvis} className="text-xs text-gray-500 hover:text-red-500 uppercase tracking-widest font-bold">
                                        Annuler la modification
                                    </button>
                                )}
                            </div>
                        </form>

                        {avis.length === 0 ? (
                            <p className="text-gray-500 italic text-sm">Aucun avis pour cette offre.</p>
                        ) : (
                            <ul className="space-y-3 list-none p-0 m-0">
                                {avis.map(a => (
                                    <li key={a.id} className={`border rounded-lg p-4 flex flex-col sm:flex-row gap-4 ${editingAvisId === a.id ? 'border-[#e3181f]' : 'border-gray-200 dark:border-white/10'}`}>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line line-clamp-4 m-0">“{a.texte}”</p>
                                            <p className="text-xs font-black uppercase tracking-wider mt-2 m-0">
                                                {a.auteur}
                                                {a.evenement && <span className="font-normal text-gray-500"> — {a.evenement}</span>}
                                            </p>
                                        </div>
                                        <div className="flex sm:flex-col gap-2 shrink-0">
                                            <button type="button" onClick={() => handleEditAvis(a)} className="bg-black dark:bg-white text-white dark:text-black px-3 py-2 text-xs font-black uppercase tracking-widest rounded hover:bg-gray-800 dark:hover:bg-gray-200">
                                                Modifier
                                            </button>
                                            <button type="button" onClick={() => handleDeleteAvis(a.id)} className="bg-red-600 text-white px-3 py-2 text-xs font-black uppercase tracking-widest rounded hover:bg-red-700">
                                                Supprimer
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default OffreContenuManager;
