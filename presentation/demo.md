# Scénario de démonstration — Ksour Trails

Durée totale : 4 minutes 30 (6 étapes). Le scénario suit les règles métier du cahier des charges (`docs/cahier-des-charges.md`) et les données du seed.

> **État de vérification.** Ce scénario a été écrit à partir du dépôt et des captures existantes (`docs/captures/`). Il n'a **pas été rejoué de bout en bout avec Docker** : Docker Hub était inaccessible pendant le développement (voir `docs/prompts/BLOCAGES.md`). Les étapes ont été rejouées sans Docker au prompt 030 (curl et Chromium sur le build statique). À répéter une fois avec `docker compose up --build` avant la soutenance : non vérifié, Docker indisponible.

## Avant la démonstration

1. `cp .env.example .env` puis `docker compose up --build` ; attendre que l'API réponde : http://localhost:5000/health renvoie `{"status":"ok"}`.
2. Ouvrir l'application http://localhost:4200 et Swagger http://localhost:5000/api-docs dans deux onglets.
3. Le seed crée 5 ksour, 3 circuits et 3 départs de 10 places (à J+7, J+14, J+21). Pour repartir de zéro : `docker compose down -v` puis relancer.
4. Garder ouverts les captures de secours (plan B, ci-dessous).

## Comptes de démonstration

Valeurs **factices** de `.env.example` (le seed les recrée à chaque démarrage de l'API).

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Voyageur | `voyageur@ksour.tn` | `voyageur-demo-2024` |
| Guide | `guide@ksour.tn` | `guide-demo-2024` |
| Admin | `admin@ksour.tn` | `admin-demo-2024` |

## Déroulé minuté

| Heure | Étape | Ce qu'on fait | Résultat attendu | Capture de secours |
|---|---|---|---|---|
| 0:00 (1 min) | **1. Visiteur** (non connecté) | Page `/ksour` : montrer la liste, taper une recherche (par exemple « Douiret »), réinitialiser, ouvrir la fiche de **Chenini** | 5 ksour listés ; la recherche filtre ; la fiche affiche description, période et ville | `02-liste-ksour.png`, `03-detail-ksar.png` |
| 1:00 (1 min) | **2. Constructeur** | Page `/constructeur` : cocher 3 ksour (Chenini, Douiret, Ghomrassen), réordonner avec « Monter » / « Descendre » | Ksour, durée, distance et prix se recalculent à chaque clic (capture : 2h33, 11,8 km, 35,90 TND). Ce sont des estimations calculées dans le navigateur | `06-constructeur-circuit.png` |
| 2:00 (1 min) | **3. Réservation** | Se connecter en **voyageur** (`/connexion`). Ouvrir un circuit, puis « Réserver » sur un départ. Saisir un nombre de personnes **supérieur aux places restantes** (par exemple 12 pour 10 places), puis corriger à 2 et valider | Message « Il ne reste que N place(s) : réduisez le nombre de personnes. » et bouton bloqué ; avec une valeur valide, la réservation est créée | `10-reservation-depart.png`, `16-reservation-capacite.png` |
| 3:00 (30 s) | **4. Annulation** | `/mes-reservations` : « Annuler la réservation », confirmer | La réservation passe à « annulée » et les places sont libérées (annulation possible jusqu'à 24 h avant le départ ; à moins de 24 h elle est refusée) | `11-mes-reservations.png`, `18-annulation-24h.png` |
| 3:30 (30 s) | **5. Guide** | Se déconnecter, se connecter en **guide**, `/guide/departs` : créer un départ à la **même date et heure** qu'un de ses départs existants | Le validateur refuse : « Chevauche le départ du … » | `12-espace-guide.png`, `17-depart-chevauchement.png` |
| 4:00 (30 s) | **6. Admin + Swagger** | Se connecter en **admin**, `/admin/ksour` : ajouter un ksar via le formulaire. Dans Swagger : `POST /auth/login` avec le compte admin, copier le jeton, « Authorize », puis `POST /ksour` avec un autre ksar | Le ksar apparaît dans la liste ; Swagger répond 201. Sans jeton, `POST /ksour` répond 401 | `13-admin-ksour.png`, `swagger.png` |

Remarque : après l'étape 3, le départ réservé a moins de 10 places libres ; c'est normal et cela illustre la règle de capacité.

## Plan B

Si Docker, le réseau ou l'API échoue le jour J :

1. Ne pas déboguer en direct. Dire en une phrase que le démarrage a échoué, puis passer aux captures.
2. Dérouler les captures dans l'ordre du tableau (colonne « Capture de secours », dossier `docs/captures/`), plus `docs/swagger.png` pour l'étape 6.
3. Diapositives de secours : `presentation/ksour-trails.pdf` (même contenu que le `.pptx`).
4. Autre option sans Docker (décrite dans `rapport/rapport.md`, chapitre 4) : API Node.js et `ng serve` avec une base PostgreSQL locale.
5. Une courte vidéo d'écran du scénario est recommandée comme plan B complémentaire : **non enregistrée à ce jour**, à faire par l'étudiant après la répétition.

## Phrases clés à dire (soutenance)

- Les guards cachent les pages, mais la vraie protection est dans l'API (JWT et rôles vérifiés à chaque requête).
- La capacité est vérifiée deux fois : par le validateur personnalisé du formulaire et par l'API (409 si la demande arrive quand même).
- Le chevauchement de départs est une fonction pure testée, utilisée par le validateur et par l'API.
