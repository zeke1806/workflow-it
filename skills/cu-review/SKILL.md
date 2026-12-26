---
name: cu-review
description: Reviewer un ticket - revue de code avec le skill code-review, contrôle de l'architecture et de la qualité du code contre CU Archi et les règles du plugin, puis tests automatiques du projet et tests réels de chaque critère du ticket (RA, RG, TA…) par API, navigateur ou device, design comparé aux maquettes, captures encadrées de rouge, et rapport Markdown dans .scratch/review-scrum-N ; retours Jira sur demande. Utiliser quand l'utilisateur demande la review, la revue et les tests, ou la recette d'un ticket, ou de plusieurs tickets qu'il nomme. Ne pas utiliser pour relire un document, des slides ou un texte.
---

# CU Review

## Triggering

Appliquer quand l'utilisateur demande de reviewer, revoir et tester, ou recetter un ticket. Un seul ticket par défaut ; plusieurs seulement s'ils sont nommés dans le prompt, avec alors un rapport par ticket, chacun testé indépendamment. Pour un seul écran à regarder avant livraison, c'est le contrôle de la [livraison](../cu-workflow/SKILL.md#livraison).

## Déroulé

Dans cet ordre : comprendre la demande, relire le code, tester, rendre le rapport.

### 1. Comprendre la demande

Lire tout ce qui explique ce que veut l'auteur du ticket : le ticket Jira et ses commentaires, ses liens (maquettes Claude Design, canvas, artifacts, tickets liés) et la spec locale de `.scratch/` qui le cite, si elle existe. Lister ses critères avec leurs identifiants tels qu'écrits dans le ticket (RA, RG, TA, RT…) : chacun devient un cas de test. Retrouver la PR (`gh pr list --search`), ou la branche et le commit, par le titre, jamais de mémoire.

### 2. Relire le code

Revue statique, sans lancer l'application, terminée avant les tests. Deux lectures, en subagents parallèles :

- **Revue de code** : skill `code-review` intégré à Claude Code (pas `mattpocock-skills:code-review`), au niveau par défaut, sur la PR ou la branche. Relire chaque finding.
- **Architecture et qualité** : charger `cu-archi`, comparer le diff du ticket à [CU Archi](../cu-archi/SKILL.md), ses références (code, services, front, tests) et les profils du projet, aux règles de CU Workflow qui touchent le code livré, et aux règles de code du projet (`CLAUDE.md`). Chaque écart cite la règle enfreinte (fichier de référence et section), `fichier:ligne` et la correction attendue. Juger la structure avant le détail : contrats, DI, routes, containers et schéma de base, comparés à ce que prévoit la spec.

Seul le code touché par le ticket compte ; un écart dans le code non touché va dans « Hors de ce ticket ». Un finding sur un comportement visible se confirme aux tests : reproduit, écarté s'il ne se reproduit pas, ou gardé « sur lecture du code » si rien ne peut le provoquer.

### 3. Tester

- **Tests automatiques** : d'abord, sur le code tel que livré, relancer la vérification du projet (lint, architecture, format, types, tests, build), selon ce que le projet définit, et rapporter ce qui échoue.
- **Tests réels** : un identifiant à la fois, par le canal que vise le critère. API : `curl` ou `fetch`, statut et corps. Navigateur : vraies interactions (clic, saisie, clavier, retour arrière, erreurs, petit écran si demandé) dans une session neuve. Device : simulateur iOS si le ticket le vise. Un refus d'accès se vérifie aussi côté API (403, 404). Un KO est reproduit deux fois avant d'être rapporté.
- **Design** : il fait partie des tests réels. Comparer chaque écran testé à sa maquette et au design system ; sans maquette, à l'existant. Mesurer les écarts (`getComputedStyle`, `getBoundingClientRect`) plutôt que les estimer.
- **Captures** : pour chaque KO et chaque écart visuel, et pour un OK quand l'image en est la preuve. Encadrer la zone en cause en rouge par un `outline` CSS injecté (`3px solid #e00`) avant la capture ; capturer la maquette au même cadrage. Fichiers dans `captures/` du dossier de review.

#### Test bloqué

Un blocage (donnée manquante, le plus souvent) n'arrête pas le test : chercher une alternative, dans cet ordre.

1. Comptes et valeurs du `.env` local, puis autres données du projet (seeds, fixtures).
2. Données mockées, par un script rejouable hors dépôt (scratchpad).
3. Modification temporaire du code, en local seulement, pour contourner une règle qui **ne fait pas partie de la demande du ticket** (étape préalable, délai, service externe, rôle…). Ne jamais toucher à ce que le ticket demande : le test ne prouverait plus rien.
4. Demander à l'utilisateur ce que rien ne peut remplacer.

Un mock ou un contournement ne doit pas fausser le critère testé ; il se note toujours dans le cas concerné. « Non testé » seulement quand aucune alternative ne marche, avec ce qui a été essayé, sans verdict inventé.

Faire les modifications temporaires dans un worktree à part, sur le commit testé. Si ce n'est pas possible, noter chaque fichier modifié et n'annuler que ces changements, sans toucher au travail non commité de l'utilisateur. Rien n'en est commité ni poussé.

### 4. Remettre en état

Avant le rapport : annuler les modifications temporaires et vérifier avec `git status` et `git diff` que le code est revenu à son état de départ, remettre la base touchée, arrêter la stack, fermer les onglets ouverts.

### 5. Rendre le rapport

Écrire le [rapport](references/rapport.md) et en donner le lien. L'utilisateur le relit, puis décide s'il part dans Jira. Seulement sur sa demande : [retour Jira](references/retour-jira.md).

## Pièges

- Prendre un navigateur qui enregistre les captures sur disque : elles vont dans le rapport.
- Un premier clic après navigation peut se perdre dans l'outil : réessayer (clic DOM ou second clic) avant de conclure à un KO.
- Une maquette d'une autre organisation se lit dans le navigateur, pas par les outils d'artifacts.
- Ne jamais faire sortir d'un outil une URL signée, un cookie ou un jeton.

## Limites

- Rien n'est corrigé ici : chaque correction passe par CU Workflow.
- Aucune capture, rapport, script de données ni modification temporaire commité. Ces tests restent hors de la suite de tests du projet : les règles de [tests](../cu-archi/references/tests.md) ne changent pas.
- Sans canal de test ou sans maquette accessible : ne pas prétendre avoir testé ou comparé, et le dire dans le rapport.

## References

- [Rapport](references/rapport.md) : dossier, structure, cas de test, preuves.
- [Retour Jira](references/retour-jira.md) : ticket de correction ou retours sur le ticket revu, dépôt des captures.
