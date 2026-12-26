# Services

Ces règles d'architecture, valables dans tout langage, s'appuient sur la Clean Architecture et l'Onion Architecture. Noms de fichiers, syntaxe et exemples de code : [profils](../SKILL.md#profils). Sans profil, les noms de dossiers cités s'adaptent à la convention du langage.

## Principe

Tout dépend du centre, jamais l'inverse.

## Les trois zones

- **Contrats** : types, schémas, constantes, interfaces des services (interface, trait, classe abstraite, selon le langage). Aucune dépendance.
- **Services** : toute la logique. Ils ne dépendent que des contrats.
- **Bords** : tout ce qui touche le monde réel. Ils dépendent des services et des contrats, sans aucune décision métier.
  - **Adapters** : librairies externes consommées par le système (base de données, client HTTP, dates) derrière un contrat neutre.
  - **Infra** : ce qui consomme le système (serveur HTTP, framework d'interface, routes).

## Règles de dépendance

- Le sens est toujours : contrats ← services ← bords.
- Un service ne connaît ni le serveur HTTP, ni le framework d'interface, ni la base de données.
- Une librairie externe n'apparaît que dans un adapter, sauf [exception](#adapters).
- Le sens inverse passe par un contrat implémenté à l'extérieur et injecté.

## Données aux frontières

- Les données aux frontières sont des schémas partagés, en lecture seule, jamais un objet de la base ou d'une librairie.
- Les erreurs viennent d'un catalogue central, avec la forme `{ message, description, status? }` (voir [erreurs](code.md#erreurs)).

## Modules

La logique vit dans `services/`, organisée en modules par domaine métier (`todo`, `project`) ou technique (`date-utils`, `repository`).

- Un module = un contrat (types, interface, constantes) + son implémentation (logique), séparés. Rien d'autre à la racine du module, hors implémentations supplémentaires du même contrat.
- L'implémentation devient un dossier (module profond) dès qu'elle mélange plusieurs opérations indépendantes (liste, formulaire, suppression), services front compris : un fichier par opération, ou un dossier par section. Son point d'entrée n'expose que l'interface publique du service. Les fichiers internes ne sont jamais utilisés de l'extérieur.
- Plusieurs implémentations d'un même contrat peuvent cohabiter dans un module (par exemple deux bases de données), surtout dans les adapters. Chacune [nomme sa variante](code.md#nommage). La DI choisit celle à utiliser.
- **Regroupement** : un module peut regrouper plusieurs services liés d'un même thème (`api-log` : écriture et lecture des logs ; `messaging` : conversations, fil). Il n'y a pas de sous-module : chaque service devient une section du contrat public.
- **Dossier de thème** : quand les modules deviennent nombreux, ils peuvent se ranger par thème dans `services/<thème>/<module>/` (ex. `appointment/view-appointments/`, `appointment/create-appointment/`). Optionnel, un seul niveau. C'est du rangement, pas un module : il ne contient que des modules, ni contrat, ni implémentation, ni point d'entrée, ni DI, et rien ne s'importe par lui. Son nom n'est pas celui d'un module ; `adapters/` reste à part. Il ne remplace pas le regroupement : des services qui partagent leurs données ou leurs dépendances deviennent les sections d'un même module (règle suivante), le thème ne range que des modules réellement distincts.
- **Quand créer un module** : d'abord chercher le module existant dont le thème couvre le besoin, et y ajouter une opération ou une section. Un nouveau module seulement si aucun thème existant ne convient. Regrouper les services qui partagent leurs données ou leurs dépendances, ou qui changent ensemble ; séparer les services sans lien (autres invariants, autre raison de changer). Pas un module par fonction, par fichier ni par contrat. La complexité au sein d'un module se traite en découpant le dossier interne.
- **Où ranger une fonction** : dans le module qui l'utilise, pas dans celui dont elle lit les données. Exemple : la lecture des durées de session depuis les variables d'environnement sert seulement l'auth, elle va dans l'implémentation d'`auth`, pas dans `env`. Une fonction utilisée par plusieurs modules va dans le module qui porte sa responsabilité ; elle ne devient un module que selon la règle ci-dessus.
- Un module expose une seule interface publique, son contrat ; sa **fabrique** (fonction ou constructeur, selon le langage) construit le service avec ses dépendances. Ce contrat peut composer d'autres contrats en sections. Aucune fonction exposée en vrac à côté : une fonction pure qui ne sert qu'au module reste interne.
- Un module peut rester interne : utilisé par d'autres modules, jamais exposé par la DI.
- Le consommateur reçoit le plus petit contrat utile, la section plutôt que le module (la section `todo` du repository plutôt que tout le repository).

## Service

- **Stateless** : il porte la logique, pas les données. Aucune donnée évolutive (session, cache, compteur, brouillon) n'y est gardée, ni en champ ni en variable capturée par sa fabrique.
- Les données conservées entre appels viennent d'un contrat injecté (repository, port mémoire) ou de l'état passé en argument.
- Les dépendances (autres contrats, configuration immuable) sont injectées à la construction. Les données propres à un appel sont passées en arguments.

## Import ou injection

Critère : le module est-il pur ? Oui, et partagé : il vit dans le [core](#core) et s'utilise directement. Non : il est injecté par la DI de l'app, qu'il vienne de l'app ou du core.

- **Core, usage direct** : un service pur du core se prend dans `core`, là où il sert. Il n'est jamais injecté ni mocké : le test l'exécute réellement. Ses types, schémas et constantes s'importent par module.
- **App, injection** : une app n'expose que des modules composés par sa DI et injectés (contrat reçu par la fabrique) : autre service, effet de bord ([code](code.md#style)), état, implémentation remplaçable, adapter compris.
- **Module non pur du core** : tout module du core qui n'est pas pur (non déterministe ou à effet : horloge, aléa, génération d'identifiants…) est pris dans `core` par la DI de l'app, puis injecté. Il n'est jamais importé directement par un service. Les tests passent un mock.
- Créer un [adapter](#adapters) et l'injecter sont deux décisions distinctes : ce critère ne décide que de l'injection.

Exemple : le service `project` d'un front reçoit l'API (réseau) par la DI, et lit le texte d'erreur directement avec le service d'erreurs du core (pur).

## DI

La DI est le seul point d'exposition des services d'une app vers son infra. Le core a sa propre DI ([core](#core)).

- **Singleton** : construite une fois, au meilleur point d'entrée de l'infra (démarrage du serveur avant l'écoute HTTP, création de l'app front). Réutilisée partout ensuite.
- **Composition seulement** : choisir les implémentations, appeler les fabriques, injecter les contrats. Aucune logique métier, aucun état, aucune initialisation de ressource, aucun appel d'opération.
- **Exposition minimale** : seulement les modules utilisés par l'infra. Un module non utilisé n'est pas exposé.
- Fabrique différée exposée par la DI : seulement en cas de blocage technique (dépendance connue uniquement par requête). Elle reste de la pure composition.

## Adapters

Toute librairie externe consommée par le système est encapsulée dans un adapter : `services/adapters/<module>/`. Choisir les librairies avec parcimonie.

- Un adapter est un module : un contrat public, neutre + une implémentation par librairie.
- Un adapter partagé par plusieurs apps vit dans le core (`core/adapters/<module>/`), si sa librairie tourne sur tous les runtimes du projet. Jamais une librairie propre à un seul environnement (base de données, interface, serveur HTTP).
- Il n'expose que ce que consomment les services. Un besoin technique hors de ce contrat va dans un autre adapter dont le thème correspond, ou dans `components/` s'il sert seulement l'affichage.
- Le contrat est la seule chose connue du système. Changer de librairie = écrire une nouvelle implémentation du même contrat et changer le choix dans la DI (celle de l'app ou celle du core).
- Nommer le module par sa capacité (`date-utils`, `repository`, `http-client`), pas par la librairie.
- **Exceptions** : une librairie qui ne s'encapsule pas proprement. Celles du [profil](../SKILL.md#profils) sont déjà approuvées ; pour toute autre, l'agent le signale et l'utilisateur tranche.

## Infra et système

Deux sens à distinguer :

- **Librairie consommée par le système** (dates, driver de base de données, client HTTP) : derrière un adapter.
- **Infra qui consomme le système** (serveur HTTP, routes, framework d'interface, routeur) : hors de `services`. Elle démarre, reçoit les entrées, appelle les services de la DI et traduit les sorties (HTTP, rendu). Elle ne porte aucune décision métier.
- **Routes de l'API** : de l'infra. Elles valident l'entrée, appellent le service via la DI et traduisent la sortie en HTTP. Contrats partagés : `core` ; contrats propres à l'API : dans leur module. Services dans `services/<module>/`, adapters dans `services/adapters/`.
- Cas mixte : si des services ont besoin d'une capacité de l'infra (lire un en-tête, poser un cookie), créer un adapter dont le contrat est neutre et dont l'implémentation utilise le serveur HTTP. Le service ne voit que le contrat.

## Core

Tout module pur exposé vit dans le core : package partagé en monorepo, dossier `core/` en monolithe. Même forme dans les deux cas.

- Modules de même forme que ceux des apps : contrat + implémentation, avec interface et fabrique.
- **DI du core** : elle compose les services et adapters du core, puis expose un seul point d'accès, `core`, le même pour tout le projet. Composition seulement, comme toute [DI](#di).
- **Exposition** : seulement `core` et le contrat de chaque module. Aucun accès à une fabrique ou à une implémentation.
- **Usage** : voir [import ou injection](#import-ou-injection). Un service pur du core reçoit les valeurs non déterministes en argument (`isOverdue(todo, now)`) plutôt que de dépendre d'un module non pur : il reste pur.
- Le core ne dépend d'aucune app ni d'aucune infra. Il porte seulement du code qui tourne partout.
- **Contenu** : le core ne porte que ce qui est pur ou partagé entre apps : modules purs, adapters partagés, schémas et types d'échange (payloads, réponses). Le contrat d'un service implémenté par une seule app vit dans le module de cette app, jamais dans le core.
- Un module du core et un module d'app peuvent porter le même nom (`appointment`) : chacun a son propre contrat, dans son paquet. Un seul contrat public par module.
- Un contrat de service du core ne s'étend jamais : l'app l'utilise via `core`. Si un import de son type est vraiment nécessaire, lui donner un alias.
- **Monorepo** : l'API et le front ont chacun leurs modules, leurs adapters et leur DI. API : services, adapters, DI, routes. Front : services front, adapters, DI, components, pages.
- **Monolithe** : `services/` porte la logique serveur, `services-front/` la logique d'affichage. Chacun a ses modules, ses adapters et sa DI, à côté de `core/`.

Pourquoi : une seule forme de service partout (interface + fabrique, point de remplacement unique dans la DI), sans imposer l'injection à ce qui est pur.
