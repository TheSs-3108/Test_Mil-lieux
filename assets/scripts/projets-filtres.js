/**
 * FILTRES DES PROJETS (catégorie + statut), pages Projets et Carte. Apparence : nav.css, partie 8.
 * - Les listes s'ouvrent au clic, au toucher, au clavier, et au survol de la souris ; Échap ou un clic ailleurs les ferme.
 * - Page Projets : masque les tuiles écartées ; message et bouton quand aucun projet ne correspond.
 * - Page Carte : prévient carte.js par l'évènement « projets:filtre ».
 */
(function () {
    /* ---------- RÉGLAGES : intitulé du bouton quand aucun filtre n'est choisi ---------- */
    const INTITULES = { category: 'Catégories', status: 'Statut' };

    const state = { category: 'all', status: 'all' };
    const dropdowns = [...document.querySelectorAll('.filters-bar .dropdown')];
    if (!dropdowns.length) return;

    /* ---------- listes déroulantes : menu ouvert = aria-expanded du bouton (nav.css affiche la liste qui le suit) ---------- */
    const isOpen = (dd) => dd.querySelector('.dropbtn').getAttribute('aria-expanded') === 'true';
    function setOpen(dd, open) {
        dd.querySelector('.dropbtn').setAttribute('aria-expanded', String(open));
    }
    const closeAll = (except) => dropdowns.forEach(d => { if (d !== except) setOpen(d, false); });

    /* ---------- application des filtres ---------- */
    function apply() {
        // les filtres servent aussi à la page Carte (carte.js écoute cet évènement)
        document.dispatchEvent(new CustomEvent('projets:filtre', { detail: { category: state.category, status: state.status } }));
        const gallery = document.getElementById('gallery');
        if (!gallery) return;
        let visible = 0;
        gallery.querySelectorAll('.tile').forEach(card => {
            const ok = (state.category === 'all' || card.dataset.category === state.category)
                    && (state.status === 'all' || card.dataset.status === state.status);
            card.hidden = !ok;
            if (ok) visible++;
        });
        let empty = gallery.querySelector('.projets-empty--filter');
        if (!visible && gallery.querySelector('.tile')) {
            if (!empty) {
                empty = document.createElement('p');
                empty.className = 'projets-empty projets-empty--filter';
                empty.setAttribute('role', 'status');
                empty.textContent = 'Aucun projet ne correspond à ces filtres.';
                const reset = document.createElement('button');
                reset.type = 'button';
                reset.className = 'projets-reset';
                reset.textContent = 'Voir tous les projets';
                empty.appendChild(reset);
                gallery.appendChild(empty);
            }
        } else if (empty) {
            empty.remove();
        }
    }

    /* ---------- choix d'un filtre ---------- */
    function choose(dd, item, keepFocus) {
        const group = dd.dataset.group;
        state[group] = item.dataset.value;
        dd.querySelectorAll('.filter-item').forEach(i => i.setAttribute('aria-pressed', String(i === item)));
        const btn = dd.querySelector('.dropbtn');
        const label = item.dataset.value === 'all' ? INTITULES[group] : item.textContent;
        btn.textContent = label + ' ▾';
        setOpen(dd, false);
        dd.classList.add('hover-off');       // la souris est encore dessus : on ne rouvre pas au survol tant qu'elle n'est pas sortie
        if (keepFocus) btn.focus({ preventScroll: true });
        apply();
    }

    /* ---------- souris, toucher, clavier ---------- */
    dropdowns.forEach(dd => {
        const btn = dd.querySelector('.dropbtn');
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = !isOpen(dd);
            closeAll(dd);
            setOpen(dd, open);
        });
        dd.querySelectorAll('.filter-item').forEach(item =>
            item.addEventListener('click', (e) => { e.stopPropagation(); choose(dd, item, true); }));
        // flèches haut / bas : se déplacer dans la liste
        dd.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            const items = [...dd.querySelectorAll('.filter-item')];
            e.preventDefault();
            if (!isOpen(dd)) setOpen(dd, true);
            const i = items.indexOf(document.activeElement);
            const next = i === -1 ? items.findIndex(x => x.getAttribute('aria-pressed') === 'true')
                                  : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
            items[next].focus();
        });
        // la souris quitte le menu : il se referme (même s'il a été ouvert au clic)
        dd.addEventListener('mouseleave', () => {
            dd.classList.remove('hover-off');
            if (window.matchMedia('(hover: hover)').matches) setOpen(dd, false);
        });
    });

    document.addEventListener('click', (e) => {
        if (e.target.closest('.projets-reset')) {
            dropdowns.forEach(dd => choose(dd, dd.querySelector('.filter-item[data-value="all"]'), false));
            return;
        }
        if (!e.target.closest('.dropdown')) closeAll();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const open = dropdowns.find(isOpen);
        if (open) { setOpen(open, false); open.querySelector('.dropbtn').focus(); }
    });
    // Tab hors d'un menu ouvert : il se referme
    document.addEventListener('focusin', (e) => {
        dropdowns.forEach(d => { if (isOpen(d) && !d.contains(e.target)) setOpen(d, false); });
    });
})();
