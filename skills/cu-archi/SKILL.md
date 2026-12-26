---
name: cu-archi
description: Règles de code et d'architecture CU Archi - règles fondamentales valables dans tout langage (code lisible et immuable, services modulaires composés par une DI singleton, librairies externes derrière des adapters, front en services-front / components / pages, tests isolés) et profils par environnement (TypeScript, React et Storybook). Utiliser quand on écrit, modifie ou revoit le code d'une application dont le projet suit CU Archi, quand l'utilisateur demande cette architecture, ou pour un schéma des modules ou de la base de données. Ne pas utiliser pour une tâche hors code (document, slides, recherche, question générale, gestion Jira).
---

# CU Archi

## Scope

Ce skill et ses références sont la source de vérité des règles de code et d'architecture. Un écart ou une lacune se signale à l'utilisateur.

Deux niveaux, à lire ensemble : les **règles fondamentales**, qui valent dans tout langage, et les **règles de [profil](#profils)**, qui leur donnent leur forme dans un environnement (langage, framework) et y ajoutent nos choix propres.

Résumé des règles fondamentales, détail dans les références :

1. **Code** : Clean Code et nos règles ; lisible, logique pure, immuable ; composition plutôt qu'héritage ; consommatrice au-dessus de la consommée ; une seule convention de nommage. [Code](references/code.md)
2. **Erreurs** : la valeur attendue ou une erreur `{ message, description, status? }`, jamais une absence silencieuse ; catalogue central, `message` anglais. [Erreurs](references/code.md#erreurs)
3. **Modules** : logique dans `services/`, un module = un contrat public + son implémentation, rien d'autre à sa racine hors variantes, rien d'exposé en vrac ; une fonction va dans le module qui l'utilise ; dossiers de thème optionnels (`services/<thème>/<module>/`), simple rangement. [Modules](references/services.md#modules)
4. **Services** : stateless ; une app injecte ses modules par sa DI ; le pur partagé vit dans le core et s'utilise directement (`core`) ; tout module non pur, du core compris (horloge, aléa…), est injecté. [Service](references/services.md#service), [import ou injection](references/services.md#import-ou-injection)
5. **DI** : une par app et une pour le core, singletons, composition seulement, exposition minimale. [DI](references/services.md#di)
6. **Adapters** : toute librairie externe derrière `services/adapters/<module>/` ; si elle s'encapsule difficilement, le signaler et laisser l'utilisateur trancher. [Adapters](references/services.md#adapters)
7. **Infra** : elle consomme le système, hors de `services`. [Infra](references/services.md#infra-et-système)
8. **Core** : modules purs partagés (package en monorepo, dossier `core/` en monolithe), DI propre ; il n'expose que `core` et les contrats. [Core](references/services.md#core)
9. **Front** : `services-front`, stateless, état stocké par le framework via un adapter. [Services front](references/front.md#services-front)
10. **Vues** : `components/` visuels, sans état d'écran, pilotés par props ; un container câble la vue au service front ; la page (route) fournit service et bindings au container. [Components et pages](references/front.md#components-et-pages)
11. **Catalogue** : les components montrés hors de l'application, une story par état ; Mockup, Common, Business. [Catalogue](references/front.md#catalogue)
12. **Vérification** : lint et formateur présents, sinon à mettre en place ; règles de lint générées des règles de code et d'architecture ; vérification complète avant de livrer. [Contrôle automatique](references/code.md#contrôle-automatique)
13. **Tests** : chaque fichier source qui porte de la logique a les siens, tout mocké, jamais e2e ni navigateur ou appareil réel ; tests UI en rendu simulé, un parcours par scénario de la spec. [Tests](references/tests.md)
14. **Sécurité** : aucun secret ni donnée sensible exposés, entrées externes validées à la frontière, nouvelle dépendance justifiée et signalée. [Sécurité](references/code.md#sécurité)

Le code touché suit la norme, sans arrêt ni accord préalable. En fin de tâche, lister en 1 à 3 lignes les écarts à l'architecture vus dans le code non touché ; n'harmoniser que sur demande de l'utilisateur.

## Profils

Un fichier par environnement dans `references/profils/`, qui dit en tête quand le charger. Reconnaître l'environnement du code touché à ses manifestes, puis lire en entier chaque profil qui correspond, avant d'écrire ou de revoir du code :

| Environnement | Profils |
| --- | --- |
| Projet TypeScript (`tsconfig.json`, `typescript` dans `package.json`) | [TypeScript](references/profils/typescript.md) |
| Front React (`react` dans le `package.json` de l'app) | [TypeScript](references/profils/typescript.md) et [React](references/profils/react.md) |

- Un profil précise une règle fondamentale ou la durcit, sans la répéter. Là où il est plus strict, il l'emporte.
- **Sans profil** pour un langage ou un framework : appliquer les règles fondamentales, suivre les conventions du langage et les documents du projet pour la forme, le nommage et les outils. Un choix que rien ne tranche se demande à l'utilisateur. Quand ces choix méritent de servir à d'autres projets, proposer d'écrire le profil : un fichier de plus, sans toucher aux règles fondamentales.

## Workflow

1. Lister les modules touchés, leur rôle et leurs interactions, à partir de la spec, des contrats et de la DI. Si une vue d'ensemble aide, faire un [schéma](#schémas).
2. Écrire ou ajuster les contrats et les erreurs.
3. Implémenter les services ; encapsuler chaque librairie externe dans un adapter.
4. Front : services-front, components visuels, containers, pages, stories d'états ([front](references/front.md)), tests UI et parcours par scénario ([tests](references/tests.md#tests-ui)).
5. Composer dans la DI, câbler l'infra (routes, pages), puis [tester](references/tests.md) chaque fichier touché ; vérifier que lint et formateur existent et mettre à jour le [contrôle automatique](references/code.md#contrôle-automatique) du projet.

## Schémas

Pour montrer ou modéliser le système (modules et liens, parcours, base de données), utiliser le skill [Archify](https://github.com/tt-a1i/archify), à la demande ou quand un schéma aide à discuter, à griller ou à revoir un changement.

- **Archify absent** : le dire et proposer de l'installer, avec la commande ci-dessous, lancée seulement après l'accord de l'utilisateur. S'il refuse, continuer en texte.

  ```sh
  npx -y skills@latest add tt-a1i/archify --skill archify --agent claude-code --global --copy --yes
  ```

- **Fichiers** : le dossier de travail `.archify/` reste hors de Git. Un schéma à garder va dans la documentation du projet (`docs/`), avec sa source JSON, et se commite. L'utilisateur décide lesquels garder et comment les ranger.
- **Exactitude** : ne montrer que ce que le code ou la spec contient ; dire ce qui n'a pas été vérifié.

## Quel fichier lire

Lire seulement ce que la tâche demande, avant d'écrire ou de revoir le code. Pour toute tâche de code, ajouter les [profils](#profils) du projet :

| Tâche | Fichier |
| --- | --- |
| Toute écriture ou revue de code | [Code](references/code.md) |
| Module, service, DI, adapter, core, route d'API | [Services](references/services.md) |
| Écran, component, container, page, état d'affichage, maquette, story | [Front](references/front.md) |
| Test, parcours | [Tests](references/tests.md) |
| Schéma du système ou de la base | [Schémas](#schémas) |
| Nouveau projet, lint, outils, modèles à copier | [Profils](#profils) |
