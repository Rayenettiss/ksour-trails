---
name: presentation-site
description: Construire la présentation de soutenance qui présente le site Ksour Trails (problème, solution, démonstration guidée, architecture simple, principes Angular, Docker, gestion de projet avec agents). À utiliser pour le prompt 029.
---

# Présentation du site

La présentation sert à **montrer le site** : l'essentiel est une démonstration claire, soutenue par peu de diapositives. Durée cible : 10 à 12 minutes dont 4 minutes de démonstration en direct.

## Diapositives (12 maximum)
1. **Titre** : Ksour Trails, nom, module, date.
2. **Le problème** : découvrir et réserver des visites patrimoniales dans les ksour du Sud est dispersé et peu organisé.
3. **La solution** : une plateforme pour explorer les ksour, composer un circuit et réserver avec un guide local.
4. **Les utilisateurs** : visiteur, voyageur, guide, admin, avec ce que chacun fait.
5. **Aperçu du site** : 2 ou 3 captures réelles (accueil, constructeur de circuit, réservation).
6. **Démonstration** : diapositive qui annonce le scénario (voir ci-dessous).
7. **Architecture** : schéma simple à 3 conteneurs (Angular et Nginx, API Express, PostgreSQL), sans détail superflu.
8. **Principes Angular couverts** : tableau principe et exemple dans le code (composants, pipes, services, routage, formulaires et validateur, HttpClient, Signals, tests, guards, interceptor).
9. **API et Swagger** : capture de `/api-docs`, nombre d'entités et d'endpoints.
10. **Docker** : `docker compose up --build`, trois services, démarrage à froid vérifié.
11. **Gestion de projet et agents** : Kanban, Issues, Pull Requests, journal des prompts, agents et skills (`docs/agents-et-skills.md`).
12. **Limites, évolutions, questions.**

## Scénario de démonstration (`presentation/demo.md`)
Minuté et reproductible, avec les comptes de démonstration :
1. Visiteur : liste des ksour, recherche, fiche de Chenini (1 min).
2. Constructeur : cocher 3 ksour, voir durée, distance et prix se mettre à jour (1 min).
3. Connexion en voyageur, réservation d'un départ avec dépassement de capacité refusé puis réservation valide (1 min).
4. Mes réservations : annulation (30 s).
5. Guide : création d'un départ qui chevauche un autre, refusé par le validateur (30 s).
6. Admin : ajout d'un ksar dans l'interface et dans Swagger (30 s).
Plan B : captures d'écran et courte vidéo si le réseau ou Docker échoue le jour J.

## Règles de conception
Une idée par diapositive, peu de texte, captures réelles de l'application (pas de maquettes inventées), palette inspirée des ksour (sable, ocre, brun, un accent), police lisible, contraste fort, notes d'orateur pour chaque diapositive. Pas de photo prise sur le web sans source citée ; utiliser les photos de l'étudiant.

## Fabrication
Fichier `presentation/ksour-trails.pptx` (skill `pptx`) ou diaporama HTML selon l'outil disponible, plus export PDF de secours. Capturer l'application depuis un démarrage Docker réel. Ouvrir le fichier final et vérifier chaque diapositive (texte qui déborde, image floue, numérotation).

## Définition de terminé
12 diapositives maximum avec notes, `demo.md` minuté, captures réelles, fichier ouvert et relu, version PDF de secours.
