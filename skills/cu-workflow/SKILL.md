---
name: cu-workflow
description: Règles de livraison d'une demande, en surcouche des skills Matt Pocock - numéro (ticket Jira ou horodatage), branche de départ, une branche au trigramme du collaborateur, un seul commit, une PR, historique sans commit de merge, ordre des branches jusqu'à la production. Utiliser avant le grill d'une fonctionnalité à coder (grill-with-docs), avant d'écrire une spec (to-spec), pour réaliser une spec ou un ticket (implement-spec, implement), pour livrer ou corriger une demande, ouvrir sa PR, ou mettre en recette ou en production. Ne pas utiliser pour une tâche hors code (document, slides, recherche, question générale, gestion Jira).
---

# CU Workflow

Le travail se fait avec les skills Matt Pocock (grill, spec, tickets, implémentation, revue). Ce skill n'ajoute que le contrat commun : le livrable. Là où les deux diffèrent sur la livraison, il l'emporte.

`.scratch/` (specs, tickets, notes) est local à chacun, organisé librement, ignoré par Git et jamais commité. Il est donc absent des worktrees : donner son chemin absolu aux sous-agents.

## Vocabulaire

- **Branche principale** : `develop`, `staging` ou `main`.
- **Branche de travail** : la branche qui traite un sujet, `<trigramme>/<numéro>`. C'est elle qui est livrée.
- **Branche de départ** : celle d'où part la branche de travail, et la cible de sa PR.
- **Branche temporaire** : branche locale créée pour cette demande par les skills Matt Pocock (sous-agents), supprimée à la livraison.

## Branche de départ

À faire en premier, avant le grill et la spec : regarder la branche courante (`git status`, `git branch -vv`, ses commits par rapport à `develop`), en déduire d'où part le travail et l'annoncer en une ligne. Demander seulement s'il y a ambiguïté, et si l'utilisateur ne l'a pas déjà dit.

| Branche courante | Départ du travail |
| --- | --- |
| `develop` | `develop`, sans demander. |
| Branche de travail créée par l'utilisateur pour ce sujet (sans commit propre, ou à son numéro) | Travailler sur cette branche et garder son nom : c'est le livrable. Son numéro donne celui de la demande. |
| Branche de travail d'un autre sujet | Ambigu : demander s'il faut partir de cette branche ou de `develop`. |
| `staging`, `main` ou `master` alors que `develop` existe | Ne pas partir de là : le dire, et demander en proposant `develop`. |
| Autre cas, ou projet sans `develop` | Demander, en proposant la branche de développement du projet. |

Se placer ensuite sur la bonne branche, à jour, avant le grill : la spec se base sur le bon code, et la branche de travail part du bon commit. S'il y a des modifications non commitées, demander quoi en faire avant de changer de branche.

La PR vise la branche de départ ; pour une branche déjà créée par l'utilisateur, c'est celle dont elle est issue, `develop` en général. Si c'est une autre branche de travail, une fois celle-ci mergée, rebaser sur sa cible (`git rebase --onto <cible> <ancien commit de départ>`) et y repointer la PR.

## Numéro

Avant d'écrire la spec, ou au plus tard avant de coder, demander une seule fois : « Y a-t-il un ticket Jira, et quel est son numéro ? Sinon, j'utilise un horodatage avec un titre court. » Ne pas demander si l'utilisateur l'a déjà dit ou si la branche de travail le porte ; ne jamais deviner un numéro. Le noter dans la spec.

| Cas | Numéro | Branche | Commit et titre de PR |
| --- | --- | --- | --- |
| Ticket Jira | `SCRUM-73` | `<trigramme>/SCRUM-73` | `SCRUM-73 : titre` |
| Sans ticket | `2612261103` (`date +%y%m%d%H%M`) | `<trigramme>/2612261103-export-agenda` | `2612261103 : titre` |

- **Titre** : celui de la spec, sinon celui de la demande.
- **Titre court** : 2 à 4 mots en kebab-case, sans accent, proposés par l'agent. Il s'ajoute aussi après un ticket dont la branche existe déjà pour une autre demande (`<trigramme>/SCRUM-73-export-agenda`).
- **Trigramme** : trois lettres propres à chaque collaborateur, ses initiales en général, pour savoir qui a fait la réalisation. Aucune valeur par défaut. Le lire avec `git config workflow.trigramme` ; s'il est vide, le demander, puis le retenir sur son poste avec `git config --global workflow.trigramme <trigramme>`. Ne jamais le deviner.

## Réalisation

Avant d'écrire du code, `/implement` et `/implement-spec` compris :

1. **Se placer sur la branche de travail**. Chercher d'abord si elle existe, en local ou sur le dépôt distant (`git fetch`, puis `git branch -a --list '*<numéro>*'`) :
   - elle existe pour cette demande : se placer dessus (`git switch <branche>`) et continuer, sans la recréer ni la réinitialiser ;
   - elle n'existe pas : créer `<trigramme>/<numéro>` depuis la [branche de départ](#branche-de-départ).

   Ne jamais commiter sur une branche principale.
2. **Y commiter la documentation** écrite pendant le grill (glossaire, ADR, règles métier) : les worktrees la voient, et elle fait partie du livrable. La spec la cite aussi, parmi ce qui est à livrer.

Avec `implement-spec`, la branche de travail sert de branche d'intégration : n'en créer aucune autre. Les commits et les merges y sont libres, la livraison les réunit.

Aucune PR brouillon : la seule PR est celle de la livraison. La revue (`code-review`) se fait en local, par rapport à la branche de départ mise à jour.

## Livraison

Une demande = une branche, un seul commit, une PR.

1. **Un seul commit à préparer** : sur la branche de travail, réunir tous les commits de la demande avec `git reset --soft $(git merge-base HEAD <branche de départ>)`.
2. **Contrôle** : lancer la [vérification du projet](../cu-archi/references/code.md#commande-de-vérification) et corriger jusqu'à ce qu'elle passe ; ne jamais pousser en échec. Si l'interface change, regarder aussi le rendu dans le [catalogue](../cu-archi/references/front.md#catalogue) et le comparer au design.
3. **Commit** : un seul, `<numéro> : titre`, avec le code, les tests et la documentation (glossaire, ADR). Ni `.scratch/`, ni capture, ni sortie de build.
4. **PR** : pousser (`git push --force-with-lease` si la branche de travail était déjà poussée, sur elle seule) et ouvrir la PR vers la branche de départ, sans attendre de demande. Description courte : ce qui change, comment le vérifier, ce que l'agent n'a pas pu contrôler.
5. **Nettoyage** : supprimer seulement les worktrees et les branches temporaires créés pour cette demande. Ceux d'un autre travail, ou dont l'origine est incertaine, restent en place.

L'utilisateur seul décide du merge.

**Correction avant merge** : sur la même branche, `git commit --amend`, puis `git push --force-with-lease` sur cette seule branche. La PR garde un seul commit. Après le merge, une correction est une nouvelle demande.

## Branches

`develop` (développement) → `staging` (recette) → `main` (production). Un projet peut ne pas avoir toutes ces branches : lire celles du dépôt et garder l'ordre, sans sauter une branche qui existe.

- **Jamais de commit de merge** sur ces branches ni dans une PR : mettre à jour par `git rebase`, intégrer une PR de demande par `gh pr merge --rebase`. Les merges faits pendant la réalisation disparaissent dans le commit unique de la livraison.
- **Mise en recette ou en production** : sur demande seulement, en fast-forward (`git merge --ff-only`, puis `git push`), sans jamais forcer. Jamais par `gh pr merge --rebase` : il réécrit les commits, et le fast-forward suivant devient impossible. Si le fast-forward est impossible, s'arrêter et le dire.
- **Tag** : à la mise en recette, `sprint-N` annoté sur la tête de la branche, `N` donné par l'utilisateur.
