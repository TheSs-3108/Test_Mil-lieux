/**
 * MENU PRINCIPAL (hamburger) : ouverture et fermeture. Apparence : nav.css ; contenu : site-shell.js.
 * - Le hamburger ouvre et ferme ; Échap ou un clic à côté (ordinateur) ferme.
 * - Accueil, à la souris : un clic au centre de l'écran ouvre le menu.
 * - À l'ouverture, le focus va sur le premier lien ; à la fermeture, il revient au hamburger.
 */
(function () {
    /* ---------- RÉGLAGES ---------- */
    // accueil : zone centrale cliquable, en parts de la largeur (x) et de la hauteur (y) de l'écran
    const ZONE_ACCUEIL = { x: [0.25, 0.75], y: [0.2, 0.8] };

    const hamburger = document.querySelector('.nav__hamburger');
    const menu      = document.querySelector('.nav__menu');
    if (!hamburger || !menu) return;

    const isPhone = () => window.matchMedia('(max-width: 768px), (orientation: landscape) and (max-height: 500px)').matches;
    const isOpen = () => menu.classList.contains('is-open');

    /* ---------- ouvrir / fermer ---------- */
    function openMenu() {
        menu.classList.add('is-open');
        hamburger.classList.add('is-open');
        hamburger.setAttribute('aria-expanded', 'true');
        hamburger.setAttribute('aria-label', 'Fermer le menu');
        if (isPhone()) document.body.style.overflow = 'hidden';
        // focus sur le 1er lien une fois le menu visible (transition d'opacité)
        const first = menu.querySelector('.nav__link');
        if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    }

    function closeMenu(returnFocus) {
        if (!isOpen()) return;
        menu.classList.remove('is-open');
        hamburger.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Ouvrir le menu');
        document.body.style.overflow = '';
        if (returnFocus) hamburger.focus({ preventScroll: true });
    }

    /* ---------- clics et clavier ---------- */
    hamburger.addEventListener('click', () => (isOpen() ? closeMenu(true) : openMenu()));
    menu.querySelectorAll('.nav__link').forEach(link => link.addEventListener('click', () => closeMenu(false)));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen()) closeMenu(true);
    });

    // clic en dehors : ferme le menu (ordinateur) ; au centre de l'accueil : l'ouvre (souris)
    const isHome = !!document.querySelector('.slider');
    document.addEventListener('click', (e) => {
        if (isPhone()) return;
        if (e.target.closest('.nav, .nav__menu')) return;
        if (isOpen()) { closeMenu(false); return; }
        if (!isHome || !window.matchMedia('(pointer: fine)').matches) return; // pas au toucher
        const x = e.clientX / window.innerWidth, y = e.clientY / window.innerHeight;
        const { x: [x0, x1], y: [y0, y1] } = ZONE_ACCUEIL;
        if (x > x0 && x < x1 && y > y0 && y < y1) openMenu();
    });

    // le menu « téléphone » bloque le défilement : on le libère si l'écran s'élargit menu ouvert
    window.addEventListener('resize', () => { if (isOpen() && !isPhone()) document.body.style.overflow = ''; });
})();
