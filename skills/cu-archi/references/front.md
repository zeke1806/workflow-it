# Front

Ces règles valent pour toute interface (web, mobile, bureau). Component (unité visuelle), props (données et callbacks qu'il reçoit) et page (écran atteint par une route) se traduisent dans les termes du framework : [profils](../SKILL.md#profils).

## Services front

Mêmes règles que les [services](services.md) : modules contrat + implémentation, adapters, DI singleton. En monolithe, dossier `services-front/` ; en app séparée, `services/` de l'app front.

- Un service front porte la **logique d'affichage** : état d'écran, chargements, erreurs, transitions, intentions de navigation.
- Il est **stateless** : il lit et modifie un état stocké par le framework, via l'interface publique de câblage à sa réactivité, qui lui fournit l'état, sa lecture et sa mise à jour.
- Ce câblage est un adapter (`services/adapters/state-connector/`) : contrat neutre + implémentation du framework. Il fournit aussi les **bindings** (contexte d'écran, intentions de navigation) et dit si l'écran est encore monté : après démontage, plus aucune écriture. Le service ne connaît ni le framework ni le routeur.
- Créer l'état initial et connecter le service restent purs : aucune requête ni navigation pendant le rendu.
- Les comportements passent par l'état (ouvrir, confirmer, annuler, charger) plutôt que par des commandes impératives dans la page. Seule exception admise dans un component : synchroniser une API impérative de la plateforme (dialog, focus) avec une prop d'état. Elle n'entre pas dans l'adapter `state-connector`, et ne couvre ni état d'écran, ni requête, ni décision : tout autre besoin passe par un service.

## Components et pages

- **components** (vues) : purement visuels, pilotés par props et callbacks. Aucun état d'écran : il vit dans un champ d'état d'un service front, qui peut regrouper les états visuels d'un écran, et le component reçoit par exemple `open` et `onToggle` en props. Pas de requête, pas de logique de service. La dérivation au rendu depuis les props est autorisée. Seule exception : la synchronisation d'une API de la plateforme (voir [Services front](#services-front)). Chaque component a ses [stories](#catalogue).
- **containers** (pattern Container/Presentational) : à côté de sa vue, un container câble la vue au service front via l'adapter et traduit état et actions en props de la vue. Il reçoit en props le service (son contrat) et les bindings ; il n'importe ni la DI ni le routeur. Aucun état propre, aucune requête, aucune décision. Toute vue pilotée par un service front a son container : il est réutilisable par plusieurs routes et rendu tel quel par les [tests UI](tests.md#tests-ui).
- **routes (pages)** : la page est la route. Elle valide ses paramètres (URL comprise), reçoit uniquement le service utile depuis la DI, construit les bindings du framework (navigation, paramètres de route) et rend le container. Aucune décision de transition. Le container est la seule couche entre route et vue ; la route ne câble pas elle-même vue et service.
- Organisation par domaine métier, comme les services : `components/<domaine>/`. `components/common/` seulement pour les éléments vraiment génériques, sans sens produit (inputs, boutons, cartes, layout, espacements).

## Catalogue

Une **story** montre un component dans un état donné, hors de l'application. Les stories sont réunies dans l'outil de catalogue du projet, en trois groupes :

- **Mockup** : maquettes faites en phase de conception, avant de toucher aux pages (propositions de design, directions visuelles). Elles vivent dans `components/mockup/<domaine>/`, avec des vues stateless et des données fictives. Rien en dehors de `mockup/` ne l'importe, l'application jamais. `mockup` est un nom réservé : aucun domaine ne le porte.
- **Common** : les éléments réutilisables de `components/common/`.
- **Business** : les affichages des fonctionnalités utilisateur, dans `components/<domaine>/`.

Dès qu'une proposition est intégrée à l'application, ses vues et leurs stories rejoignent `components/` (donc Common ou Business) et le dossier `mockup/` correspondant est supprimé.

- Une story par état utile (vide, chargement, erreur, contenu long) : déterministe, sans séquence d'interactions, jamais importée par l'application.
- Un état d'affichage a une seule source, la story : les [tests UI](tests.md#tests-ui) la rejouent.
- Un parcours (enchaînement d'écrans et d'interactions) ne se décrit pas en stories statiques étape par étape : il se rejoue sur un container, dans les [tests UI](tests.md#tests-ui).
