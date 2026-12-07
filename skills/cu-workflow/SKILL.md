---
name: cu-workflow
description: Realiser une spec locale SCRUM-N et ses tickets, cadres et fournis par l'utilisateur, ou ses corrections avant merge, et la livrer sur une branche en un seul commit, avec un rapport. Utiliser sur demande de CU Workflow ou dans un projet qui adopte ce mode de travail, y compris quand un skill Matt Pocock (grill-with-docs, to-spec, to-tickets, implement-spec) est lance directement ; s'appuie sur les plugins Matt Pocock.
---

# CU Workflow

## Triggering

Appliquer pour une demande de réalisation dans un projet qui adopte CU Workflow, ou sur demande explicite. Pour une simple question, répondre sans branche ni spec.

Une demande = un `SCRUM-N` = un cadrage (fait par l'utilisateur) + une réalisation, puis autant de corrections que l'utilisateur en cadre ou en demande avant le merge.

Un ticket Jira métier, destiné à des humains, n'est pas un `SCRUM-N` : si l'utilisateur demande de le publier sur Jira, c'est permis ([suivi](references/suivi-local.md)).

## Scope

Ce skill et ses références sont la source de vérité du workflow. Un écart ou une lacune se signale à l'utilisateur.

| Source | Responsabilité |
| --- | --- |
| CU Workflow | Nommage `scrum-N`, numérotation, branche, contrôle visuel, rapport, livraison Git, archivage |
| Plugins Matt Pocock | Grill, spec, tickets, implémentation, TDD, revue |
| CU Carte | Vue du système en surface, pour discuter, griller et revoir |
| CU Recette | Revue et recette d'un lot intégré, avant la mise en recette |
| CU Archi | Architecture, code, technologies de base, vérification automatique, organisation des tests |
| Documents du projet | Technologies, contraintes, adaptations locales |

## Workflow

1. **Prérequis** : les plugins Matt Pocock sont déclarés en `dependencies` dans `.claude-plugin/plugin.json`. Lancer `claude plugin list --json`. Les plugins Matt Pocock (id contenant `mattpocock`) doivent être présents avec `enabled: true`. Sinon, s'arrêter, nommer le plugin manquant et donner `claude plugin marketplace add` puis `claude plugin install` ; ne rien installer soi-même. Si une dépendance manque, le plugin ne se charge pas et ses hooks ne protègent rien. Le projet peut demander `setup-matt-pocock-skills` s'il n'a pas encore été fait.
2. **Cadrage (utilisateur)** : l'utilisateur fait le grill, `to-spec` et `to-tickets`, fournit spec et tickets dans `.scratch/scrum-N/` ([suivi](references/suivi-local.md)), sur la branche courante, sans commit : le cadrage est fait dès que ses fichiers sont écrits. L'agent ne cadre pas : il mène le grill avec l'utilisateur mais ne rédige pas le cadrage à sa place. Une seule spec couvre tout le périmètre (données, modules, pages, components), sans notes ni journal à côté. Dans un projet CU Archi, sauf grill purement métier, l'agent montre au début du grill la [carte](../cu-carte/SKILL.md#grill) actuelle de ce qui est touché. À la fin du grill de Matt Pocock, il propose, sans l'imposer, de continuer par un [grill modules](references/grill-modules.md) ; les questions en continuent la numérotation et les décisions, carte cible comprise, entrent dans la spec via `to-spec`. Le nombre de questions n'est jamais fixé par le plugin.
3. **Réalisation** : sur demande d'implémenter `SCRUM-N` :
   - partir de `HEAD` : noter la branche courante (branche de départ) et lire `.scratch/scrum-N/` ; tout changement non commité au lancement (suivi ou non, hors fichiers ignorés : `.scratch/scrum-N/`, glossaire, ADR, intégrations visuelles…) fait partie du cadrage ; le commiter d'abord en entier sur une branche de travail, pour que les worktrees le voient (commit technique, disparu au squash final), et en lister les chemins : aucun ne reste de côté, tous entrent dans le livrable ;
   - lancer `implement-spec` en une seule fois, sans grill, question de cadrage ni découpage : le cadrage est fait ; le suivre tel quel, sans en déroger. Pendant le travail, suivre strictement les skills Matt Pocock : branches, worktrees, commits intermédiaires et revue sont les leurs, rien n'est imposé en plus (le contrôle visuel et le rapport viennent après, à la livraison) ;
   - `cu-archi` pour le code (voir [artefacts](references/artefacts.md)) ;
   - si la spec ou les tickets manquent, s'arrêter et renvoyer au cadrage ;
   - si spec ou tickets sont contradictoires ou impossibles, ou si les vérifications du projet échouent sans issue, s'arrêter et le dire, sans livrer.
4. **Livraison (à la fin seulement)** : le travail Matt Pocock terminé, livrer une seule branche `claude/scrum-N` portant un seul commit `SCRUM-N : titre` (`SCRUM-N (PROJ-123) : titre` si un ticket Jira est associé à la spec, voir [suivi](references/suivi-local.md#commits)), après [contrôle visuel](references/controle-visuel.md) si l'interface change, avec son [rapport](references/rapport.md), et nettoyer worktrees et branches du travail, selon [livraison](references/livraison.md). S'arrêter au commit, puis proposer à l'utilisateur de pousser et ouvrir une PR vers la branche de départ, d'intégrer, ou de ne rien pousser.
5. **Correction avant merge** : sur demande de corriger `SCRUM-N`, appliquer [correction](references/correction.md) : l'utilisateur a commité sur `claude/scrum-N` une ou plusieurs specs de correction, ou demande une petite correction directe ; l'implémenter puis livrer à nouveau en un seul commit.

## Historique linéaire

Règle absolue, sur toutes les branches, poussées ou non : jamais de commit de merge. Chaque intégration se fait par rebase puis fast-forward.

- Intégrer : `git rebase` puis `git merge --ff-only`. `git merge --squash` reste admis pour ramener une branche de travail dans le livrable. Interdits : `git merge` sans `--ff-only` ni `--squash`, `git pull` sans `--rebase` ni `--ff-only`.
- PR : toujours `gh pr merge --rebase`, jamais `--merge` ni `--squash`. Le dépôt GitHub se règle en rebase seul (merge commit et squash désactivés, branche supprimée au merge). PR empilées : rebaser chaque branche sur la cible (`git rebase --onto <cible> <ancien parent>`), la repointer (`gh pr edit --base <cible>`), puis la merger, dans l'ordre de la pile.
- Branche durable en retard ou divergente : rebaser ce qui doit y entrer, jamais la merger. Si un fast-forward est impossible entre deux branches durables, s'arrêter et le dire.
- L'existant n'est pas réécrit : un commit de merge déjà poussé reste.
- Le hook du plugin bloque un `git merge` ou `git pull` non linéaire, un `gh pr merge --merge` ou `--squash`, et tout `git push` qui contient un commit de merge absent du dépôt distant.

Les promotions entre branches durables (recette, production) suivent le [déploiement](references/deploiement.md).

## References

- [Suivi des demandes](references/suivi-local.md) : numérotation, fichiers locaux, archivage.
- [Livraison](references/livraison.md) : vérifications, commit unique, nettoyage, suites proposées.
- [Contrôle visuel](references/controle-visuel.md) : regarder le rendu dans Storybook et le comparer au design.
- [Rapport](references/rapport.md) : gabarit du rapport de livraison.
- [Correction avant merge](references/correction.md) : spec de correction ou correction directe, commit et squash.
- [Déploiement](references/deploiement.md) : ordre des branches, mise en recette et en production en fast-forward, tag de sprint.
- [CU Recette](../cu-recette/SKILL.md) : revue de code et tests navigateur d'un lot intégré, retours dans un ticket Jira.
- [Artefacts](references/artefacts.md) : exclusions Git avant génération d'interface.
- [Grill modules](references/grill-modules.md) : suite facultative du grill, centrée interfaces publiques et liens des modules.
