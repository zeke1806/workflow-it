# Code

Les règles de code, valables dans tout langage : Clean Code (Robert C. Martin) complété par nos règles propres. Chaque règle est écrite une seule fois. Leur forme dans un environnement (syntaxe, noms de fichiers, outils) est dans son [profil](../SKILL.md#profils).

## Style

- **Lisible** : le code se lit comme une phrase. Court, sans répétition.
- **Logique pure** : fonctions pures, à part des effets de bord.
- **Composition** plutôt qu'héritage : n'hériter que si le langage ou le framework le demande. Polymorphisme par contrats plutôt que longues chaînes de conditions.
- **Immuable** : ne jamais modifier une entrée ni un ancien état, sauf accès exclusif garanti par le langage ; retourner une nouvelle valeur. Types en lecture seule quand le langage le permet.
- **Effets de bord** (I/O, horloge, aléatoire) : derrière une dépendance injectée, jamais en dur dans la logique ni cachés, aucune écriture globale.
- **Formatage** : appliqué par un outil (formateur, linter), jamais débattu. Une ligne vide entre groupes logiques, pas après chaque instruction.

## Fonctions

- Petite, une seule chose, un seul niveau d'abstraction.
- 2 arguments maximum ; au-delà, les regrouper ou les nommer, selon le langage. Valeurs par défaut dans la signature quand il le permet.
- Pas de flag booléen en paramètre : écrire deux fonctions.
- Condition complexe extraite dans une fonction nommée.
- Transformations de collection (`map`, `filter`, `reduce` ou équivalents) plutôt que boucle impérative quand c'est plus lisible.
- **Ordre** : dans un fichier, la fonction consommatrice est au-dessus des fonctions qu'elle appelle : on lit l'opération principale, puis ses détails. Un helper partagé va sous ses consommateurs.

« Petite » et « 2 arguments maximum » sont des heuristiques : défaut à respecter, exception possible si justifiée.

## Structure

- Modules petits, forte cohésion, une seule responsabilité.
- SOLID :
  - SRP : une seule raison de changer.
  - OCP : étendre sans modifier l'existant.
  - LSP : une implémentation d'un contrat en remplace une autre sans casser le comportement.
  - ISP : pas de dépendance à ce qu'on n'utilise pas.
  - DIP : dépendre d'abstractions, injecter les dépendances.
- DRY, mais seulement avec une abstraction juste : ni duplication, ni abstraction prématurée.
- KISS et YAGNI : le plus simple qui marche, rien « au cas où ».
- Pas de sur-optimisation : mesurer, puis optimiser les goulots connus.
- Supprimer le code mort du code touché (git le garde). Un écart vu dans le code non touché se signale, il ne se corrige que sur demande.
- Pas de vérification de type manuelle : API cohérente et système de types du langage.
- Données encapsulées quand il faut les valider ou les protéger.

## Commentaires

- Le code s'explique seul. Commenter le *pourquoi* d'une logique métier complexe, jamais le *quoi*.
- Pas de code commenté, pas de commentaire journal (`git log` sert à ça), pas de marqueur de position.

## Nommage

- Un nom révèle l'intention : il dit ce que c'est ou ce que ça fait. Une fonction a un nom verbe. Un booléen ou une condition s'écrit en forme positive (`isPresent`).
- Prononçable et cherchable : pas d'abréviation cryptique ni de mapping mental (`i`, `x`, `d` hors boucle triviale), pas de valeur magique (utiliser une constante nommée).
- Un seul terme par concept (`getUser`, pas `getClientData` et `getUserInfo`), sans contexte redondant (`car.color`, pas `car.carColor`).
- Une seule convention d'écriture par type d'élément (fichiers, fonctions, types, constantes), appliquée partout : celle du profil, sinon celle du langage. Exceptions : noms imposés par un outil et non configurables, fichiers générés.
- Une implémentation d'adapter nomme sa technologie. Tout module à plusieurs implémentations nomme de même chaque variante.

## Validation

- Une donnée validée à l'exécution (entité, entrée, identifiant) a une seule source pour son type et sa validation, jamais deux définitions tenues en parallèle.
- Une règle de validation est définie une seule fois, dans le module propriétaire (core en monorepo), puis réutilisée. Elle peut s'exécuter à chaque frontière de confiance (route, service, front).

## Erreurs

Une fonction rend la valeur attendue ou une erreur, par le mécanisme normal du langage, le même partout (exception levée, type résultat). L'absence d'une donnée attendue est une erreur du catalogue (`todoNotFound`), jamais une valeur vide.

Une seule forme d'erreur, `{ message, description, status? }`, et un catalogue central des erreurs métier :

- `message` : anglais, court, propre au cas métier. Défini une seule fois dans le catalogue, jamais écrit à la main ailleurs. Une entrée par cas métier réellement distinct.
- `description` : texte libre pour le diagnostic (identifiant, contexte).
- `status` : code HTTP porté par l'entrée du catalogue. Facultatif dans le type, car une erreur reçue de l'extérieur (réponse réseau côté front) peut ne pas le porter ; dans ce cas, prendre le statut de la réponse.
- Aucune erreur ignorée : chaque erreur interceptée déclenche une réponse délibérée (log, remontée, notification).
- Emplacement : le module `errors` du core, dont le service construit les erreurs.
- La couche HTTP traduit l'erreur en réponse avec `status`. Une erreur inconnue devient `internal`.
- Affichage : le front choisit le texte d'après `message`, par une correspondance côté front, avec un texte par défaut. Le catalogue ne contient aucun texte d'interface.
- Les erreurs de champs restent du ressort de la [validation](#validation).

## Sécurité

- Aucun secret dans le code, les logs ou Git.
- Aucune donnée sensible dans les logs.
- Toute entrée externe est validée à la frontière.
- Toute nouvelle dépendance est justifiée et signalée à l'utilisateur.

## Contrôle automatique

Les règles vérifiables du code (ce document), de l'architecture ([services](services.md), [front](front.md), [tests](tests.md)) et du [profil](../SKILL.md#profils) sont contrôlées par des outils, jamais débattues : un lint pour le code et l'architecture, un formateur pour le style. Seules les règles vérifiables automatiquement deviennent des règles de lint. S'il manque un outil, l'IA le met en place avant de livrer.

### Commande de vérification

Le projet déclare une seule fois sa vérification complète, dans la section `## Vérification` de son `CLAUDE.md` (ou `AGENTS.md`), en premier bloc de code :

````md
## Vérification

```sh
<lint> && <architecture> && <format> && <types> && <tests> && <build>
```
````

Elle regroupe lint, architecture, format, types, tests et build, pour ce qui existe dans le langage. Si la section manque, proposer à l'utilisateur de l'ajouter ; en attendant, lancer les contrôles que le projet définit.

L'IA la lance avant de livrer ([CU Workflow](../../cu-workflow/SKILL.md#livraison)) et corrige jusqu'à ce qu'elle passe, plus le build du [catalogue](front.md#catalogue) si des stories ou des components ont changé. Pendant le travail, rien n'est imposé.
