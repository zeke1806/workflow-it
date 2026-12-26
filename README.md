# Workflow it

Plugin Claude Code qui encadre le développement IT assisté par l'IA : les règles de livraison d'une demande, en surcouche des skills Matt Pocock (skill `cu-workflow`), une architecture de code (skill `cu-archi`) et la review d'un ticket avec revue de code, tests réels et rapport (skill `cu-review`). Il ne contient que des skills : aucun hook.

Les skills sont la source de vérité des règles que l'IA suit. Pour les lire :

| Règle | Fichier |
| --- | --- |
| Vue d'ensemble de l'architecture, choix des profils | [cu-archi/SKILL.md](skills/cu-archi/SKILL.md) |
| Code (style, fonctions, structure, nommage, erreurs, sécurité) | [code.md](skills/cu-archi/references/code.md) |
| Vérification automatique (lint, formateur, commande du projet) | [code.md#contrôle-automatique](skills/cu-archi/references/code.md#contrôle-automatique) |
| Architecture : zones, modules, services, DI, adapters, core, API | [services.md](skills/cu-archi/references/services.md) |
| Front : services front, components, pages, catalogue | [front.md](skills/cu-archi/references/front.md) |
| Tests | [tests.md](skills/cu-archi/references/tests.md) |
| Profil TypeScript : technologies de base, forme des règles, prérequis, modèles | [typescript.md](skills/cu-archi/references/profils/typescript.md) |
| Profil React : components, Storybook, démos, tests UI | [react.md](skills/cu-archi/references/profils/react.md) |
| Workflow : branche de départ, numéro, réalisation, commit, PR, ordre des branches | [cu-workflow/SKILL.md](skills/cu-workflow/SKILL.md) |
| Schémas du système et de la base, avec Archify | [cu-archi/SKILL.md#schémas](skills/cu-archi/SKILL.md#schémas) |
| Review d'un ticket : code-review, contrôle CU Archi, tests réels par critère, captures, rapport | [cu-review/SKILL.md](skills/cu-review/SKILL.md) |
| Rapport de review | [rapport.md](skills/cu-review/references/rapport.md) |
| Format du retour Jira | [retour-jira.md](skills/cu-review/references/retour-jira.md) |

## Installation

```sh
claude plugin marketplace add zeke1806/workflow-it
claude plugin install workflow-it-plugin@workflow-it --scope project
```

Ou dans Claude Code : `/plugin marketplace add zeke1806/workflow-it` puis `/plugin install workflow-it-plugin@workflow-it`.

Le plugin Matt Pocock (`mattpocock-skills`) est installé avec lui en dépendance. S'il manque, le plugin ne se charge pas.

[Archify](https://github.com/tt-a1i/archify), utilisé pour les schémas, s'installe à part, une fois par poste (c'est un skill, pas un plugin : il ne peut pas être une dépendance). S'il manque, l'agent propose de l'installer :

```sh
npx -y skills@latest add tt-a1i/archify --skill archify --agent claude-code --global --copy --yes
```

Mise à jour : mettre `"autoUpdate": true` sur la marketplace `workflow-it` dans le `.claude/settings.json` du projet, ou lancer `claude plugin marketplace update workflow-it` puis `claude plugin update workflow-it-plugin@workflow-it`. Côté mainteneur, incrémenter `version` dans `.claude-plugin/plugin.json`.

Demander à l'IA de l'installer fonctionne aussi : « installe le plugin `workflow-it-plugin` depuis `zeke1806/workflow-it` ».

## Activation dans un projet

Ajouter au `CLAUDE.md` du projet, avec sa propre commande de vérification :

````md
Ce projet utilise le plugin `workflow-it-plugin`, seulement pour le code de l'application :

- écrire, modifier ou revoir du code : charger `cu-archi` ;
- avant `/grill-with-docs`, `/to-spec`, `/implement-spec` ou `/implement`, et pour livrer ou corriger une demande : charger `cu-workflow` ;
- montrer ou modéliser le système ou la base de données : charger `cu-archi` et utiliser `archify` ;
- reviewer ou recetter un ticket, retours Jira de cette review compris : charger `cu-review`.

Pour le reste (documents, slides, recherche, gestion Jira courante), ne charger aucun skill du plugin.

## Vérification

```sh
bun run lint && bun run check:architecture && bun run format:check && bun run typecheck && bun run test && bun run build
```
````

Ajouter aussi `.scratch/` et `.archify/` au `.gitignore`.

## Contenu

- `skills/cu-workflow` : numéro, branche, commit unique, PR, ordre des branches.
- `skills/cu-review` : review d'un ticket, rapport local dans `.scratch/`, retours Jira sur demande.
- `skills/cu-archi` : architecture et code. Des règles fondamentales, valables dans tout langage, et un profil par environnement (`references/profils/`) : TypeScript et React, avec leurs modèles de fichiers (`assets/modeles/typescript`).
