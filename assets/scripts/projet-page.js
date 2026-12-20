/**
 * PAGE D'UN PROJET (pages/projets/*.html). Apparence : projet-page.css.
 *
 * SOMMAIRE
 *   1. Réglages
 *   2. Diaporama : automatique, clics, balayage, flèches du clavier
 *   3. Flèche retour vers la liste des projets
 *   4. Boutons flottants « bloc suivant » et « haut de page »
 *   5. Défilement bloc par bloc
 *   6. Lien « Voir sur la carte »
 */
(function () {
    /* ---------- 1. RÉGLAGES ---------- */
    const AUTO_MS = 7000;               // diaporama : temps entre deux photos
    const AUTO_ANIM = 2000;             // durée du glissement automatique
    const MANUAL_ANIM = 600;            // durée du glissement au clic
    const BALAYAGE_PX = 50;             // distance minimale d'un balayage du doigt
    const RESERVE_BAS = 84;             // place gardée en bas de l'écran pour la flèche « bloc suivant »

    const pp = document.querySelector('.pp');
    const track = document.getElementById('pp-track');
    if (!pp || !track) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 2. DIAPORAMA ----------
       Les photos sont côte à côte dans .pp-track, qui glisse. La 1re photo est répétée à la fin (data-clone)
       pour que la boucle automatique ne revienne pas en arrière. */
    const imgs = [...track.querySelectorAll('img')];
    const real = imgs.filter(i => !i.hasAttribute('data-clone')).length;     // nombre de photos, sans la copie
    const slideW = 100 / imgs.length;
    let cur = 0, timer = null, resetTimer = null;

    track.style.width = `${imgs.length * 100}%`;
    imgs.forEach(i => { i.style.flex = `0 0 ${slideW}%`; i.style.width = `${slideW}%`; });
    if (real < 2) pp.classList.add('is-single');

    function show(n, ms) {
        track.style.transition = `transform ${ms}ms cubic-bezier(0.4, 0, 0.2, 1)`;
        track.style.transform = `translateX(-${n * slideW}%)`;
    }
    function snapToStart() {
        track.style.transition = 'none';
        track.style.transform = 'translateX(0)';
        void track.offsetWidth;
    }
    function auto() {                       // avance d'une photo, boucle grâce à la copie
        const n = cur + 1;
        show(n, AUTO_ANIM);
        cur = n % real;
        if (n === real) resetTimer = setTimeout(() => { resetTimer = null; snapToStart(); }, AUTO_ANIM);
    }
    function restart() {
        clearInterval(timer);
        if (real > 1 && !reduceMotion) timer = setInterval(auto, AUTO_MS);
    }
    function manual(n) {
        if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; snapToStart(); }
        cur = (n + real) % real;
        show(cur, MANUAL_ANIM);
        restart();
    }

    // clics à gauche et à droite de la photo
    document.querySelector('.pp-prev')?.addEventListener('click', () => manual(cur - 1));
    document.querySelector('.pp-next')?.addEventListener('click', () => manual(cur + 1));

    // balayage du doigt
    let x0 = null;
    const stage = document.querySelector('.pp-stage');
    stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => {
        if (x0 === null || real < 2) return;
        const dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > BALAYAGE_PX) manual(cur + (dx < 0 ? 1 : -1));
    });

    // flèches gauche et droite du clavier
    document.addEventListener('keydown', e => {
        if (real < 2 || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable], video, .plyr')) return;  // les flèches servent au lecteur vidéo
        if (e.key === 'ArrowLeft') manual(cur - 1);
        if (e.key === 'ArrowRight') manual(cur + 1);
    });

    // pause quand l'onglet n'est pas visible
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(timer); else restart(); });
    restart();

    /* ---------- 3. FLÈCHE RETOUR (à la place du hamburger) ----------
       Pas de libellé visible ; les lecteurs d'écran lisent « Retour à tous les projets ». */
    const back = new URL('../projet.html', location.href).href;
    document.addEventListener('click', e => {
        if (!e.target.closest('.nav__hamburger')) return;
        e.preventDefault(); e.stopImmediatePropagation();       // avant nav.js, qui ouvrirait le menu
        location.href = back;
    }, true);
    const hb = document.querySelector('.nav__hamburger');
    if (hb) {
        hb.setAttribute('aria-label', 'Retour à tous les projets');
        hb.removeAttribute('aria-expanded');          // ici ce n'est pas un menu, c'est un lien retour
        hb.removeAttribute('aria-controls');
    }

    /* ---------- 4. BOUTONS FLOTTANTS ---------- */
    function bouton(classe, label, titre, action) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = classe;
        b.setAttribute('aria-label', label);
        b.title = titre;
        b.addEventListener('click', action);
        document.body.appendChild(b);
        return b;
    }
    const haut = bouton('pp-top', 'Revenir en haut de la page', 'Haut de page', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
        haut.blur();
    });
    const suite = bouton('pp-suite', 'Bloc suivant', 'Bloc suivant', descendre);
    document.querySelector('.pp-down')?.addEventListener('click', e => { e.preventDefault(); descendre(); });

    // le chevron du 1er écran s'efface et « bloc suivant » apparaît dès qu'on défile ;
    // « haut de page » apparaît une fois le 1er écran presque dépassé
    const first = document.querySelector('.pp-first');
    const onScroll = () => {
        const defile = window.scrollY > 40;
        pp.classList.toggle('is-scrolled', defile);
        suite.classList.toggle('is-visible', defile && suivant() !== undefined);
        haut.classList.toggle('is-visible', window.scrollY > first.offsetHeight * 0.8);
    };

    /* ---------- 5. DÉFILEMENT BLOC PAR BLOC ----------
       Un bloc qui tient à l'écran (photo, vidéo) est centré, donc vu en entier ; un texte est calé sous la barre du haut ;
       un bloc plus haut que l'écran se parcourt en plusieurs fois. */
    let cible = null, finCible = null;      // position visée pendant un défilement animé

    function arrets() {
        const nav = document.querySelector('.nav');
        const sousNav = nav ? nav.offsetHeight : 0;
        const bas = window.innerHeight - RESERVE_BAS;
        const zone = bas - sousNav;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const liste = [];
        const ajouter = (p, visible) => liste.push({ p: Math.round(Math.min(max, Math.max(0, p))), visible });
        document.querySelectorAll('.pp-blocs > .pp-bloc').forEach(bloc => {
            const r = bloc.getBoundingClientRect(), y = r.top + window.scrollY, h = r.height;
            if (!h) return;
            if (h <= zone) {
                const texte = bloc.matches('.pp-bloc--texte, .pp-facts');
                // déjà entièrement visible depuis la position « de » ? alors pas besoin de s'y arrêter
                ajouter(texte ? y - sousNav - Math.min(40, (zone - h) / 2) : y - sousNav - (zone - h) / 2,
                        de => y >= de + sousNav - 2 && y + h <= de + bas + 2);
                return;
            }
            const fin = y + h - sousNav - zone;
            for (let d = 0; ; d += zone * 0.85) {
                ajouter(Math.min(y - sousNav - 20 + d, fin), () => false);
                if (y - sousNav - 20 + d >= fin) break;
            }
        });
        return liste.sort((m, n) => m.p - n.p);
    }
    function suivant() {
        const de = cible !== null ? cible : window.scrollY;
        return arrets().find(x => x.p > de + 12 && !x.visible(de))?.p;
    }
    function descendre() {
        const p = suivant();
        if (p === undefined) return;
        cible = p;
        clearTimeout(finCible);
        finCible = setTimeout(() => { cible = null; onScroll(); }, 1200);
        window.scrollTo({ top: p, behavior: reduceMotion ? 'instant' : 'smooth' });
        onScroll();
    }
    // l'utilisateur reprend la main pendant le défilement animé
    const libre = () => { if (cible !== null) { cible = null; onScroll(); } };
    ['wheel', 'touchmove'].forEach(ev => window.addEventListener(ev, libre, { passive: true }));

    // photos chargées d'avance, en priorité basse : leur hauteur est connue, la flèche s'arrête au bon endroit
    const charger = () => document.querySelectorAll('.pp-blocs img[loading="lazy"]').forEach(i => { i.fetchPriority = 'low'; i.loading = 'eager'; });
    if (document.readyState === 'complete') charger(); else window.addEventListener('load', charger, { once: true });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    /* ---------- 6. LIEN « VOIR SUR LA CARTE » ----------
       Affiché sous la catégorie si le projet a un emplacement dans projets-data.js. Le fichier est chargé ici
       (balise script : marche aussi en double-clic), aucune page à régénérer quand l'emplacement change. */
    const zone = document.querySelector('.pp-bar__right');
    const root = document.body.dataset.root;
    const donnees = document.createElement('script');
    donnees.src = root + 'assets/data/projets-data.js';
    donnees.onload = () => {
        const ici = decodeURIComponent(location.pathname);
        const p = PROJETS.find(x => ici.endsWith('/pages/' + x.page));
        if (!zone || !p || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return;
        const a = document.createElement('a');
        a.className = 'pp-carte';
        a.href = `${root}pages/carte.html?projet=${encodeURIComponent(p.id)}`;
        a.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>'
            + '<span>Voir sur la carte</span>';
        if (p.lieu) a.setAttribute('aria-label', `Voir sur la carte — ${p.lieu}`);
        zone.appendChild(a);
    };
    document.body.appendChild(donnees);
})();
