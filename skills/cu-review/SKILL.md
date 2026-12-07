---
name: cu-review
description: Reviewer un ticket - revue de code avec le skill code-review, contrôle de l'architecture et de la qualité du code contre CU Archi et les règles du plugin, puis tests réels de chaque critère du ticket (RA, RG, TA…) par API, navigateur ou device, avec des données du projet ou mockées, comparaison aux maquettes et au design system, captures encadrées de rouge, et rapport Markdown dans .scratch/review-scrum-N ; retours Jira sur demande. Utiliser quand l'utilisateur demande la review, la revue et les tests, ou la recette d'un ticket, ou de plusieurs tickets qu'il nomme.
---

# CU Review

## Triggering

Appliquer quand l'utilisateur demande de reviewer, revoir et tester, ou recetter un ticket. Un seul ticket par défaut ; plusieurs seulement s'ils sont nommés dans le prompt, avec alors un rapport par ticket, chacun testé indépendamment. Pour un seul écran à regarder avant livraison, c'est le [contrôle visuel](../cu-workflow/references/controle-visuel.md) de CU Workflow.

## Déroulé

1. **Ticket** : lire le ticket Jira, ses liens (maquettes Claude Design, canvas, artifacts, tickets liés) et la spec locale `.scratch/scrum-*/` qui le cite. Lister ses critères avec leurs identifiants tels qu'écrits dans le ticket (RA, RG, TA, RT…) : chacun devient un cas de test. Retrouver la PR (`gh pr list --search`), ou la branche et le commit, par le titre, jamais de mémoire.
2. **Revue de code** : skill `code-review` d'Anthropic, au niveau par défaut, sur la PR ou la branche, en subagent pendant la préparation des tests. Relire chaque finding. Un finding sur un comportement visible se confirme au test réel : reproduit, écarté s'il ne se reproduit pas, ou gardé « sur lecture du code » si aucun canal ne peut le provoquer.
3. **Architecture et qualité** : en subagent parallèle qui charge `cu-archi`, comparer le diff du ticket à [CU Archi](../cu-archi/SKILL.md) et à ses références (code, services, front, Storybook, tests), aux règles de CU Workflow qui touchent le code livré, et aux règles de code du projet (`CLAUDE.md`). Chaque écart cite la règle enfreinte (fichier de référence et section), `fichier:ligne` et la correction attendue. Lancer aussi la vérification du projet (lint, architecture, format, types, tests, build) et rapporter ce qui échoue. Seul le code touché par le ticket compte ; un écart dans le code non touché va dans « Hors de ce ticket ». La [carte](../cu-carte/SKILL.md) de la branche, comparée à celle de la spec, juge la structure avant le détail.
4. **Données**, dans cet ordre : comptes et valeurs du `.env` local ; autres données du projet (seeds, fixtures) ; les demander à l'utilisateur s'il en manque ; en dernier recours, données mockées par un script rejouable hors dépôt (scratchpad), la base remise après. Juger si un mock suffit (affichage, cas limite impossible à produire autrement) ou s'il fausserait le test ; le noter dans le cas concerné.
5. **Tests réels** : un identifiant à la fois, par le canal que vise le critère. API : `curl` ou `fetch`, statut et corps. Navigateur : vraies interactions (clic, saisie, clavier, retour arrière, erreurs, petit écran si demandé) dans une session neuve. Device : simulateur iOS si le ticket le vise. Un refus d'accès se vérifie aussi côté API (403, 404). Un cas non testable est marqué comme tel, sans verdict inventé. Un KO est reproduit deux fois avant d'être rapporté.
6. **Design** : comparer chaque écran testé à sa maquette et au design system ; sans maquette, à l'existant. Mesurer les écarts (`getComputedStyle`, `getBoundingClientRect`) plutôt que les estimer.
7. **Captures** : pour chaque KO et chaque écart visuel, et pour un OK quand l'image en est la preuve. Encadrer la zone en cause en rouge par un `outline` CSS injecté (`3px solid #e00`) avant la capture ; capturer la maquette au même cadrage. Fichiers dans `captures/` du dossier de review.
8. **Rapport** : selon [rapport](references/rapport.md).
9. **Jira** : sur demande de l'utilisateur seulement, selon [retour Jira](references/retour-jira.md).
10. **Fin** : arrêter la stack, remettre la base touchée, fermer les onglets ouverts.

## Pièges

- Prendre un navigateur qui enregistre les captures sur disque : elles vont dans le rapport.
- Un premier clic après navigation peut se perdre dans l'outil : réessayer (clic DOM ou second clic) avant de conclure à un KO.
- Une maquette d'une autre organisation se lit dans le navigateur, pas par les outils d'artifacts.
- Ne jamais faire sortir d'un outil une URL signée, un cookie ou un jeton.

## Limites

- Rien n'est corrigé ici : chaque correction passe par CU Workflow (spec de correction).
- Aucune capture, rapport ni script de données commité. Ces tests restent hors de la suite Vitest : les règles de [tests](../cu-archi/references/tests.md) ne changent pas.
- Sans canal de test ou sans maquette accessible : ne pas prétendre avoir testé ou comparé, et le dire dans le rapport.

## References

- [Rapport](references/rapport.md) : dossier, structure, cas de test, preuves.
- [Retour Jira](references/retour-jira.md) : ticket de correction ou retours sur le ticket revu, dépôt des captures.
