# Liste de contrôle du vendredi — Ksour Trails

Pour Mohamed. Cocher chaque ligne après l'avoir faite. Les messages indiqués ont été relevés dans le code et vérifiés par curl ou dans le navigateur sur un lancement sans Docker (prompt 031). **Docker n'a jamais été exécuté par les agents : non vérifié : Docker indisponible** (Docker Hub est inaccessible depuis leur environnement).

## (a) Installation

- [ ] `git clone https://github.com/Rayenettiss/ksour-trails.git`
- [ ] `cd ksour-trails`
- [ ] `cp .env.example .env`
- [ ] `docker compose up --build` (non vérifié : Docker indisponible)
- [ ] http://localhost:5000/health répond `{"status":"ok"}`
- [ ] http://localhost:4200 affiche l'application
- [ ] http://localhost:5000/api-docs affiche Swagger UI (29 endpoints)

Comptes de démonstration (valeurs de `.env.example`) :

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Voyageur | `voyageur@ksour.tn` | `voyageur-demo-2024` |
| Guide | `guide@ksour.tn` | `guide-demo-2024` |
| Admin | `admin@ksour.tn` | `admin-demo-2024` |

Le seed crée 5 ksour, 3 circuits et 3 départs de 10 places (à J+7, J+14, J+21).

## (b) Parcours de démonstration (4 min 30, voir `presentation/demo.md`)

- [ ] **1. Visiteur (1 min)** : `/ksour`, taper « Douiret » dans la recherche, réinitialiser, ouvrir la fiche de Chenini.
- [ ] **2. Constructeur (1 min)** : `/constructeur`, cocher Chenini, Douiret et Ghomrassen ; durée, distance et prix se mettent à jour (35,90 TND, 2h33, 11,8 km sur la capture).
- [ ] **3. Réservation (1 min)** : se connecter en voyageur, ouvrir un circuit, « Réserver » sur un départ, saisir 12 personnes (refusé), corriger à 2, valider.
- [ ] **4. Annulation (30 s)** : `/mes-reservations`, « Annuler la réservation », confirmer ; statut « annulée ».
- [ ] **5. Guide (30 s)** : se connecter en guide, `/guide/departs`, créer un départ à la même date et heure qu'un départ existant (refusé).
- [ ] **6. Admin et Swagger (30 s)** : connecté en admin, `/admin/ksour`, ajouter un ksar ; dans Swagger, `POST /auth/login` (corps : `email` et `mot_de_passe`), « Authorize » avec le jeton, `POST /ksour` : 201.
- [ ] La page Guides (`/guides`) affiche le guide de démonstration.

## (c) Cas d'erreur à essayer

| Cas | Comment | Message attendu |
|---|---|---|
| Capacité dépassée (interface) | Voyageur, réserver 12 personnes sur un départ de 10 places | « Il ne reste que 10 places : réduisez le nombre de personnes. », bouton bloqué |
| Capacité dépassée (API) | `POST /reservations` avec `nb_personnes` 12 | 409 `Il ne reste que 10 places` (ou `Ce départ est complet` s'il n'en reste plus) |
| Chevauchement (interface) | Guide, créer un départ à la même date et heure qu'un autre | « Chevauche le départ du … (circuit). », bouton bloqué |
| Chevauchement (API) | `POST /departs` sur le même créneau | 409 `Ce guide a déjà un départ qui se chevauche (départ n° N)` |
| Annulation à moins de 24 h | Le guide crée un départ dans environ 3 h, le voyageur le réserve, puis ouvre « Mes réservations » | Bouton « Annuler la réservation » désactivé et « Annulation impossible à moins de 24h du départ. » ; l'API répond 409 avec le même texte |
| Route admin refusée (interface) | Connecté en voyageur, ouvrir http://localhost:4200/admin | Retour à l'accueil avec « Accès refusé : cette page est réservée à un autre profil. » |
| Route admin refusée (API) | Jeton voyageur, `POST /ksour` | 403 `Accès refusé pour ce rôle` |
| Sans connexion | `POST /ksour` sans jeton | 401 `Authentification requise` |
| API arrêtée | Arrêter l'API, recharger `/ksour` | « Impossible de charger les ksour. Vérifiez que l'API est démarrée puis rechargez la page. » |

Cases à cocher :

- [ ] Capacité dépassée
- [ ] Chevauchement de départs
- [ ] Annulation à moins de 24 h
- [ ] Accès refusé à une route admin

## (d) Tests

- [ ] `cd backend && npm ci && npm test` : 43 tests réussis.
- [ ] `cd frontend && npm ci && npx ng test --watch=false` : 4 fichiers, 23 tests réussis.
- [ ] Même commande abrégée, depuis `frontend/` : `ng test --watch=false` (si `ng` est installé globalement ; sinon `npx ng test --watch=false`).
- [ ] `cd frontend && npx ng build` : build réussi.

## (e) À faire par Mohamed

- [ ] **Maquettes** des écrans (Issue « Maquettes », non fournie par les agents).
- [ ] **« Ce que j'ai compris / modifié »** dans chaque journal `docs/prompts/NNN-*.md` (laissé à compléter partout, y compris `031-finitions.md`).
- [ ] **Photos des ksour** : l'application n'embarque aucune photo ; ajouter les siennes (champ `photo_url`) et citer la source.
- [ ] **Tableau Kanban** : vérifier le tableau GitHub Projects « Suivi du projet - Ksour Trails » (les agents ne l'éditent pas).
- [ ] **Captures** : les 18 captures citées par le README existent dans `docs/captures/`. Il manque : une capture d'accueil exploitable (`01-accueil.png` montre une page presque vide, non utilisée dans la présentation) et la courte vidéo de plan B du scénario (jamais enregistrée).
- [ ] **Confirmer le démarrage Docker** : non vérifié : Docker indisponible. Sur une machine avec accès à Docker Hub : `cp .env.example .env`, `docker compose up --build`, ouvrir http://localhost:4200 et http://localhost:5000/api-docs, rejouer la section (b).
- [ ] `docker compose down -v` puis relance à froid (`docker compose up --build`) ; vérifier que le seed recrée les données (non vérifié : Docker indisponible).
- [ ] Fusionner la Pull Request du prompt 031 (numéro à renseigner dans le README), seule PR restante.
