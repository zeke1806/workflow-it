# Contrôle visuel

Avant de livrer une demande qui change l'interface, l'agent regarde le rendu. Tests unitaires, tests UI et démos rejouées passent en DOM simulé : ils ne disent rien du rendu.

## Quand

Après le travail des skills Matt Pocock (implémentation et revue), avant les vérifications de [livraison](livraison.md), dès qu'une vue, un style ou une story change. Aussi après une correction qui touche le rendu.

## Déroulé

1. Lancer Storybook depuis la branche livrée, avec la commande du projet, sur un port libre ; l'arrêter à la fin. Storybook seul, jamais l'application.
2. Ouvrir dans un navigateur chaque story et démo touchée, aux tailles d'écran que la spec ou le design prévoit. Identifiants lus dans l'`index.json` de Storybook.
3. Comparer au design : la ligne `Design:` de la spec ou du ticket ([suivi](suivi-local.md#fichiers)), ou la story Mockup. Si l'intégration a supprimé la maquette Mockup, la regarder depuis la branche de départ. Comparer disposition, espacements, textes, couleurs, icônes, états et petit écran.
4. Corriger les écarts de rendu, puis regarder de nouveau. Un écart qui demande de changer un comportement, un contrat ou la spec n'est pas corrigé ici : il va dans le [rapport](rapport.md).

## Limites

- Sans design : contrôler la cohérence avec l'existant (mêmes components, mêmes espacements, rien de coupé ni de superposé), et le dire dans le rapport.
- Sans navigateur, ou design inaccessible : ne pas prétendre avoir regardé. Le dire dans le rapport, section « À vérifier par toi », avec les liens.
- Ce n'est pas un test : aucune capture commitée, aucun test automatisé de rendu. Les règles de [tests](../../cu-archi/references/tests.md) (jamais de navigateur réel dans les tests) ne changent pas.
