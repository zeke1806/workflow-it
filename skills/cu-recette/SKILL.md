---
name: cu-recette
description: Revoir et recetter un lot de tickets intégrés (mergés sur la branche d'intégration) avant la mise en recette - revue de code par PR avec le skill code-review, relecture des tickets et des specs, tests dans un vrai navigateur sur la stack locale avec interactions et captures ciblées, comparaison au design system et aux maquettes, puis retours dans un ticket Jira. Utiliser quand l'utilisateur demande la revue et la recette, ou les tests navigateur, d'un lot, d'un sprint ou d'une colonne de tickets.
---

# CU Recette

## Triggering

Appliquer quand l'utilisateur demande de revoir et tester des tickets déjà intégrés (`develop`, colonne « Dev Terminé », sprint). Pour un seul écran à regarder avant livraison, c'est le [contrôle visuel](../cu-workflow/references/controle-visuel.md) de CU Workflow, pas ce skill.

## Quand

Après l'intégration des tickets sur la branche d'intégration, avant la mise en recette ([déploiement](../cu-workflow/references/deploiement.md)). Le contrôle visuel regarde des stories avant livraison ; la recette teste l'application entière, ticket par ticket, après merge.

## Déroulé

1. **Lot** : lister les tickets et retrouver pour chacun son commit sur la branche d'intégration (`git log --grep`) et sa PR (`gh pr list --state merged`). Associer PR et ticket par le titre de la PR, jamais de mémoire. Un ticket sans commit à son nom peut être livré dans la spec d'un autre : le dire.
2. **Revue** : une revue par PR avec le skill `code-review`, au niveau par défaut, en subagents parallèles pendant les tests. Relire chaque finding avant de le reporter. Un finding sur un comportement visible se vérifie au navigateur : reproduit, écarté s'il ne se reproduit pas, ou gardé « sur lecture du code » si le navigateur ne peut pas le provoquer.
3. **Critères** : relire le ticket Jira et la spec `.scratch/scrum-N/spec.md`. Chaque critère d'acceptation devient un scénario de test.
4. **Stack et données** : lancer la stack locale du projet sur la branche d'intégration. Données mockées par un script SQL rejouable, hors dépôt (scratchpad), qui couvre les cas limites de la spec : vide, sans nom, archivé, non vérifié, autre utilisateur, dates passées, futures et annulées, date du jour. Comptes de test du `.env` ou des seeds seulement.
5. **Tests** : un ticket à la fois, dans une session neuve (déconnexion ou onglet neuf). Vraies interactions : clic, saisie, clavier, navigation, retour arrière, erreurs, petit écran si la spec le prévoit. Les refus d'accès se vérifient aussi côté API (`fetch` depuis la page : 403, 404). Un cas impossible à produire par l'interface se provoque en base, puis la base est remise. Verdict OK ou KO par critère ; un KO est reproduit deux fois avant d'être rapporté.
6. **Design** : comparer chaque écran testé à sa maquette (ligne `Design:` de la spec, canvas ou artifact du projet) et au design system ; sans maquette, à l'existant. Mesurer les écarts (`getComputedStyle`, `getBoundingClientRect`) plutôt que les estimer.
7. **Captures** : seulement pour un KO ou un écart visuel. Encadrer la zone fautive en rouge par un `outline` CSS injecté (`3px solid #e00`) avant la capture. Capturer la maquette au même cadrage et à la même échelle. Fichiers dans le scratchpad : `<ticket>-<écran>-app.png`, `<ticket>-<écran>-maquette.png`.
8. **Retour** : un ticket Jira qui ne contient que les retours à corriger, selon [retour Jira](references/retour-jira.md) ; le compte rendu complet, OK compris, va à l'utilisateur.
9. **Fin** : arrêter la stack, remettre la base touchée, fermer les onglets ouverts.

## Pièges

- Prendre un navigateur qui enregistre les captures sur disque : il faut les déposer dans Jira.
- Un premier clic après navigation peut se perdre dans l'outil : réessayer (clic DOM ou second clic) avant de conclure à un KO.
- Une maquette d'une autre organisation se lit dans le navigateur, pas par les outils d'artifacts.

## Limites

- Rien n'est corrigé ici : chaque correction passe par CU Workflow (spec de correction).
- Aucune capture ni script de données commité. Ces tests restent hors de la suite Vitest : les règles de [tests](../cu-archi/references/tests.md) ne changent pas.
- Sans navigateur, ou maquette inaccessible : ne pas prétendre avoir testé ou comparé, et le dire dans le ticket.
- Le ticket Jira se crée sur demande de l'utilisateur seulement.

## References

- [Retour Jira](references/retour-jira.md) : structure du ticket, dépôt des captures, images dans la description.
