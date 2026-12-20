/*
 * INDEX DES PROJETS (uniquement pour les tuiles de la page Projets)
 * ------------------------------------------------------------------
 * Fichier géré par l'outil admin/index.html. Le contenu détaillé de chaque projet vit dans SA PROPRE PAGE :
 *     pages/projets/<nom>.html   (créée par l'outil admin/index.html)
 *
 * Champs :
 *   id          : nom EXACT du dossier d'images dans assets/images/projets/
 *   page        : page du projet, relative à pages/  (ex. "projets/eloyes.html")
 *   cover       : image de couverture de la tuile (chemin relatif à assets/images/, ex. projets/eloyes/photo.jpg)
 *   format      : "portrait" | "paysage"  (forme de la tuile)
 *   cote        : "droite" → tuile portrait dans la moitié droite de la mosaïque (sinon à gauche)      — facultatif
 *   miseEnAvant : true → affiché en premier, en portrait (un seul conseillé)
 *   categorie   : enseignement | public | industriel | logements | prive | sante | tertiaire
 *   statut      : "en-cours" | "termine"
 *   lieu        : commune affichée sur la carte, ex. "Éloyes (88)"                       — facultatif
 *   lat, lng    : coordonnées GPS de l'épingle (degrés décimaux), ex. 48.0950 / 6.6040      — facultatif
 *                 (sans coordonnées, le projet n'apparaît pas sur la carte, seulement dans la mosaïque)
 *   approx      : true = emplacement approximatif (coordonnées arrondies à ~1 km, ex. maison de particulier)
 */
const PROJETS = [
  {
    "id": "eloyes",
    "page": "projets/eloyes.html",
    "titre": "Maison de santé pluridisciplinaire",
    "annee": "2024",
    "categorie": "sante",
    "categorieLabel": "santé",
    "statut": "termine",
    "format": "portrait",
    "miseEnAvant": true,
    "cover": "projets/eloyes/24-img-3335.webp",
    "lieu": "Éloyes (88)",
    "lat": 48.09,
    "lng": 6.6,
    "approx": true
  },
  {
    "id": "bouxieres",
    "page": "projets/bouxieres.html",
    "titre": "Groupe Scolaire Bouxières-aux-Chênes",
    "annee": "2026",
    "categorie": "enseignement",
    "categorieLabel": "enseignement",
    "statut": "termine",
    "format": "paysage",
    "miseEnAvant": false,
    "cover": "projets/bouxieres/bouxieres.webp",
    "lieu": "Bouxières-aux-Chênes (54)",
    "lat": 48.7706,
    "lng": 6.2672,
    "approx": true
  },
  {
    "id": "college-levens",
    "page": "projets/college-levens.html",
    "titre": "Collège Levens",
    "annee": "2026",
    "categorie": "enseignement",
    "categorieLabel": "enseignement",
    "statut": "en-cours",
    "format": "paysage",
    "miseEnAvant": false,
    "cover": "diaporama/9-levens.webp",
    "lieu": "Nice",
    "lat": 43.69753,
    "lng": 7.26677
  },
  {
    "id": "cantine-scolaire",
    "page": "projets/cantine-scolaire.html",
    "titre": "Cantine scolaire du centre",
    "annee": "2026",
    "categorie": "public",
    "categorieLabel": "équipement public",
    "statut": "termine",
    "format": "portrait",
    "miseEnAvant": false,
    "cover": "projets/essey/jjb07013.webp",
    "cote": "droite",
    "lieu": "Essey-lès-Nancy (54)",
    "lat": 48.7061,
    "lng": 6.22284
  },
  {
    "id": "groupe-scolaire-roville-devant-bayon",
    "page": "projets/groupe-scolaire-roville-devant-bayon.html",
    "titre": "Groupe scolaire Roville Devant Bayon",
    "annee": "2026",
    "categorie": "enseignement",
    "categorieLabel": "enseignement",
    "statut": "termine",
    "format": "paysage",
    "miseEnAvant": false,
    "cover": "diaporama/13-roville.webp",
    "lat": 48.47422,
    "lng": 6.31268
  }
];
