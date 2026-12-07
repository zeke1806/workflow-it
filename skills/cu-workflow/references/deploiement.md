# Déploiement

Promotion du code entre branches durables, toujours en fast-forward : jamais de commit de merge (voir [historique linéaire](../SKILL.md#historique-linéaire)).

## Ordre des branches

L'ordre de promotion compte plus que tout :

- `develop` : développements validés, prêts pour la recette ; les PR des demandes y entrent en rebase.
- `staging` : recette, s'il existe.
- `main` : production.

Avec `staging` : `develop` → `staging` (mise en recette), puis `staging` → `main` (mise en production). Sans `staging` (`main` sert à la recette et à la production) : `develop` → `main`. Jamais d'autre sens ni de saut : `develop` n'entre pas dans `main` quand `staging` existe.

Lire les branches du dépôt (`git branch -a`) avant toute promotion ; ne pas supposer `staging`.

## Avant la mise en recette

Le lot intégré sur `develop` est revu et testé avec [CU Recette](../../cu-recette/SKILL.md) quand l'utilisateur le demande ; ses retours partent dans un ticket Jira et se corrigent par CU Workflow avant la promotion.

## Promouvoir

Pour amener la branche source dans la branche cible (`develop` → `staging`, `staging` → `main`, ou `develop` → `main`) :

1. `git fetch origin`, puis mettre la source et la cible locales à jour sur leur distante en fast-forward (`git merge --ff-only origin/<branche>`).
2. Vérifier que la cible est un ancêtre de la source (`git merge-base --is-ancestor <cible> <source>`). Sinon, s'arrêter et le dire : la cible a divergé, l'utilisateur décide (rebaser ce qui manque sur la source, jamais un merge).
3. Sur la cible : `git merge --ff-only <source>`, puis `git push origin <cible>`. Jamais de force.

## Tag de sprint

À chaque mise en recette (vers `staging`, ou vers `main` sans `staging`), poser un tag annoté sur la tête de la cible et le pousser :

```sh
git tag -a sprint-N -m "Recette Sprint N" <cible>
git push origin sprint-N
```

`N` est le numéro du sprint donné par l'utilisateur ; ne jamais le deviner. Un tag existant ne se déplace pas : le dire.
