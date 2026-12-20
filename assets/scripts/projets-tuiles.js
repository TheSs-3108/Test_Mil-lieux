/**
 * PAGE PROJETS, MOSAÏQUE : construit les tuiles à partir de PROJETS (assets/data/projets-data.js).
 * Chaque tuile est un simple lien vers la page du projet. Apparence : projets.css ; filtres : projets-filtres.js.
 */
(function () {
    const gallery = document.getElementById('gallery');
    if (!gallery) return;
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

    function tuile(p) {
        const portrait = p.miseEnAvant || p.format === 'portrait';      // le projet mis en avant est toujours en portrait
        const cls = 'tile ' + (portrait ? 'tile--portrait' : 'tile--paysage') + (portrait && p.cote === 'droite' ? ' tile--droite' : '');
        return `
        <a class="${cls}" href="${esc(p.page)}" data-category="${esc(p.categorie)}" data-status="${esc(p.statut)}">
            <img src="../assets/images/${esc(p.cover)}" alt="${esc(p.titre)}" loading="lazy">
            <div class="tile-caption">
                <span class="tile-title">${esc(p.titre)}</span>
                <span class="tile-meta">${esc(p.annee)} · ${esc(p.categorieLabel)}</span>
            </div>
        </a>`;
    }

    if (typeof PROJETS === 'undefined' || !PROJETS.length) {
        gallery.innerHTML = '<p class="projets-empty">Aucun projet à afficher pour le moment.</p>';
        return;
    }
    // le projet mis en avant d'abord, puis l'ordre du fichier
    gallery.innerHTML = PROJETS.toSorted((a, b) => !!b.miseEnAvant - !!a.miseEnAvant).map(tuile).join('');
})();
