# Rapport de livraison

Un fichier très court, pour que l'utilisateur juge vite si la livraison est bonne : `.scratch/scrum-N/rapport/rapport.md`, dans le commit de réalisation. Réécrit, jamais complété, après chaque correction. Pas de capture.

```markdown
# Rapport SCRUM-N : titre

Verdict : OK | À vérifier (raison en une phrase)

## Avant de tester
Migration à appliquer, variable d'environnement, redémarrage, dépendance à installer.

## Carte
Modules, pages, opérations et liens nouveaux, modifiés ou retirés ; écarts avec la spec.

## Démos et stories
Commande qui lance Storybook, puis un lien par démo ou story à regarder, et ce qu'il faut y voir.

## Tests
Commande ciblée : ce qu'elle prouve.

## À vérifier par toi
Ce que l'agent n'a pas pu contrôler, et les points de la même section de la spec.
```

- Une ligne par point. Une section vide s'omet. Verdict `OK` seulement si les vérifications passent, si le [contrôle visuel](controle-visuel.md) a été fait quand l'interface change, et si « À vérifier par toi » est vide.
- **Carte** : la [revue de carte](../../cu-carte/SKILL.md#revue), en écarts seulement, dans un projet CU Archi. Omise si aucun module, page, opération ni lien ne change.
- **Démos et stories** : les identifiants de stories se lisent dans l'`index.json` d'un Storybook construit ou lancé depuis la branche, jamais devinés ; l'adresse et le port viennent du projet. Lien : `<adresse>/?path=/story/<id>`, l'identifiant encodé pour une URL (un titre de démo peut contenir `▶`, `·` ou un accent). D'abord les démos, puis les seules stories dont le rendu a changé.
- **Tests** : seulement les tests propres à la demande, par une commande qui les cible, pas toute la suite.
- Écarts de réalisation avec la spec : dans « Carte » s'ils touchent la structure, sinon dans « À vérifier par toi ». Pas de journal à côté.
- Archives à supprimer : proposer ici les mois de plus de 6 mois ([archivage](suivi-local.md#archivage)).

Le message final de l'agent donne le verdict, les points « À vérifier par toi » et le lien du rapport, sans le recopier.
