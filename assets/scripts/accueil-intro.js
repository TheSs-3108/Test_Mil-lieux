/**
 * ÉCRAN D'INTRODUCTION DE L'ACCUEIL : joué une fois par session (s'active dans l'outil admin, page Accueil).
 * Pour le revoir : fermer l'onglet puis rouvrir le site, ou ajouter ?intro à l'adresse.
 * L'animation est entièrement en CSS (accueil.css, partie 4) ; ce script retire l'écran à la fin
 * et prévient le diaporama et la phrase animée (évènement « intro:done »).
 */
(function () {
    /* ---------- RÉGLAGES : mêmes durées que les animations de accueil.css ---------- */
    const DUREE_MS = 4200;
    const DUREE_REDUITE_MS = 1800;      // « mouvements réduits » demandés par le système

    const root = document.documentElement;
    const el = document.getElementById('intro');
    if (!el || !root.classList.contains('has-intro')) return;

    try { sessionStorage.setItem('ml-intro', '1'); } catch (e) { /* navigation privée : elle sera rejouée */ }

    setTimeout(() => {
        root.classList.remove('has-intro');
        el.remove();
        window.dispatchEvent(new Event('intro:done'));
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? DUREE_REDUITE_MS : DUREE_MS);
})();
