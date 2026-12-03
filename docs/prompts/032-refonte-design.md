# Prompt 032 — Refonte du design d'après les maquettes

**Agent** : frontend — skills : angular-feature, angular-reactive-forms, angular-signals-store, angular-guards-interceptors, git-pr-workflow, prompt-journal, kanban-issues
**Branche** : feature/refonte-design
**Issue** : #64 (Issue « Prompt 032 ») ; #37 « Maquettes des écrans principaux » (issue de l'étudiant, commentée, non fermée)
**Date** : 2026-12-03

## Prompt
Tâche : prompt 032 du projet Ksour Trails. Refonte visuelle complète du frontend Angular d'après les maquettes validées par Mohamed. Respecte CLAUDE.md (dépôt /home/claude/ksour-trails, repo GitHub Rayenettiss/ksour-trails ; si le dossier n'existe pas ou n'est pas à jour : add_repo puis clone/pull). Identité git : user.name « Ettiss Mohamed Rayen », user.email « ettissmohamedrayen123@gmail.com ». Ne fusionne jamais de PR.

Workflow :
1. `git checkout main && git pull`, branche `feature/refonte-design`. Crée une Issue « Prompt 032 — Refonte du design d'après les maquettes » (API REST via `gh api`, GraphQL est bloqué) ; la PR contient « Closes #N ». Commits au format `type(scope): résumé (prompt 032)`, plusieurs petits commits (tokens/styles globaux, layout+navbar, accueil, circuits, détail+réservation, constructeur, réservations, espace guide, connexion, responsive).
2. Journal : crée `docs/prompts/032-refonte-design.md` comme les journaux existants (prompt exact, agent frontend, skills appliqués, résultat ; laisse « Ce que j'ai compris / modifié » vide pour l'étudiant). Ajoute la ligne dans docs/prompts/README.md, docs/prompts/PLAN.md et docs/agents-et-skills.md. Ferme/commente l'Issue #37 (maquettes) en renvoyant à l'artefact des maquettes.

Source de vérité du design : les fichiers `/home/claude/mockups/project/*.dc.html` (lis-les tous, ce sont des pages HTML avec styles inline) : Main (accueil), Circuits (liste+filtres+carte), Circuit (détail+réservation), Constructeur, Reservations, Guide (espace guide), Connexion, Mobile (accueil 390 px). Si ces fichiers sont absents, le lien de l'artefact est https://claude.ai/artifact/1TiV4VT1McycUnEcuJpXne mais préfère les fichiers.

Design à reproduire : palette sable #F5EFE3 (fond), encre #1F1B14, vert palmier #2E4A3B (primaire, hover #1F3328, clair #DCE6DC), ocre #A8481A (accent, annulation, recherche), sable moyen #EADFCB, bordures #D8CCB4, texte secondaire #5C5446, jaune doré #EFC27A, erreur #B3261E ; polices Space Grotesk (titres) et Inter (texte) via Google Fonts ; boutons arrondis 999px, cartes blanches rayon 18-20px, badges de difficulté (Facile vert clair, Intermédiaire beige), hero plein écran avec illustration SVG de ksar au coucher du soleil (composant réutilisable `ksar-art` ou SVG inline, pas d'image externe), bloc de filtres qui chevauche le hero, plan schématique SVG des ksour, bandeaux d'alerte (chaleur juin-août, erreurs). Déclare ces valeurs comme variables CSS dans `src/styles.scss` (ou .css selon le projet).

Contraintes :
- Ne change AUCUNE logique métier, aucun service, aucune route, aucun nom d'API ; tu restyles les templates/styles et tu ajoutes seulement les composants d'affichage utiles (navbar, footer, hero, badge). Garde standalone components, Signals, formulaires réactifs, guards, interceptor tels quels. Les messages d'erreur existants (capacité, chevauchement, annulation 24 h, accès refusé) doivent rester identiques ; la liste de contrôle docs/TESTS-VENDREDI.md cite ces textes.
- Garde le code simple et lisible (l'étudiant doit pouvoir l'expliquer en soutenance) : pas de librairie UI ajoutée (pas de Material/Tailwind), du SCSS/CSS simple.
- Accessibilité : vrais <button>/<a>, <label> liés, contraste ≥ 4,5:1, cibles ≥ 44 px, aria-label sur les icônes seules.
- Responsive : correct à 360 px (menu qui se replie ou passe en liste, grilles en une colonne).
- Pas de données inventées en dur : les `[durée]`/`[prix]` des maquettes sont des placeholders, l'appli affiche les vraies données de l'API.
- Écrans absents de l'appli actuelle mais présents dans les maquettes : adapte à ce qui existe (ne crée pas de nouvelles fonctionnalités).

Vérifications obligatoires (lance-les réellement, ne dis rien que tu n'as pas exécuté) : `cd frontend && npm ci && npx ng test --watch=false` (23 tests doivent passer ; corrige les tests cassés par le changement de templates sans affaiblir leurs assertions), `npx ng build` sans erreur ni warning bloquant. Lance l'API + PostgreSQL local jetable comme au prompt 026/030 (sans Docker) et parcours le scénario de docs/TESTS-VENDREDI.md avec Chromium (captures). Régénère les captures de docs/captures utilisées par le README et presentation/demo.md avec le nouveau design (mêmes noms de fichiers). Ne prétends jamais que Docker a été testé : Docker Hub est inaccessible ; écris « non vérifié : Docker indisponible » si pertinent et ajoute une note dans docs/prompts/BLOCAGES.md si tu bloques.
Le rapport PDF et la présentation ne sont PAS à refaire maintenant : liste dans la PR « à régénérer après validation » (rapport/captures) pour un prompt ultérieur.

Fin de tâche : pousse la branche, ouvre la PR via `gh api repos/Rayenettiss/ksour-trails/pulls` (titre `feat(front): refonte du design d'après les maquettes (prompt 032)`, corps avec résumé, vérifications exécutées, captures avant/après si possible, `Closes #N`) puis appelle l'agent reviewer sur la branche et reporte son verdict dans le journal et la PR. Termine par un compte rendu court : ce qui est fait, ce qui est vérifié (et comment), ce qui ne l'est pas, numéro de la PR.

## Résultat
**Style global** (`frontend/src/styles.scss`) : toutes les valeurs de la charte sont des variables CSS (`--sable`, `--palmier`, `--ocre`, etc.), plus les éléments de base (boutons arrondis 999 px de 44 px minimum, champs, focus visible, `.carte`, `.champ`, `.erreur`, bandeaux d'alerte, `.bandeau`). Les classes déjà utilisées par les gabarits (`.principal`, `.secondaire`, `.danger`, `.champ`, `.erreur`, `.carte`, `.statut`, `.confirmation`...) sont définies une seule fois ici ; les fichiers `.scss` des composants ne gardent que leur mise en page. Polices Space Grotesk et Inter chargées par un `<link>` Google Fonts dans `index.html`.

**Composants d'affichage ajoutés** (aucun appel HTTP) : `app-ksar-art` (illustration SVG de ksar au coucher du soleil, modes hero / bandeau / carte, trois variantes de ciel), `app-badge-difficulte` (Facile / Intermédiaire / Difficile, toujours en texte), `app-page-entete` (bandeau vert avec `<h1>`), `app-plan-ksour` (plan schématique SVG : positions tirées des coordonnées du ksar, sinon répartition régulière), `app-pied-de-page`.

**Écrans restylés** : navbar (menu replié avec bouton `aria-expanded` sur petit écran, badge de rôle), accueil (hero, recherche, bloc de filtres chevauchant le hero, circuits à la une, plan des ksour, « Comment ça marche », bandeau « Espace guide »), liste des ksour, fiche ksar, liste des circuits (filtres, cartes en ligne, plan), fiche circuit (bandeau, étapes numérotées, départs avec places, bloc de réservation), formulaire de réservation, constructeur (cartes à cocher, plan du tracé, récapitulatif), mes réservations, espace guide (planning + formulaire de départ en deux colonnes), connexion et inscription (panneau illustré), guides, espace admin (onglets, tableaux, formulaires), page introuvable.

**Ce qui n'a pas changé** : services, modèles, routes, guards, interceptor, validateurs, store, tous les messages d'erreur. Fichiers TypeScript modifiés seulement pour l'affichage : imports des nouveaux composants ; `nav-bar.ts` (signal `ouvert`) ; `accueil.ts` (page qui appelait aucun service avant : elle lit maintenant `CircuitService.lister` et `KsarService.lister`, existants) ; `circuits-list.ts` (lecture des ksour pour le plan, avec échec silencieux) ; `circuit-card.ts` (`@Input disposition`) ; `places-selector` (`input invalide`, bordure rouge). `angular.json` : `optimization.fonts.inline = false` pour la configuration production, car le build tentait de télécharger les polices Google (erreur 403 dans l'environnement des agents) ; le lien reste dans `index.html`.

**Adaptations aux maquettes** (pas de nouvelle fonctionnalité) : les filtres « Ksar » et « Prix maximum » de l'accueil et de la liste des circuits n'existent pas dans l'API ; seuls difficulté et durée sont proposés. La recherche du hero ouvre `/ksour?q=...`. Le compteur « n départs » des cartes n'est pas affiché (il demanderait une requête par circuit). Le bloc de réservation du détail circuit renvoie vers la page `/departs/:id/reserver` existante. Le bandeau de chaleur affiche le champ `avertissement` renvoyé par l'API (non un texte en dur). Le bouton « Devenir guide » devient « Espace guide » (`/guide/departs`) : un compte guide est créé par un administrateur. Les titres, descriptions, durées, prix, ksour viennent tous de l'API (les `[durée]`/`[prix]` des maquettes ne sont pas repris).

### Vérification réelle
Environnement : PostgreSQL 16 local jetable (port 5433, supprimé à la fin), API lancée avec `node src/server.js`, build de production servi sur le port 4200 par un petit serveur Python avec repli `index.html`, Chromium via Playwright.

| Contrôle | Résultat |
|---|---|
| `cd frontend && npm ci && npx ng test --watch=false` | 4 fichiers, 23 tests réussis, aucune assertion modifiée |
| `cd frontend && npx ng build` | réussi, aucun avertissement ni erreur |
| Scénario de `docs/TESTS-VENDREDI.md` dans Chromium (recherche « Douiret » et réinitialisation, constructeur, réservation, annulation, guide, admin) | réussi : recherche 1 résultat puis 5 ; constructeur 2h33 pour 3 ksour ; capacité 12 refusée (« Il ne reste que 10 places : réduisez le nombre de personnes. », bouton désactivé) puis 2 personnes acceptées ; annulation confirmée, statut « Annulée » ; chevauchement refusé (« Chevauche le départ du 10 décembre à 10h00 (…). Un guide ne peut pas avoir deux départs en même temps. ») ; annulation à moins de 24 h : bouton désactivé et « Annulation impossible à moins de 24h du départ. » ; ksar ajouté par l'admin |
| Accès refusé interface (voyageur sur `/admin`) | retour à l'accueil avec « Accès refusé : cette page est réservée à un autre profil. » |
| Route protégée sans connexion | redirection vers `/connexion?retour=...` |
| API arrêtée, `/ksour` | « Impossible de charger les ksour. Vérifiez que l'API est démarrée puis rechargez la page. » et message de l'interceptor |
| Débordement horizontal à 360 px, 16 routes en visiteur, voyageur, guide et admin | aucun (`scrollWidth` ≤ 360), aucune erreur console |
| Menu mobile (360 px) | s'ouvre et se replie avec le bouton |
| Contraste (calcul WCAG sur les couples de couleurs utilisés : texte, texte secondaire, boutons, badges, erreurs, pied de page, placeholder) | tous ≥ 4,5:1 (minimum mesuré 5,1) |
| Captures `docs/captures/01` à `18` | régénérées (1280 px, facteur 2, mêmes noms) |
| Docker | non vérifié : Docker indisponible |

Non vérifié : les polices Google se chargent dans le navigateur de l'utilisateur ; elles n'ont pas pu être téléchargées dans l'environnement des agents (403), les captures utilisent les polices installées localement (Inter l'était) ; le rendu sur d'autres navigateurs que Chromium.

## Difficultés et décisions
- Les gabarits utilisaient déjà un vocabulaire de classes commun : le plus simple et le plus lisible était de définir ce vocabulaire une fois dans `styles.scss` et de supprimer les doublons des 25 fichiers `.scss`, plutôt que de modifier chaque gabarit.
- Un champ invalide devait avoir une bordure rouge de 2 px : la règle globale des champs avait une spécificité plus forte que `[aria-invalid]` ; corrigé en alignant les sélecteurs (constaté sur la capture du chevauchement).
- L'inlining des polices Google au build faisait échouer `ng build` hors ligne ; désactivé dans `angular.json` (le lien Google Fonts reste dans `index.html`).
- L'Issue #37 « Maquettes » porte l'étiquette `etudiant` : conformément au skill `kanban-issues`, elle est commentée avec un renvoi à l'artefact des maquettes, pas fermée.

## À régénérer après validation (prompt ultérieur)
Rapport (`rapport/rapport.md` et PDF : captures et textes décrivant l'ancien design) et présentation (`presentation/ksour-trails.pptx` et PDF). Non refaits ici, comme demandé. `rapport/rapport.md` mentionne par exemple « le départ du 3 décembre » de la capture 17, qui a changé.

## Revue
Pull Request n° 65. Revue indépendante de l'agent `reviewer` faite après coup (3 décembre 2026) : **Approuvé avec réserves**, aucun défaut bloquant.
- Vérifié par le reviewer : `npm ci`, 23 tests réussis, `ng build` sans avertissement ; aucune modification de `backend/`, des services, modèles, routes, guards, interceptor ni validateurs ; specs inchangées ; messages d'erreur intacts ; accessibilité et responsive conformes à la lecture du code. Il n'a pas rejoué le scénario Chromium, les contrastes ni les débordements à 360 px (ces contrôles restent ceux de l'agent frontend).
- Réserve 1 : polices Google chargées depuis un site externe (hors ligne, polices de repli ; `optimization.fonts.inline` désactivé). Mentionné dans le README.
- Réserve 2 : la page d'accueil et la liste des circuits lisent désormais `CircuitService` et `KsarService` (affichage de la recherche, des filtres et du plan), annoncé dans la PR.
- Réserve 3 : le rapport (md et PDF), la présentation (pptx et PDF) et une légende de capture décrivent l'ancien design : à régénérer avant le rendu.
- Détails mineurs : dernier commit sans scope, `aria-label` du bouton de menu inchangé quand il est ouvert, pas de `prefers-reduced-motion`.
