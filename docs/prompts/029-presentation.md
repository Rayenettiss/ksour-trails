# Prompt 029 — Présentation du site

**Agent** : docs — skills : presentation-site, pptx, pdf, prompt-journal, git-pr-workflow, kanban-issues
**Branche** : feature/presentation
**Issue** : #34
**Date** : 2026-12-03

## Prompt
Applique le skill `presentation-site`. Crée la présentation de soutenance qui présente le site : 12 diapositives maximum (problème, solution, utilisateurs, aperçu avec captures réelles, démonstration, architecture simple, principes Angular, API et Swagger, Docker, gestion de projet et agents, limites) avec notes d'orateur, dans `presentation/ksour-trails.pptx` et un PDF de secours. Ajoute `presentation/demo.md` : scénario de démonstration minuté (visiteur, constructeur, réservation, annulation, guide, admin) et plan B. Terminé quand : le fichier s'ouvre, les captures viennent de l'application lancée avec Docker et le scénario a été rejoué une fois.

## Résultat
- `presentation/ksour-trails.pptx` : 12 diapositives (titre, problème, solution, quatre rôles, aperçu, démonstration, architecture, principes Angular, API et Swagger, Docker, gestion de projet et agents, limites), palette sable, ocre et brun (brun de l'en-tête de l'application), notes d'orateur sur les 12. Généré avec pptxgenjs ; fichier validé par `validate.py` du skill pptx.
- `presentation/ksour-trails.pdf` : PDF de secours, converti par LibreOffice (`soffice`).
- `presentation/demo.md` : scénario minuté de 4 min 30 (visiteur, constructeur, réservation avec capacité refusée puis valide, annulation, guide avec chevauchement, admin et Swagger), comptes de démonstration, plan B.
- Images : uniquement des fichiers existants du dépôt : `docs/captures/02`, `06`, `16`, `docs/schemas/architecture.png` et un recadrage du haut de `docs/swagger.png` (fichier temporaire hors dépôt). Aucune maquette inventée.
- Chiffres : uniquement ceux du dépôt (29 endpoints, 6 ressources, 7 entités, 43 tests backend, 23 tests frontend, 3 services Docker).
- Captures manquantes : aucune. Le constructeur (`06`) existe. Réserve : la capture d'accueil (`01`) est quasi vide, elle n'a donc pas été utilisée ; l'aperçu utilise la liste des ksour à la place. Une courte vidéo de plan B n'existe pas (à enregistrer par l'étudiant).

### Vérification réelle
- Le `.pptx` passe `validate.py` (« All validations PASSED »).
- Conversion en PDF puis en images (`pdftoppm`), inspection visuelle des 12 diapositives. Un défaut corrigé : tableau des principes Angular cassé (marges de cellules mal exprimées), puis revérifié sur la diapositive 8. L'image Swagger a été recadrée plus serrée pour rester lisible. Les autres diapositives sont sans débordement visible.
- Les affirmations de `demo.md` sur la capacité (409) et le chevauchement ont été relues dans `backend/src/routes/`.

### Non vérifié
- **Le scénario n'a pas été rejoué avec Docker** (ni par curl ni dans un navigateur par cet agent). Le critère « scénario rejoué une fois » du prompt n'est donc pas atteint : à faire par l'étudiant (prompt 030).
- **Démarrage à froid Docker non vérifié** : Docker Hub était inaccessible (voir `docs/prompts/BLOCAGES.md`). La diapositive 10 le dit ; à confirmer par Mohamed.
- Les captures viennent d'un lancement sans Docker (voir rapport chapitre 2), pas de Nginx.
- Le rendu a été contrôlé avec LibreOffice, pas avec PowerPoint (polices Georgia et Calibri éventuellement substituées).
- La date de soutenance n'est pas connue : la diapositive 1 indique « Décembre 2026 ».

## Difficultés et décisions
- Le skill demande « démarrage à froid vérifié » sur la diapositive Docker ; ce n'est pas vrai, la diapositive affiche donc un encadré « Non vérifié ».
- La diapositive 5 utilise 3 captures (liste des ksour, constructeur, capacité refusée) plutôt que accueil, constructeur, réservation, car l'accueil est vide.
- Le `.pptx` contenait des entrées de dossiers dans le zip (avertissement de `validate.py`) : supprimées avec `zip -d`.

- Verdict du reviewer (lecture seule) : prêt à fusionner, aucun problème bloquant. Mineurs : « 12 personnes pour 8 places » (diapositive 5, capture 16) contre 10 places dans `demo.md` car une réservation précédente réduit les places ; critère « scénario rejoué » et « captures avec Docker » non atteint (Docker Hub inaccessible), à faire par Mohamed.

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
