/**
 * DIAPORAMA DE L'ACCUEIL, en fondu enchaîné : la photo suivante apparaît au-dessus de la précédente,
 * qui reste visible dessous (.is-prev) jusqu'à la fin du fondu.
 */
(function () {
    /* ---------- RÉGLAGES ---------- */
    const AFFICHAGE_MS = 6000;          // temps d'affichage d'une photo, fondu compris (durée du fondu : --fondu dans accueil.css)

    const track = document.getElementById('slider-track');
    if (!track) return;
    const images = [...track.querySelectorAll('img')];
    if (!images.length) return;

    /* ---------- 1re photo : affichée tout de suite, sans fondu ---------- */
    images[0].style.transition = 'none';
    images[0].classList.add('is-active');
    void images[0].offsetWidth;
    images[0].style.transition = '';
    if (images.length < 2) return;

    /* ---------- photo suivante ---------- */
    let index = 0, nettoyage = null;
    function suivante() {
        const prochain = (index + 1) % images.length;
        const avant = images[index], apres = images[prochain];
        if (!apres.complete || !apres.naturalWidth) return;      // photo pas encore chargée : on attend le prochain tour
        index = prochain;
        clearTimeout(nettoyage);
        images.forEach(i => { if (i !== avant) i.classList.remove('is-prev'); });
        avant.classList.remove('is-active');
        avant.classList.add('is-prev');          // reste visible dessous pendant le fondu
        apres.classList.add('is-active');        // apparaît en fondu par-dessus
        const duree = parseFloat(getComputedStyle(apres).transitionDuration) * 1000 || 0;
        nettoyage = setTimeout(() => avant.classList.remove('is-prev'), duree + 50);
        // prévient la phrase animée (accueil-texte.js) : elle change de mot pendant ce même fondu
        window.dispatchEvent(new CustomEvent('diapo:change', { detail: { duree } }));
    }

    /* ---------- démarrage et pauses ---------- */
    const enIntro = () => document.documentElement.classList.contains('has-intro');
    let timer = null;
    const demarrer = () => { clearInterval(timer); timer = setInterval(suivante, AFFICHAGE_MS); };
    // pause quand l'onglet n'est pas visible
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) clearInterval(timer);
        else if (!enIntro()) demarrer();
    });
    // démarre à la fin de l'écran d'introduction, s'il est affiché
    if (enIntro()) window.addEventListener('intro:done', demarrer, { once: true });
    else demarrer();
})();
