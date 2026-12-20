/**
 * PHRASE ANIMÉE DE L'ACCUEIL : le mot change pendant le fondu de la photo.
 * Les mots se règlent dans l'outil admin (page Accueil) ; le rythme est celui du diaporama (accueil-diaporama.js).
 */
(function () {
    const el = document.getElementById('typewriter');
    const donnees = document.getElementById('page-data');
    if (!el || !donnees) return;
    const mots = JSON.parse(donnees.textContent).mots || [];
    if (!mots.length) return;

    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0;

    function afficher() {
        el.textContent = mots[i];
        i = (i + 1) % mots.length;
    }
    // le mot s'efface sur la 1re moitié du fondu, le suivant apparaît sur la 2de
    function changerAvecFondu(duree) {
        if (reduit || !duree) { afficher(); return; }
        const demi = duree / 2;
        el.style.transition = `opacity ${demi}ms ease`;
        el.style.opacity = '0';
        setTimeout(() => { afficher(); el.style.opacity = '1'; }, demi);
    }
    function demarrer() {
        afficher();
        if (mots.length > 1) window.addEventListener('diapo:change', e => changerAvecFondu(e.detail.duree));
    }

    // démarre à la fin de l'écran d'introduction, s'il est affiché
    if (document.documentElement.classList.contains('has-intro')) window.addEventListener('intro:done', demarrer, { once: true });
    else demarrer();
})();
