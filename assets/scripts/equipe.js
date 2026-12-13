/**
 * Cartes de l'équipe (page Agence) et des actualités — v22 : la fiche s'ouvre dans une vraie fenêtre
 * de dialogue native (<dialog> + showModal), d'après Modern Web Guidance (guides dialog, light-dismiss-a-dialog,
 * prevent-page-scroll-under-modal-dialog).
 *
 * Ce que le navigateur fait désormais tout seul : page derrière rendue inactive (clic, clavier, lecteurs d'écran),
 * focus enfermé dans la fiche puis rendu à la carte à la fermeture, touche Échap / geste retour, premier plan.
 * Comportement voulu conservé : un clic n'importe où (dans la fiche ou à côté) la referme ; pas de bouton « Fermer ».
 * Le défilement de la page derrière est bloqué en CSS (overscroll-behavior), sans toucher au défilement de la page.
 * Le HTML généré par l'outil admin (onclick="expandCard(this)") reste inchangé.
 */
(function () {

    let fiche = null;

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

    /* Appelée par l'attribut onclick des cartes (HTML généré) */
    window.expandCard = function (card, event) {
        if (event) event.stopPropagation();
        if (fiche && fiche.open) fiche.close(); else ouvrir(card);
    };

    function init() {
        document.querySelectorAll('.member-card').forEach(card => {
            const titre = card.querySelector('.member-info h2');
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('aria-haspopup', 'dialog');
            card.setAttribute('aria-expanded', 'false');
            card.setAttribute('aria-label', `${titre ? titre.textContent.trim() : 'Fiche'} — ouvrir la fiche`);
            card.addEventListener('keydown', (e) => {
                if (e.target !== card) return;
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(card); }
            });
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
