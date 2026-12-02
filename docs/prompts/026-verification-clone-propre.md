# Prompt 026 — Vérification depuis un clone propre

**Agent** : docker — skills : docker-compose-deploy, prompt-journal, git-pr-workflow, kanban-issues
**Branche** : fix/docker-clean-clone
**Issue** : #31
**Date** : 2026-12-02

## Prompt
Clone le dépôt dans un dossier neuf, copie `.env.example` vers `.env`, lance `docker compose up --build`, corrige tout ce qui échoue (ordre de démarrage, migrations, seed, CORS, URL de l'API). Ajoute des données de démonstration (ksour, circuits, un guide, un admin). Terminé quand : l'application fonctionne de bout en bout sans manipulation manuelle.

## Résultat
Modifié :
- `backend/src/db/seed.js` : seed de démonstration idempotent (5 ksour, 3 circuits avec leurs étapes, comptes admin, guide et voyageur, profil guide, 3 départs à J+7, J+14 et J+21). Exporté comme fonction, et toujours utilisable avec `npm run seed`.
- `backend/src/server.js` : au démarrage, migrations puis seed, puis écoute. `SEED_DEMO=false` désactive le seed.
- `.env.example` et `docker-compose.yml` : variables des trois comptes de démo (valeurs factices) transmises à l'API.
- Le CORS (`cors()` ouvert) et l'URL de l'API (`http://localhost:5000` fixée au build du frontend) n'ont pas eu besoin de changement.

Comptes de démonstration (valeurs de `.env.example`) : `admin@ksour.tn` / `admin-demo-2024`, `guide@ksour.tn` / `guide-demo-2024`, `voyageur@ksour.tn` / `voyageur-demo-2024`.

### Vérification réelle
**Non vérifié avec Docker : le registre d'images est bloqué dans cet environnement.**
- Clone neuf de la branche dans un dossier temporaire, `cp .env.example .env`, `docker compose config -q` : valide.
- `docker compose up --build` : échec immédiat au téléchargement de `postgres:16-alpine` (`registry-1.docker.io ... Forbidden (agent proxy: no rule or network setting allows this host)`). Aucune image n'a pu être construite, donc ni `docker compose down -v` ni redémarrage à froid n'ont été testés, ni le frontend Nginx sur :4200 et son repli `index.html`.
- Vérification de remplacement, hors Docker : dans le clone neuf, `npm ci --omit=dev` puis `node src/server.js` avec le `.env` copié, contre une base PostgreSQL 16 jetable (supprimée ensuite). Résultats : `/health` 200, `/api-docs/` 200, `/ksour` 5 ksour, `/circuits` 3 circuits avec étapes, `/departs` 3 départs, connexion admin, guide et voyageur : un jeton reçu pour chacun, en-tête `Access-Control-Allow-Origin: *`. Deuxième démarrage de l'API sur la même base : effectifs identiques (5 ksour, 3 circuits, 10 étapes, 3 utilisateurs, 1 guide, 3 départs), donc seed idempotent.

## Difficultés et décisions
- Le réseau bloque Docker Hub : pas de contournement, la vérification Docker reste à faire sur une machine avec accès au registre (commande : `cp .env.example .env && docker compose up --build`).
- Le seed tourne dans l'API plutôt que dans un service dédié : un seul démarrage, aucune manipulation manuelle, et les migrations sont déjà là.
- Les départs de démo ne sont créés que si la table `departs` est vide, pour ne pas en ajouter à chaque redémarrage ; les comptes voient leur mot de passe remis à la valeur du `.env`.
- Les circuits sont reconnus par leur titre (pas de contrainte d'unicité en base).

- Verdict du reviewer (lecture seule) : prêt à fusionner, aucun problème bloquant dans le code. Réserve importante : `docker compose up --build` n'a jamais tourné (registre Docker Hub bloqué), le critère « de bout en bout » n'est donc pas démontré. Mineur : le seed remet mot de passe et rôle des comptes de démo à chaque démarrage (`SEED_DEMO=false` pour désactiver) ; à mentionner dans le README (prompt 027).

## Ce que j'ai compris / modifié
À compléter par l'étudiant.
