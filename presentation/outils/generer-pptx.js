// Génère presentation/ksour-trails.pptx (12 diapositives) avec pptxgenjs.
// Usage (depuis la racine du dépôt) :
//   python3 presentation/outils/preparer-images.py /tmp/pp
//   NODE_PATH=$(npm root -g) node presentation/outils/generer-pptx.js /tmp/pp presentation/ksour-trails.pptx
// Polices : Space Grotesk (titres) et Inter (texte). Si elles ne sont pas installées, PowerPoint ou LibreOffice
// les remplace par une police par défaut : la mise en page reste lisible.
const PptxGenJS = require('pptxgenjs');
const img = process.argv[2] || '/tmp/pp';
const sortie = process.argv[3] || 'presentation/ksour-trails.pptx';

const C = { sable: 'F5EFE3', sableMoyen: 'EADFCB', encre: '1F1B14', palmier: '2E4A3B', palmierClair: 'DCE6DC',
  ocre: 'A8481A', ocreClair: 'F3DCC6', dore: 'EFC27A', bordure: 'D8CCB4', gris: '5C5446', blanc: 'FFFFFF', brun: '3B2418' };
const TITRE = 'Space Grotesk', TEXTE = 'Inter';

const pres = new PptxGenJS();
pres.layout = 'LAYOUT_16x9'; // 10 x 5.625 pouces
pres.title = 'Ksour Trails : présentation de soutenance';
pres.author = 'Ettiss Mohamed Rayen';

function base(num, kicker, titre) {
  const s = pres.addSlide();
  s.background = { color: C.sable };
  s.addText(kicker.toUpperCase(), { x: 0.5, y: 0.3, w: 9, h: 0.3, fontFace: TEXTE, fontSize: 11, bold: true, color: C.ocre, charSpacing: 2, margin: 0 });
  s.addText(titre, { x: 0.5, y: 0.6, w: 9, h: 0.65, fontFace: TITRE, fontSize: 28, bold: true, color: C.palmier, margin: 0, valign: 'middle' });
  s.addText('Ksour Trails · Module Développement Angular', { x: 0.5, y: 5.25, w: 6, h: 0.25, fontFace: TEXTE, fontSize: 9, color: C.gris, margin: 0 });
  s.addText(String(num), { x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontFace: TEXTE, fontSize: 9, color: C.gris, align: 'right', margin: 0 });
  return s;
}
const carte = (s, x, y, w, h, fill = C.blanc) =>
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: C.bordure, width: 1 } });
const photo = (s, nom, x, y, w, h) => {
  s.addShape(pres.shapes.RECTANGLE, { x: x - 0.02, y: y - 0.02, w: w + 0.04, h: h + 0.04, fill: { color: C.bordure }, line: { color: C.bordure, width: 0 } });
  s.addImage({ path: `${img}/${nom}`, x, y, w, h });
};

// 1. Titre
{
  const s = pres.addSlide();
  s.background = { color: C.palmier };
  // Décor : bandes de coucher de soleil et silhouette de ksar (formes simples, comme l'illustration du site)
  const bandes = [['5B3A3F', 3.7, 0.55], ['A5533A', 4.25, 0.5], ['D98B4A', 4.75, 0.35], ['EFC27A', 5.1, 0.525]];
  bandes.forEach(([c, y, h]) => s.addShape(pres.shapes.RECTANGLE, { x: 0, y, w: 10, h, fill: { color: c }, line: { color: c, width: 0 } }));
  s.addShape(pres.shapes.OVAL, { x: 7.4, y: 3.15, w: 1.0, h: 1.0, fill: { color: 'F4D99B' }, line: { color: 'F4D99B', width: 0 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 6.5, y: 4.55, w: 2.6, h: 0.75, fill: { color: '3B2418' }, line: { color: '3B2418', width: 0 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 6.8, y: 4.2, w: 0.9, h: 0.35, fill: { color: '3B2418' }, line: { color: '3B2418', width: 0 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 7.85, y: 3.95, w: 0.8, h: 0.6, fill: { color: '3B2418' }, line: { color: '3B2418', width: 0 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 5.4, w: 10, h: 0.225, fill: { color: '6E3A25' }, line: { color: '6E3A25', width: 0 } });
  s.addText('SUD TUNISIEN · CIRCUITS PATRIMONIAUX', { x: 0.6, y: 0.8, w: 8, h: 0.3, fontFace: TEXTE, fontSize: 12, bold: true, color: C.dore, charSpacing: 3, margin: 0 });
  s.addText('Ksour Trails', { x: 0.6, y: 1.2, w: 8.5, h: 1.0, fontFace: TITRE, fontSize: 54, bold: true, color: C.blanc, margin: 0 });
  s.addText('Explorer les ksour, composer un circuit, réserver avec un guide local', { x: 0.6, y: 2.2, w: 9, h: 0.5, fontFace: TEXTE, fontSize: 17, color: 'E8EFE8', margin: 0 });
  s.addText([
    { text: 'Ettiss Mohamed Rayen', options: { bold: true, breakLine: true } },
    { text: 'Module Développement Angular · projet individuel', options: { breakLine: true } },
    { text: 'Décembre 2026' },
  ], { x: 0.6, y: 2.8, w: 5.5, h: 0.8, fontFace: TEXTE, fontSize: 13, color: C.blanc, margin: 0, valign: 'top' });
  s.addNotes("Bonjour. Je présente Ksour Trails, mon projet du module Développement Angular. Durée visée : 10 à 12 minutes, dont environ 4 minutes de démonstration en direct. Plan : le problème, la solution, le design et l'aperçu du site, la démonstration, puis ce qu'il y a derrière (architecture, principes Angular, API, Docker, méthode de travail). Le décor de cette diapositive reprend l'illustration de ksar du site, dessinée en SVG dans le code.");
}

// 2. Problème
{
  const s = base(2, 'Le problème', 'Des ksour nombreux, une information dispersée');
  const items = [
    ['Comparer', "Les ksour du Sud (Chenini, Douiret, Ghomrassen...) sont difficiles à comparer entre eux."],
    ['Composer', "Difficile de bâtir un parcours cohérent : combien de temps, quelle distance, quel coût ?"],
    ['Réserver', "Pas d'outil simple pour réserver un départ avec un guide local, ni de gestion des places."],
  ];
  items.forEach(([t, d], i) => {
    const x = 0.5 + i * 3.05;
    carte(s, x, 1.65, 2.85, 2.3);
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.65, w: 2.85, h: 0.12, fill: { color: [C.ocre, C.dore, C.palmier][i] }, line: { color: [C.ocre, C.dore, C.palmier][i], width: 0 } });
    s.addText(t, { x: x + 0.25, y: 1.95, w: 2.4, h: 0.5, fontFace: TITRE, fontSize: 22, bold: true, color: C.palmier, margin: 0 });
    s.addText(d, { x: x + 0.25, y: 2.55, w: 2.4, h: 1.3, fontFace: TEXTE, fontSize: 14, color: C.encre, margin: 0, valign: 'top' });
  });
  s.addText("Point de départ : le cahier des charges du projet (docs/cahier-des-charges.md).", { x: 0.5, y: 4.3, w: 9, h: 0.3, fontFace: TEXTE, fontSize: 12, italic: true, color: C.gris, margin: 0 });
  s.addNotes("Découvrir et réserver une visite dans les ksour du Sud est dispersé : l'information est éparpillée, composer un parcours cohérent est difficile, et la réservation n'est pas organisée. Je ne cite pas de chiffres de marché : je n'en ai pas de source vérifiée. Le point de départ est le cahier des charges du projet (docs/cahier-des-charges.md).");
}

// 3. Solution et rôles
{
  const s = base(3, 'La solution', 'Une plateforme, trois gestes, quatre rôles');
  const gestes = [['1', 'Explorer', 'Liste des ksour avec recherche, fiches, circuits, guides'], ['2', 'Composer', 'Constructeur : durée, distance et prix recalculés à chaque clic'], ['3', 'Réserver', "Départ avec un guide, places restantes, annulation jusqu'à 24 h avant"]];
  gestes.forEach(([n, t, d], i) => {
    const x = 0.5 + i * 3.05;
    carte(s, x, 1.5, 2.85, 1.45);
    s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: 1.7, w: 0.5, h: 0.5, fill: { color: C.ocre }, line: { color: C.ocre, width: 0 } });
    s.addText(n, { x: x + 0.2, y: 1.7, w: 0.5, h: 0.5, fontFace: TITRE, fontSize: 16, bold: true, color: C.blanc, align: 'center', valign: 'middle', margin: 0 });
    s.addText(t, { x: x + 0.85, y: 1.7, w: 1.9, h: 0.5, fontFace: TITRE, fontSize: 18, bold: true, color: C.palmier, valign: 'middle', margin: 0 });
    s.addText(d, { x: x + 0.2, y: 2.28, w: 2.5, h: 0.6, fontFace: TEXTE, fontSize: 11, color: C.encre, margin: 0, valign: 'top' });
  });
  const roles = [['Visiteur', "Consulte ksour, circuits, guides ; construit un circuit ; s'inscrit"], ['Voyageur', 'Réserve un départ, gère et annule ses réservations'], ['Guide', 'Crée ses départs, voit ses voyageurs, confirme ou refuse'], ['Admin', 'Gère ksour, circuits, guides et toutes les réservations']];
  roles.forEach(([t, d], i) => {
    const x = 0.5 + i * 2.28;
    carte(s, x, 3.2, 2.15, 1.55, C.palmierClair);
    s.addText(t, { x: x + 0.15, y: 3.3, w: 1.85, h: 0.4, fontFace: TITRE, fontSize: 16, bold: true, color: C.palmier, margin: 0 });
    s.addText(d, { x: x + 0.15, y: 3.75, w: 1.85, h: 0.95, fontFace: TEXTE, fontSize: 11, color: C.encre, margin: 0, valign: 'top' });
  });
  s.addNotes("Une seule plateforme web avec trois gestes : explorer les ksour, composer un circuit, réserver un départ avec un guide. Quatre rôles : le visiteur n'a pas de compte (c'est l'absence de jeton), un compte inscrit est toujours voyageur, le guide et l'admin sont créés par le seed ou par l'admin. Les règles métier protègent la réservation : places limitées, pas de date passée, annulation jusqu'à 24 h avant. Source : tableau des rôles du cahier des charges.");
}

// 4. Processus de design
{
  const s = base(4, 'Le design', 'De la maquette au code');
  photo(s, 'mk-accueil.png', 0.5, 1.4, 3.0, 1.875);
  photo(s, 'cap-accueil.png', 3.75, 1.4, 3.0, 1.875);
  photo(s, 'cap-mobile.png', 7.35, 1.4, 0.865, 1.875 * 1.0);
  s.addText('Maquette (accueil)', { x: 0.5, y: 3.33, w: 3.0, h: 0.25, fontFace: TEXTE, fontSize: 10, color: C.gris, margin: 0 });
  s.addText('Application (même page)', { x: 3.75, y: 3.33, w: 3.0, h: 0.25, fontFace: TEXTE, fontSize: 10, color: C.gris, margin: 0 });
  s.addText('360 px', { x: 7.35, y: 3.33, w: 1.2, h: 0.25, fontFace: TEXTE, fontSize: 10, color: C.gris, margin: 0 });
  const etapes = [['1 · Maquettes', "8 écrans dessinés, dont les états d'erreur et l'accueil mobile"], ['2 · Charte', 'Palette sable, vert palmier, ocre, or ; Space Grotesk et Inter ; variables CSS'], ['3 · Code', '5 composants d\'affichage ; logique et messages inchangés'], ['4 · Contrôle', '23 tests, build sans avertissement, 360 px sans débordement']];
  etapes.forEach(([t, d], i) => {
    const x = 0.5 + i * 2.28;
    carte(s, x, 3.75, 2.15, 1.3);
    s.addText(t, { x: x + 0.12, y: 3.82, w: 1.9, h: 0.3, fontFace: TITRE, fontSize: 13, bold: true, color: C.ocre, margin: 0 });
    s.addText(d, { x: x + 0.12, y: 4.15, w: 1.92, h: 0.85, fontFace: TEXTE, fontSize: 10, color: C.encre, margin: 0, valign: 'top' });
  });
  // pastilles de couleur de la charte
  [[C.sable, 'sable'], [C.palmier, 'palmier'], [C.ocre, 'ocre'], [C.dore, 'or']].forEach(([c, n], i) => {
    s.addShape(pres.shapes.OVAL, { x: 8.55, y: 1.45 + i * 0.5, w: 0.35, h: 0.35, fill: { color: c }, line: { color: C.bordure, width: 1 } });
    s.addText(`#${c}`, { x: 8.98, y: 1.45 + i * 0.5, w: 0.9, h: 0.35, fontFace: TEXTE, fontSize: 9, color: C.gris, valign: 'middle', margin: 0 });
  });
  s.addNotes("Le design est passé par des maquettes : huit écrans dessinés et validés (accueil, liste des circuits, détail et réservation, constructeur, mes réservations, espace guide, connexion, accueil mobile), rendus dans docs/maquettes. Les couleurs et polices sont devenues des variables CSS (palette sable, vert palmier, ocre, or ; Space Grotesk pour les titres, Inter pour le texte), puis cinq composants d'affichage ont été ajoutés (ksar-art, badge-difficulte, page-entete, plan-ksour, pied-de-page) sans toucher aux services, aux routes ni aux messages d'erreur. À gauche la maquette, au centre la vraie page, à droite la même page à 360 px. Écarts assumés : les filtres Ksar et Prix maximum de la maquette n'existent pas dans l'API ; les durées et prix des maquettes sont des exemples, l'application affiche les données de l'API. Contrôles faits : 23 tests Vitest et ng build sans avertissement ; pas de débordement horizontal à 360 px sur 16 routes. Non vérifié : le rendu avec les vraies polices Google dans les captures (téléchargement impossible dans l'environnement de prise de vue) et les autres navigateurs que Chromium.");
}

// 5. Aperçu
{
  const s = base(5, 'Aperçu du site', 'Trois écrans réels');
  const vues = [['cap-circuits.png', 'Circuits', 'Filtres, badges de difficulté, plan schématique des ksour'], ['cap-constructeur.png', 'Constructeur', '3 ksour cochés : 2h33, 11,8 km, 35,90 TND, recalculés en direct'], ['cap-capacite.png', 'Réservation', '12 personnes pour 10 places : message du validateur, bouton bloqué']];
  vues.forEach(([f, l, d], i) => {
    const x = 0.5 + i * 3.05;
    photo(s, f, x, 1.5, 2.85, 1.78);
    s.addText(l, { x, y: 3.42, w: 2.85, h: 0.3, fontFace: TITRE, fontSize: 15, bold: true, color: C.palmier, margin: 0 });
    s.addText(d, { x, y: 3.75, w: 2.85, h: 0.6, fontFace: TEXTE, fontSize: 11, color: C.encre, margin: 0, valign: 'top' });
  });
  s.addText("Captures réelles de l'application (docs/captures/04, 06, 16), lancée sans Docker sur les données de démonstration.", { x: 0.5, y: 4.6, w: 9, h: 0.5, fontFace: TEXTE, fontSize: 11, italic: true, color: C.gris, margin: 0 });
  s.addNotes("Trois écrans réels de l'application, captures du dépôt (docs/captures). Elles viennent d'un lancement sans Docker (base locale, serveur statique), pas de Nginx. Gauche : liste des circuits avec filtres, badges de difficulté et plan schématique. Centre : constructeur avec trois ksar cochés, 2h33, 11,8 km, 35,90 TND, recalculés dans le navigateur (ce sont des estimations). Droite : réservation avec 12 personnes demandées pour un départ de 10 places, message d'erreur du validateur et bouton bloqué.");
}

// 6. Démonstration
{
  const s = base(6, 'Démonstration', 'En direct : 4 minutes 30');
  const etapes = [['1 min', 'Visiteur : liste des ksour, recherche, fiche de Chenini'], ['1 min', 'Constructeur : 3 ksour cochés, durée, distance, prix'], ['1 min', 'Voyageur : réservation refusée (capacité) puis valide'], ['30 s', 'Mes réservations : annulation'], ['30 s', 'Guide : départ qui chevauche, refusé'], ['30 s', "Admin : ajout d'un ksar, puis dans Swagger"]];
  etapes.forEach(([t, d], i) => {
    const y = 1.45 + i * 0.58;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y, w: 0.95, h: 0.45, rectRadius: 0.2, fill: { color: C.ocre }, line: { color: C.ocre, width: 0 } });
    s.addText(t, { x: 0.5, y, w: 0.95, h: 0.45, fontFace: TEXTE, fontSize: 12, bold: true, color: C.blanc, align: 'center', valign: 'middle', margin: 0 });
    s.addText(d, { x: 1.6, y, w: 4.9, h: 0.45, fontFace: TEXTE, fontSize: 14, color: C.encre, valign: 'middle', margin: 0 });
  });
  carte(s, 6.8, 1.45, 2.7, 2.5, C.palmier);
  s.addText('Comptes de démonstration', { x: 6.95, y: 1.55, w: 2.4, h: 0.5, fontFace: TITRE, fontSize: 14, bold: true, color: C.dore, margin: 0 });
  s.addText([
    { text: 'voyageur@ksour.tn', options: { breakLine: true } },
    { text: 'guide@ksour.tn', options: { breakLine: true } },
    { text: 'admin@ksour.tn', options: { breakLine: true } },
    { text: ' ', options: { breakLine: true } },
    { text: 'Mots de passe : voir presentation/demo.md', options: { fontSize: 10 } },
  ], { x: 6.95, y: 2.1, w: 2.45, h: 1.7, fontFace: TEXTE, fontSize: 13, color: C.blanc, margin: 0, valign: 'top' });
  s.addNotes("Annoncer le scénario puis basculer sur le navigateur. Le détail minuté et les comptes sont dans presentation/demo.md. Si Docker ou le réseau échoue : plan B avec les captures de docs/captures et Swagger en capture (docs/swagger.png). Le scénario n'a pas été rejoué de bout en bout avec Docker (non vérifié : Docker indisponible) : à répéter avant la soutenance.");
}

// 7. Architecture
{
  const s = base(7, 'Architecture simple', 'Trois conteneurs');
  photo(s, 'archi.png', 0.5, 1.5, 9.0, 3.18 * 1.0);
  s.addText('Schéma du dépôt : docs/schemas/architecture.png (source Mermaid : architecture.mmd).', { x: 0.5, y: 4.85, w: 9, h: 0.3, fontFace: TEXTE, fontSize: 11, italic: true, color: C.gris, margin: 0 });
  s.addNotes("Trois services dans docker-compose : frontend Angular compilé servi par Nginx sur le port 4200, API Node.js 22 et Express 5 sur le port 5000, PostgreSQL 16 avec un volume. Le navigateur appelle l'API directement en JSON avec un jeton JWT. Source : docs/schemas/architecture et rapport chapitre 3. Limite assumée : pas de proxy Nginx, donc CORS ouvert côté API.");
}

// 8. Principes Angular
{
  const s = base(8, 'Principes Angular', 'Un principe, un exemple dans le code');
  const th = { bold: true, color: C.blanc, fill: { color: C.palmier }, fontFace: TEXTE, fontSize: 11 };
  const td = (t, b = false) => ({ text: t, options: { fontFace: TEXTE, fontSize: 11, color: C.encre, bold: b, fill: { color: C.blanc } } });
  const rows = [
    [{ text: 'Principe', options: th }, { text: 'Exemple dans le code', options: th }],
    [td('Composants @Input / @Output / input()', true), td('circuit-card.ts (@Input, @Output choisi) ; ksar-art.ts (input())')],
    [td('Pipes personnalisés', true), td('duree.pipe.ts, prix-tnd.pipe.ts')],
    [td('Services et injection', true), td('circuit.service.ts, auth.service.ts')],
    [td('Routage', true), td('app.routes.ts : ksour/:id, chargement paresseux')],
    [td('Formulaires et validateurs', true), td('capaciteMax, pasDeChevauchement, etapesValides')],
    [td('HttpClient', true), td('services avec HttpParams ; provideHttpClient')],
    [td('Signals', true), td('circuit-builder.store.ts : signal, computed ; plan-ksour.ts : computed')],
    [td('Tests', true), td('23 tests Vitest (fichiers *.spec.ts)')],
    [td('Bonus : guards, interceptor', true), td('guards.ts (authGuard, roleGuard), auth.interceptor.ts')],
  ];
  s.addTable(rows, { x: 0.5, y: 1.4, w: 9.0, colW: [3.3, 5.7], border: { type: 'solid', color: C.bordure, pt: 1 }, rowH: 0.36, valign: 'middle', margin: [0, 0.1, 0, 0.1] });
  s.addNotes("Un principe, un exemple, un fichier : tout est dans le rapport chapitre 5 avec le chemin complet sous frontend/src/app. Les cinq composants d'affichage de la refonte du design utilisent les entrées à base de Signals (input) et computed. Il n'y a pas de directive personnalisée : seulement les directives et blocs intégrés. effect() n'est pas utilisé. Tests : 23 tests Vitest dans le frontend, rejoués sur le nouveau design.");
}

// 9. API et Swagger
{
  const s = base(9, 'API et Swagger', '29 endpoints documentés');
  photo(s, 'swagger-haut.png', 0.5, 1.45, 5.6, 3.28);
  const faits = ['29 endpoints, 6 ressources', '7 entités PostgreSQL', 'Documentation OpenAPI sur chaque route', 'JWT + bcrypt, rôles vérifiés côté API', 'Codes 200, 201, 400, 401, 403, 404, 409'];
  s.addText(faits.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < faits.length - 1 } })), { x: 6.4, y: 1.5, w: 3.1, h: 3.0, fontFace: TEXTE, fontSize: 13, color: C.encre, paraSpaceAfter: 8, margin: 0, valign: 'top' });
  s.addNotes("L'API Express compte 29 endpoints sur 6 ressources (auth, ksour, circuits, guides, départs, réservations), sept entités en base. Chaque endpoint est documenté en OpenAPI par commentaires JSDoc. Swagger UI est sur http://localhost:5000/api-docs. La capture montre le haut de la page de docs/swagger.png (image recadrée).");
}

// 10. Docker
{
  const s = base(10, 'Docker', 'Un seul ordre de lancement');
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.4, w: 9, h: 0.6, rectRadius: 0.1, fill: { color: C.encre }, line: { color: C.encre, width: 0 } });
  s.addText('cp .env.example .env  &&  docker compose up --build', { x: 0.7, y: 1.4, w: 8.6, h: 0.6, fontFace: 'Courier New', fontSize: 16, color: C.dore, valign: 'middle', margin: 0 });
  [['db', 'PostgreSQL 16 :5432'], ['api', 'Express :5000'], ['frontend', 'Nginx :4200']].forEach(([t, d], i) => {
    const x = 0.5 + i * 3.05;
    carte(s, x, 2.3, 2.85, 1.0, C.palmierClair);
    s.addText([{ text: t, options: { bold: true, fontFace: TITRE, fontSize: 16, color: C.palmier, breakLine: true } }, { text: d, options: { fontFace: TEXTE, fontSize: 12, color: C.encre } }], { x: x + 0.2, y: 2.35, w: 2.5, h: 0.9, margin: 0, valign: 'middle' });
  });
  carte(s, 0.5, 3.55, 9, 1.35, C.ocreClair);
  s.addText([
    { text: 'Non vérifié : Docker indisponible.', options: { bold: true, color: 'A8481A', breakLine: true } },
    { text: "Docker Hub était inaccessible pendant le développement ; seul docker compose config a été validé. À confirmer par Mohamed. Le reste a été exécuté sans Docker (API, seed, 43 + 23 tests, build).", options: { color: C.encre } },
  ], { x: 0.7, y: 3.6, w: 8.6, h: 1.25, fontFace: TEXTE, fontSize: 13, margin: 0, valign: 'middle' });
  s.addNotes("Commande de lancement : cp .env.example .env puis docker compose up --build. Trois services : db, api, frontend. Honnêteté : le démarrage à froid avec Docker n'a PAS été vérifié, car Docker Hub était inaccessible depuis l'environnement de développement (voir docs/prompts/BLOCAGES.md). Seule la validité de docker-compose.yml a été contrôlée avec docker compose config. Le reste (API, seed, 43 tests backend, 23 tests frontend, build) a été vérifié sans Docker. À confirmer par Mohamed sur une machine avec accès à Docker Hub avant la soutenance.");
}

// 11. Gestion de projet
{
  const s = base(11, 'Méthode', 'Gestion de projet et agents');
  const cartes = [['Kanban + Issues', 'Une Issue par prompt, tableau GitHub Projects'], ['Branches + PR', "Une branche par fonctionnalité, fusion par l'étudiant"], ['Journal des prompts', 'docs/prompts/NNN-*.md : prompt exact, résultat, vérifications'], ['Agents et skills', '6 agents, skills dans .claude/skills, voir docs/agents-et-skills.md']];
  cartes.forEach(([t, d], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.5 + Math.floor(i / 2) * 1.7;
    carte(s, x, y, 4.4, 1.5);
    s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.2, w: 0.1, h: 1.1, fill: { color: C.ocre }, line: { color: C.ocre, width: 0 } });
    s.addText(t, { x: x + 0.3, y: y + 0.15, w: 3.9, h: 0.45, fontFace: TITRE, fontSize: 17, bold: true, color: C.palmier, margin: 0 });
    s.addText(d, { x: x + 0.3, y: y + 0.65, w: 3.9, h: 0.75, fontFace: TEXTE, fontSize: 12, color: C.encre, margin: 0, valign: 'top' });
  });
  s.addNotes("Une Issue par prompt dans le tableau Kanban GitHub Projects, une branche par fonctionnalité, des petits commits au format type(scope): résumé (prompt NNN), une Pull Request liée à l'Issue (Closes #N). Chaque prompt est journalisé dans docs/prompts (33 journaux à ce jour, dont la refonte du design, prompt 032, et cette mise à jour, prompt 033). Le travail est délégué à six agents (backend, frontend, docker, tests, docs, reviewer) avec des skills, décrits dans docs/agents-et-skills.md. Les agents ne fusionnent jamais : c'est moi qui relis et fusionne. La section Ce que j'ai compris de chaque journal est écrite par l'étudiant.");
}

// 12. Limites
{
  const s = base(12, 'Pour finir', 'Limites, évolutions, questions');
  carte(s, 0.5, 1.5, 4.4, 2.6);
  s.addText('Limites', { x: 0.75, y: 1.6, w: 3.9, h: 0.4, fontFace: TITRE, fontSize: 18, bold: true, color: C.ocre, margin: 0 });
  s.addText(['Démarrage Docker à froid non vérifié', 'Routes HTTP non couvertes par des tests automatiques', 'Pas de directive personnalisée', 'CORS ouvert (pas de proxy Nginx)', 'Polices Google chargées en ligne ; rendu vu seulement dans Chromium'].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })),
    { x: 0.75, y: 2.05, w: 4.0, h: 2.0, fontFace: TEXTE, fontSize: 12, color: C.encre, paraSpaceAfter: 4, margin: 0, valign: 'top' });
  carte(s, 5.1, 1.5, 4.4, 2.6);
  s.addText('Évolutions', { x: 5.35, y: 1.6, w: 3.9, h: 0.4, fontFace: TITRE, fontSize: 18, bold: true, color: C.palmier, margin: 0 });
  s.addText(['Passeport des ksour', 'Avis des voyageurs', 'Carte interactive (Leaflet)', 'Proxy Nginx, cookie HttpOnly', 'Polices hébergées dans le dépôt'].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })),
    { x: 5.35, y: 2.05, w: 4.0, h: 2.0, fontFace: TEXTE, fontSize: 12, color: C.encre, paraSpaceAfter: 4, margin: 0, valign: 'top' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 4.4, w: 9, h: 0.6, rectRadius: 0.25, fill: { color: C.palmier }, line: { color: C.palmier, width: 0 } });
  s.addText('Merci, des questions ?', { x: 0.5, y: 4.4, w: 9, h: 0.6, fontFace: TITRE, fontSize: 20, bold: true, color: C.dore, align: 'center', valign: 'middle', margin: 0 });
  s.addNotes("Limites honnêtes : Docker non vérifié à froid ; pas de tests automatiques des routes HTTP (vérifiées à la main avec curl) ; pas de directive personnalisée ; CORS ouvert faute de proxy Nginx ; captures prises sans Docker ; polices Google chargées depuis un site externe et rendu vu seulement dans Chromium. Évolutions : Passeport des ksour, avis, carte Leaflet, proxy Nginx, cookie HttpOnly, polices hébergées. Terminer par : merci, questions.");
}

pres.writeFile({ fileName: sortie }).then((f) => console.log('écrit', f));
