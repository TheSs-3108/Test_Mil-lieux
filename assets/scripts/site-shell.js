/**
 * ÉLÉMENTS COMMUNS À TOUTES LES PAGES : curseur, barre du haut, menu, sous-menu « Agence », pied de page.
 * Les textes, les liens et les réseaux sociaux viennent de assets/data/site-data.js (modifiable depuis l'outil admin).
 *
 * SOMMAIRE
 *   1. Réglages
 *   2. Outils
 *   3. Barre du haut : logo, hamburger, menu, réseaux sociaux
 *   4. Sous-menu « Agence »
 *   5. Lien « Aller au contenu »
 *   6. Curseur + insertion dans la page
 *   7. Page Contact : logo et réseaux sociaux
 *   8. Pied de page
 *   9. Icône d'onglet
 *  10. Préchargement des pages
 *
 * Attributs lus sur <body> :
 *   data-root="../"        chemin relatif vers la racine du site (obligatoire)
 *   data-submenu="agence"  affiche le sous-menu Agence
 *   data-footer="off"      pas de pied de page (pages plein écran)
 */
(function () {
    /* ---------- 1. RÉGLAGES ---------- */
    // pages où le menu reste ouvert sur ordinateur
    const MENU_FIXE = ['pages/actualite.html', 'pages/contact.html'];
    // réseaux sociaux possibles : clé dans site-data.js, nom, icône Font Awesome
    const RESEAUX = [
        ['instagram', 'Instagram', 'fa-instagram'],
        ['linkedin', 'LinkedIn', 'fa-linkedin-in'],
        ['facebook', 'Facebook', 'fa-facebook-f']
    ];
    const LOGOS = 'assets/images/logo/';
    const LOGO = LOGOS + 'logo-ml.png';                 // pictogramme : barre du haut, icône d'onglet
    const LOGO_TEXTE = LOGOS + 'logo-ml-texte.png';     // « MiL LiEUX » : accueil, à droite du pictogramme
    const LOGO_COMPLET = LOGOS + 'logo-ml-2.png';       // page Contact

    /* ---------- 2. OUTILS ---------- */
    const body = document.body;
    const root = body.dataset.root || '';
    const S = typeof SITE !== 'undefined' ? SITE : {};
    const sous = S.sousMenuAgence || [];
    const here = decodeURIComponent(location.pathname.replace(/\\/g, '/'));

    const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const matches = (href) => !!href && here.endsWith('/' + href.split('#')[0]);
    const inSous = sous.some(i => matches(i.href));

    function isActive(item) {
        if (matches(item.href)) return true;
        // « Projets » reste actif sur les pages projet et sur la carte
        if (item.href === 'pages/projet.html' && (here.includes('/pages/projets/') || here.endsWith('/pages/carte.html'))) return true;
        // « Agence » reste actif sur les autres pages de son sous-menu
        return inSous && item.href === sous[0].href;
    }

    /* ---------- 3. BARRE DU HAUT ---------- */
    if (MENU_FIXE.some(matches)) body.classList.add('menu-fixe');

    // une icône n'est affichée que si son adresse est renseignée
    const social = RESEAUX.filter(([k]) => S.socials && S.socials[k]).map(([k, label, icon]) =>
        `<a href="${esc(S.socials[k])}" target="_blank" rel="noopener" aria-label="${label} (nouvel onglet)" title="${label}"><i class="fab ${icon}" aria-hidden="true"></i></a>`
    ).join(' ');

    // --i : rang du lien (apparition en cascade, nav.css) ; page en cours = aria-current
    const links = (S.menu || []).map((it, i) =>
        `<a href="${esc(root + it.href)}" class="nav__link" style="--i: ${i + 1}"${isActive(it) ? ' aria-current="page"' : ''}>${esc(it.label)}</a>`).join('\n        ');
    const logoTexte = document.querySelector('.slider') ? `<img class="nav__logo-texte" src="${esc(root + LOGO_TEXTE)}" alt="">` : '';

    let html = `
    <header class="nav">
        <a href="${esc(root)}home.html" class="nav__logo" aria-label="${esc(S.nom || 'Accueil')} — accueil"><img src="${esc(root + LOGO)}" alt="${esc(S.nom || '')}">${logoTexte}</a>
        <button class="nav__hamburger" type="button" aria-label="Ouvrir le menu" aria-controls="site-menu" aria-expanded="false">
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
        </button>
    </header>
    <nav class="nav__menu" id="site-menu" aria-label="Menu principal">
        ${links}
        ${social ? `<div class="nav__social">
            ${social}
        </div>` : ''}
    </nav>`;

    /* ---------- 4. SOUS-MENU « AGENCE » ---------- */
    if (body.dataset.submenu === 'agence' && sous.length) {
        html += `
    <ul class="sous-menu" aria-label="Rubriques de l'agence">
        ${sous.map(it => `<li><a href="${esc(root + it.href)}" class="sous-menu__lien"${matches(it.href) ? ' aria-current="page"' : ''}>${esc(it.label)}</a></li>`).join('\n        ')}
    </ul>`;
    }

    /* ---------- 5. LIEN « ALLER AU CONTENU » (clavier) : cible = contenu principal de la page ---------- */
    const main = document.querySelector('main, .pp, .slider');
    if (main) {
        if (!main.id) main.id = 'contenu';
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
        html = `<a class="skip-link" href="#${main.id}">Aller au contenu</a>` + html;
    }

    /* ---------- 6. CURSEUR (déplacé par curseur.js) + INSERTION EN HAUT DE LA PAGE ---------- */
    const tpl = document.createElement('template');
    tpl.innerHTML = '<div class="custom-cursor"></div>' + html;
    body.prepend(tpl.content);

    /* ---------- 7. PAGE CONTACT : logo complet à droite du titre, réseaux sous les coordonnées ---------- */
    const contactHead = document.querySelector('.contact-header');
    if (contactHead) {
        const lg = document.createElement('img');
        lg.className = 'contact-logo';
        lg.src = root + LOGO_COMPLET;
        lg.alt = '';
        contactHead.prepend(lg);
    }
    const contactInfo = document.querySelector('.contact-info');
    if (contactInfo && social) {
        const rs = document.createElement('div');
        rs.className = 'contact-social';
        rs.innerHTML = social;
        contactInfo.appendChild(rs);
    }

    /* ---------- 8. PIED DE PAGE ---------- */
    if (body.dataset.footer !== 'off') {
        const f = document.createElement('footer');
        const liens = (S.footerLinks || []).map(it => `<a href="${esc(root + it.href)}">${esc(it.label)}</a>`).join(' · ');
        f.innerHTML = '<div class="copyright">' + (S.footer || []).map(l => `<p>${esc(l)}</p>`).join('')
            + (liens ? `<p>${liens}</p>` : '') + '</div>';
        body.appendChild(f);
    }

    /* ---------- 9. ICÔNE D'ONGLET : le logo, si la page n'en déclare pas ---------- */
    if (!document.querySelector('link[rel~="icon"]')) {
        const ic = document.createElement('link');
        ic.rel = 'icon';
        ic.type = 'image/png';
        ic.href = root + LOGO;
        document.head.appendChild(ic);
    }

    /* ---------- 10. PRÉCHARGEMENT DES PAGES (Speculation Rules, Chrome et Edge) ----------
       Page survolée = préparée entièrement en arrière-plan (prerender) ; au moment du clic, préchargement simple (prefetch).
       Ignoré par les autres navigateurs et en double-clic (file://). L'outil admin et les sites externes sont exclus. */
    if (location.protocol.startsWith('http') && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
        const zone = { and: [{ href_matches: '/*' }, { not: { href_matches: '/*/admin/*' } }, { not: { href_matches: '/admin/*' } }] };
        const regles = document.createElement('script');
        regles.type = 'speculationrules';
        regles.textContent = JSON.stringify({
            prerender: [{ tag: 'mil-lieux-prerendu', where: zone, eagerness: 'moderate' }],
            prefetch: [{ tag: 'mil-lieux-clic', where: zone, eagerness: 'conservative' }]
        });
        document.head.appendChild(regles);
    }
})();
