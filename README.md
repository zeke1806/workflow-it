# Workflow it

Plugin Claude Code qui encadre le développement IT assisté par l'IA : un workflow par spec `scrum-N` (skill `cu-workflow`), une architecture de code (skill `cu-archi`), une vue du système en surface pour en discuter (skill `cu-carte`), la review d'un ticket avec revue de code, tests réels et rapport (skill `cu-review`) et des vérifications automatiques (hooks).

Les skills sont la source de vérité des règles que l'IA suit. Pour les lire :

| Règle | Fichier |
| --- | --- |
| Vue d'ensemble de l'architecture, technologies de base | [cu-archi/SKILL.md](skills/cu-archi/SKILL.md) |
| Code (Clean Code, règles propres, nommage, erreurs, sécurité) | [code.md](skills/cu-archi/references/code.md) |
| Vérification automatique (lint, Prettier, hooks, prérequis) | [code.md#contrôle-automatique](skills/cu-archi/references/code.md#contrôle-automatique) |
| Architecture : zones, modules, services, DI, adapters, core, API | [services.md](skills/cu-archi/references/services.md) |
| Front : services front, components, pages | [front.md](skills/cu-archi/references/front.md) |
| Storybook | [storybook.md](skills/cu-archi/references/storybook.md) |
| Tests | [tests.md](skills/cu-archi/references/tests.md) |
| Workflow, méthodologie | [cu-workflow/SKILL.md](skills/cu-workflow/SKILL.md) |
| Carte du système : discussion, grill, revue | [cu-carte/SKILL.md](skills/cu-carte/SKILL.md) |
| Grill modules | [grill-modules.md](skills/cu-workflow/references/grill-modules.md) |
| Nommage `scrum-N`, fichiers de suivi, commits, archivage | [suivi-local.md](skills/cu-workflow/references/suivi-local.md) |
| Livraison, push et intégration | [livraison.md](skills/cu-workflow/references/livraison.md) |
| Déploiement : ordre des branches, recette, production, tag de sprint | [deploiement.md](skills/cu-workflow/references/deploiement.md) |
| Contrôle visuel | [controle-visuel.md](skills/cu-workflow/references/controle-visuel.md) |
| Review d'un ticket : code-review, contrôle CU Archi, tests réels par critère, captures, rapport | [cu-review/SKILL.md](skills/cu-review/SKILL.md) |
| Rapport de review | [rapport.md](skills/cu-review/references/rapport.md) |
| Format du retour Jira | [retour-jira.md](skills/cu-review/references/retour-jira.md) |
| Rapport de livraison | [rapport.md](skills/cu-workflow/references/rapport.md) |
| Correction avant merge | [correction.md](skills/cu-workflow/references/correction.md) |
| Artefacts générés | [artefacts.md](skills/cu-workflow/references/artefacts.md) |

## Installation

```sh
claude plugin marketplace add zeke1806/workflow-it
claude plugin install workflow-it-plugin@workflow-it --scope project
```

Ou dans Claude Code : `/plugin marketplace add zeke1806/workflow-it` puis `/plugin install workflow-it-plugin@workflow-it`.

Le plugin Matt Pocock (`mattpocock-skills`) est installé avec lui en dépendance. S'il manque, le plugin ne se charge pas et ses hooks ne bloquent rien.

Au démarrage de chaque session (une requête par jour au plus), le plugin compare sa version à celle publiée sur `main` et, si elle est plus récente, propose la mise à jour sans la forcer. Désactiver avec `WORKFLOW_IT_NO_UPDATE_CHECK=1`. Côté mainteneur, c'est l'incrément de `version` dans `.claude-plugin/plugin.json` poussé sur `main` qui déclenche la proposition.

Demander à l'IA de l'installer fonctionne aussi : « installe le plugin `workflow-it-plugin` depuis `zeke1806/workflow-it` ».

## Activation dans un projet

Ajouter au `CLAUDE.md` du projet :

```md
Ce projet utilise le plugin `workflow-it-plugin` : suivre CU Workflow (specs `SCRUM-N`) et CU Archi (architecture).
```

La livraison part de la branche courante au lancement de la réalisation (`develop`, `claude/scrum-Y`…) et s'arrête au commit sur `claude/scrum-N` ; l'agent propose ensuite de pousser et d'ouvrir une PR vers la branche de départ, d'intégrer, ou de ne rien pousser. Le cadrage n'a pas besoin d'être commité : non commité, il entre dans le commit de livraison. L'historique reste linéaire sur toutes les branches : rebase puis fast-forward, jamais de commit de merge ; les PR se mergent en rebase seul. Les promotions suivent l'ordre `develop` → `staging` → `main` (`develop` → `main` sans `staging`).

Sans cette mention, les hooks restent inactifs. Avec elle :

- au démarrage, le plugin signale ce qui manque au projet (lint, Prettier, scripts, contrôle d'architecture) ;
- quand un skill Matt Pocock du workflow est lancé directement (`/implement-spec`…), le plugin rappelle à l'IA de charger `cu-workflow` ;
- au push de livraison de `claude/scrum-N` seulement, vérifications complètes, bloquantes. Les commits du travail (skills Matt Pocock) ne sont pas contrôlés ;
- à chaque commande Git ou `gh`, garde d'historique linéaire, bloquante : `git merge` ou `git pull` non linéaire, `gh pr merge --merge` ou `--squash`, `git push` d'un commit de merge.

## Contenu

- `skills/cu-workflow` : réalisation d'une spec `SCRUM-N`, livrée en un seul commit avec un rapport.
- `skills/cu-carte` : vue du système en surface (pages, components, modules, interfaces publiques, liens).
- `skills/cu-review` : review d'un ticket, rapport dans `.scratch/review-scrum-N`, retours Jira sur demande.
- `skills/cu-archi` : architecture et code, avec un projet d'exemple (`assets/reference-project`).
- `hooks/` : vérifications automatiques et rappel de `cu-workflow`.
