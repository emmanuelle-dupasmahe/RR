// pages/OffreDetail.jsx — page dédiée d'une offre (lien envoyé par mail)
import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { offreService, BASE_URL } from '../services/api';
import { splitTitre } from '../utils/offres';

function SectionHeading({ children }) {
    return (
        <h2 className="text-2xl font-black uppercase mb-8 text-black dark:text-white flex items-center gap-4">
            {children}
            <span className="h-[1px] flex-1 bg-gray-200 dark:bg-white/10"></span>
        </h2>
    );
}

// Photo agrandie, avec navigation clavier (← → Échap) et boutons
function Lightbox({ photos, index, onClose, onNavigate }) {
    const count = photos.length;
    const prev = useCallback(() => onNavigate((index - 1 + count) % count), [index, count, onNavigate]);
    const next = useCallback(() => onNavigate((index + 1) % count), [index, count, onNavigate]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowLeft') prev();
            if (e.key === 'ArrowRight') next();
        };
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose, prev, next]);

    const navBtn = 'absolute top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-full bg-black/60 text-white text-2xl hover:bg-[#e3181f] transition-colors';

    return (
        <div
            className="fixed inset-0 z-[1000] bg-black/95 flex items-center justify-center p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label="Photo agrandie"
        >
            <img
                src={`${BASE_URL}${photos[index].image_url}`}
                alt=""
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            />
            <button type="button" onClick={onClose} aria-label="Fermer" className="absolute top-4 right-4 w-12 h-12 flex items-center justify-center rounded-full bg-black/60 text-white text-2xl hover:bg-[#e3181f] transition-colors">
                ×
            </button>
            {count > 1 && (
                <>
                    <button type="button" aria-label="Photo précédente" className={`${navBtn} left-3 md:left-6`} onClick={(e) => { e.stopPropagation(); prev(); }}>‹</button>
                    <button type="button" aria-label="Photo suivante" className={`${navBtn} right-3 md:right-6`} onClick={(e) => { e.stopPropagation(); next(); }}>›</button>
                    <span className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/70 text-sm font-bold tracking-widest">
                        {index + 1} / {count}
                    </span>
                </>
            )}
        </div>
    );
}

function OffreDetail() {
    const { slug } = useParams();
    // Résultat du dernier chargement ; tant qu'il ne correspond pas au slug affiché, on est en chargement
    const [result, setResult] = useState({ slug: null, status: 'loading', data: null });
    const [lightboxIndex, setLightboxIndex] = useState(null);

    useEffect(() => {
        let cancelled = false;
        offreService.getPage(slug)
            .then(res => {
                if (!cancelled) setResult({ slug, status: 'ok', data: res });
            })
            .catch(err => {
                if (!cancelled) setResult({ slug, status: err.status === 404 ? 'notfound' : 'error', data: null });
            });
        return () => { cancelled = true; };
    }, [slug]);

    const closeLightbox = useCallback(() => setLightboxIndex(null), []);
    const status = result.slug === slug ? result.status : 'loading';
    const data = result.data;

    if (status === 'loading') {
        return (
            <div className="mt-[80px] min-h-[calc(100vh-82px)] bg-white dark:bg-black flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#e3181f]"></div>
            </div>
        );
    }

    if (status !== 'ok') {
        return (
            <div className="mt-[80px] min-h-[calc(100vh-82px)] bg-white dark:bg-black flex flex-col justify-center items-center text-center px-5 gap-6">
                <p className="text-gray-500 dark:text-[#888] font-bold uppercase tracking-[3px]">
                    {status === 'notfound' ? 'Cette offre n\'est plus disponible.' : 'Impossible de charger l\'offre pour le moment.'}
                </p>
                <Link to="/offres" className="bg-[#e3181f] text-white px-8 py-4 font-black uppercase tracking-widest rounded-lg hover:bg-black dark:hover:bg-white dark:hover:text-black transition-colors">
                    Voir toutes nos offres
                </Link>
            </div>
        );
    }

    const { offre, photos, avis } = data;
    const { label, titre } = splitTitre(offre.titre);
    const metaDescription = (offre.description || '').replace(/\s+/g, ' ').trim().slice(0, 155);
    const canonicalSlug = offre.slug || offre.id;

    return (
        <>
            <Helmet>
                <title>{`Reservoir Rock | ${titre}`}</title>
                <meta name="description" content={metaDescription} />
                <link rel="canonical" href={`https://resrock.fr/offres/${canonicalSlug}`} />
            </Helmet>

            <div className="mt-[80px] min-h-[calc(100vh-82px)] bg-white dark:bg-black transition-colors duration-300 font-sans">

                {/* EN-TÊTE */}
                <div className="py-[40px] md:py-[48px] bg-gray-50 dark:bg-gradient-to-b dark:from-[#111] dark:to-black border-b border-gray-100 dark:border-none mb-12">
                    <div className="max-w-[1200px] mx-auto px-[20px]">
                        <Link to="/offres" className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-[#888] hover:text-[#e3181f] mb-6 transition-colors">
                            ← Toutes nos offres
                        </Link>
                        {label && (
                            <span className="block text-[#e3181f] font-black uppercase tracking-[0.25em] text-xs mb-3">
                                {label}
                            </span>
                        )}
                        <h1 className="text-[2.2rem] md:text-[3.2rem] font-black uppercase m-0 leading-[1.1] tracking-wide text-black dark:text-white [text-wrap:balance]">
                            {titre}
                        </h1>
                        <div className="mt-5 inline-flex items-center gap-2 border border-[#e3181f]/40 bg-[#e3181f]/10 text-[#e3181f] px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-[0.7rem]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#e3181f]"></span>
                            {offre.prix || 'Sur devis'}
                        </div>
                    </div>
                </div>

                <div className="max-w-[1200px] mx-auto px-[20px] pb-[80px] space-y-20">

                    {/* TEASER + DESCRIPTION */}
                    <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 lg:gap-12 items-start">
                        {offre.youtube_id ? (
                            <div className="aspect-video w-full rounded-[1.2rem] overflow-hidden shadow-xl bg-black border border-gray-200 dark:border-white/10">
                                <iframe
                                    src={`https://www.youtube-nocookie.com/embed/${offre.youtube_id}?rel=0&playsinline=1`}
                                    title={`Teaser — ${titre}`}
                                    className="w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                    loading="lazy"
                                ></iframe>
                            </div>
                        ) : offre.image_url ? (
                            <div className="aspect-[16/10] w-full relative overflow-hidden rounded-[1.2rem] bg-black shadow-xl">
                                <img src={`${BASE_URL}${offre.image_url}`} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-40" />
                                <img src={`${BASE_URL}${offre.image_url}`} alt={titre} className="relative w-full h-full object-contain" />
                            </div>
                        ) : null}

                        <div className={`flex flex-col ${!offre.youtube_id && !offre.image_url ? 'lg:col-span-2' : ''}`}>
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line text-[1.05rem]">
                                {offre.description?.trim()}
                            </p>
                            <Link
                                to={`/contact?offre=${canonicalSlug}#devis`}
                                className="mt-8 inline-block w-full text-center bg-[#e3181f] text-white py-4 font-black uppercase tracking-widest rounded-lg transition-colors hover:bg-black dark:hover:bg-white dark:hover:text-black"
                            >
                                Demander un devis
                            </Link>
                        </div>
                    </div>

                    {/* GALERIE PHOTOS */}
                    {photos.length > 0 && (
                        <section>
                            <SectionHeading>En images</SectionHeading>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                                {photos.map((photo, i) => (
                                    <button
                                        key={photo.id}
                                        type="button"
                                        onClick={() => setLightboxIndex(i)}
                                        className="group relative aspect-square overflow-hidden rounded-xl bg-black border border-gray-200 dark:border-white/10 cursor-zoom-in"
                                        aria-label={`Agrandir la photo ${i + 1}`}
                                    >
                                        <img
                                            src={`${BASE_URL}${photo.image_url}`}
                                            alt=""
                                            loading="lazy"
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* AVIS CLIENTS */}
                    {avis.length > 0 && (
                        <section>
                            <SectionHeading>Ils nous ont fait confiance</SectionHeading>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {avis.map(a => (
                                    <figure key={a.id} className="m-0 bg-gray-50 dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/5 border-l-4 border-l-[#e3181f] rounded-[1rem] p-6 md:p-8 flex flex-col">
                                        <span aria-hidden="true" className="text-[#e3181f] text-5xl font-black leading-none h-6">“</span>
                                        <blockquote className="m-0 mt-2 flex-1 text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line italic">
                                            {a.texte}
                                        </blockquote>
                                        <figcaption className="mt-6 pt-4 border-t border-gray-200 dark:border-white/10">
                                            <span className="block font-black uppercase tracking-wider text-black dark:text-white text-sm">{a.auteur}</span>
                                            {a.evenement && (
                                                <span className="block text-xs uppercase tracking-widest text-gray-500 dark:text-[#888] mt-1">{a.evenement}</span>
                                            )}
                                        </figcaption>
                                    </figure>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* APPEL À L'ACTION FINAL */}
                    <section className="text-center bg-gray-50 dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/5 rounded-[1.2rem] px-6 py-12">
                        <p className="text-2xl md:text-3xl font-black uppercase text-black dark:text-white m-0 [text-wrap:balance]">
                            Cette formule vous plaît ?
                        </p>
                        <p className="text-gray-600 dark:text-gray-400 mt-3 mb-8">
                            Parlez-nous de votre événement, on vous répond rapidement.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Link to={`/contact?offre=${canonicalSlug}#devis`} className="bg-[#e3181f] text-white px-8 py-4 font-black uppercase tracking-widest rounded-lg transition-colors hover:bg-black dark:hover:bg-white dark:hover:text-black">
                                Demander un devis
                            </Link>
                            <Link to="/offres" className="bg-black dark:bg-white text-white dark:text-black px-8 py-4 font-black uppercase tracking-widest rounded-lg transition-colors hover:bg-[#e3181f] dark:hover:bg-[#e3181f] hover:text-white">
                                Voir nos autres offres
                            </Link>
                        </div>
                    </section>
                </div>
            </div>

            {lightboxIndex !== null && (
                <Lightbox photos={photos} index={lightboxIndex} onClose={closeLightbox} onNavigate={setLightboxIndex} />
            )}
        </>
    );
}

export default OffreDetail;
