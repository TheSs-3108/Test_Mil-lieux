/**
 * CARTES ET FICHES (pages Équipe et Actualités). Apparence : fiches.css.
 * - Une carte (.member-card) s'ouvre au clic, à Entrée et à Espace.
 * - La fiche est une fenêtre native (<dialog> + showModal) : le navigateur gère le focus, la touche Échap
 *   et rend la page derrière inactive.
 * - Un clic n'importe où, dans la fiche ou à côté, la referme ; pas de bouton « Fermer ».
 */
(function () {
    let fiche = null;

    /* ---------- fenêtre (créée à la première ouverture) ---------- */
    function creerFiche() {
        fiche = document.createElement('dialog');
        fiche.className = 'fiche';
        fiche.setAttribute('closedby', 'any');            // clic à côté = fermer (amélioration progressive)
        fiche.setAttribute('aria-labelledby', 'fiche-titre');
        // un clic dans la fiche ou sur le fond la ferme (sauf sur un lien du texte) : marche aussi sans closedby
        fiche.addEventListener('click', (e) => {
            if (e.target.closest('a[href]')) return;
            fiche.close();
        });
        fiche.addEventListener('close', () => {
            fiche.replaceChildren();
            document.querySelectorAll('.member-card[aria-expanded="true"]').forEach(c => c.setAttribute('aria-expanded', 'false'));
        });
        document.body.appendChild(fiche);
    }

    /* ---------- ouverture : copie du contenu de la carte ---------- */
    function ouvrir(card) {
        if (!fiche) creerFiche();
        const inner = card.querySelector('.card-inner');
        if (!inner) return;
        const copie = inner.cloneNode(true);
        copie.querySelector('.name-overlay')?.remove();          // le nom en bas de la carte ne sert pas dans la fiche
        const titre = copie.querySelector('.member-info h2');
        if (titre) titre.id = 'fiche-titre';
        fiche.replaceChildren(copie);
        card.setAttribute('aria-expanded', 'true');
        fiche.showModal();
        copie.querySelector('.member-info')?.scrollTo(0, 0);
    }

    /* ---------- cartes : se comportent comme des boutons ---------- */
    document.querySelectorAll('.member-card').forEach(card => {
        const titre = card.querySelector('.member-info h2');
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-haspopup', 'dialog');
        card.setAttribute('aria-expanded', 'false');
        card.setAttribute('aria-label', `${titre ? titre.textContent.trim() : 'Fiche'} — ouvrir la fiche`);
        card.addEventListener('click', () => ouvrir(card));
        card.addEventListener('keydown', (e) => {
            if (e.target !== card) return;
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(card); }
        });
    });
})();
