# Profil TypeScript

À charger pour tout projet TypeScript, avec le [profil React](react.md) si le front est en React. Il complète les règles fondamentales, une section par référence ([code](../code.md), [services](../services.md), [tests](../tests.md)) : leur forme en TypeScript et nos choix propres, parfois plus stricts.

## Technologies de base

- **Langage** : TypeScript, strict
- **Tests** : Vitest, `happy-dom`, `@testing-library/user-event`
- **Qualité** : ESLint, Prettier
- **Schémas** : Zod
- **API** : Express
- **Front** : React, Storybook ([profil React](react.md))

Une autre technologie peut s'ajouter selon le projet. Remplacer l'une de celles-ci, c'est à l'utilisateur de le trancher.

## Code

- Référence de Clean Code : [clean-code-javascript](https://github.com/ryanmcdermott/clean-code-javascript).
- **Ni classe ni héritage**, plus strict que la règle fondamentale : les principes objet sont acceptés, mis en œuvre avec des fonctions. Seule exception, pour une classe : un besoin strictement technique non contournable.
- **Fonctionnel** : fabriques `createXxx` plutôt que constructeurs ; tables de fonctions plutôt que longues chaînes de `if`/`switch`.
- **Immuable** : types `readonly`. Une copie superficielle (spread) du chemin modifié suffit ; pas de clonage profond.
- **Arguments** : au-delà de 2, passer un objet.
- **Ordre** : utiliser des déclarations `function` si le hoisting est nécessaire.
- **Corps** : fonction affectée à une variable, une propriété ou un membre de service : corps multiligne avec accolades et `return` explicite. Seul un callback court passé directement en argument (`map`, `find`, prop JSX) peut rester en expression.
- **Données protégées** par une fonction ou une portée de module.

### Nommage

- Fichiers : kebab-case, tout en minuscules, mots séparés par des tirets (`nom-du-fichier.ext`). Acronymes compris (`di.ts`).
- Sous-extensions admises, elles aussi en kebab-case : `.stories` (`button.stories.tsx`), `.spec` (`create.spec.ts`), `.storybook`… Les globs de Vitest et de Storybook s'appuient sur `.spec` et `.stories`.
- Exceptions : noms imposés par un outil et non configurables (`__root.tsx`, `README.md`, `vite.config.ts`, `*.d.ts`, fichiers générés).
- Symboles : camelCase pour les fonctions, PascalCase pour les types et composants, capitalisation uniforme pour les constantes.
- Fabriques de service : `create<Nom>Service`. Adapter : `createDayjsDateUtilsService` dans `dayjs-date-utils-service.ts`. Variante d'un module : `<variante>-<module>-service.ts`.

### Validation

- Zod décrit les données validées à l'exécution (entités, entrées, identifiants) ; les types en dérivent par `z.infer`. Exception assumée à la règle des adapters : les schémas sont la source des types.
- Contrats de service : interfaces TypeScript.

### Erreurs

Plus strict que la règle fondamentale : une fonction retourne une valeur ou `throw` une erreur ; elle ne retourne jamais `null`.

```ts
// core/errors/errors-types.ts : types, constantes et contrat du service
export type AppError = {
  readonly message: string;
  readonly description: string;
  readonly status?: number;
};

export type AppErrorDefinition = { readonly message: string; readonly status: number };

export const appErrors = {
  invalidInput: { message: "Invalid input", status: 400 },
  todoNotFound: { message: "Todo not found", status: 404 },
  projectArchived: { message: "Project archived", status: 409 },
  internal: { message: "Internal error", status: 500 },
} as const satisfies Record<string, AppErrorDefinition>;

export interface ErrorsService {
  readonly createAppError: (error: AppErrorDefinition, description: string) => AppError;
}

// core/errors/errors-service.ts : logique
export function createErrorsService(): ErrorsService {
  return { createAppError };
}

function createAppError(error: AppErrorDefinition, description: string): AppError {
  return { message: error.message, description, status: error.status };
}

// usage, depuis le singleton du core
throw core.errorsService.createAppError(appErrors.todoNotFound, `id: ${id}`);
```

- Une promesse rejetée se traite comme une exception ; `async/await` plutôt que callbacks ou chaînes de Promises.
- Emplacement : `packages/core/src/errors/` en monorepo, `core/errors/` en monolithe, exposé par `core.errorsService`.

## Services

```
services/
  di.ts
  todo/
    todo-types.ts          # contrat public + types
    todo-service.ts        # implémentation, ou dossier :
    todo-service/
      index.ts             # seule entrée publique : createTodoService
      create.ts
      list.ts
  messaging/
    messaging-types.ts     # MessagingService { conversations, thread }
    messaging-service/
      index.ts             # createMessagingService
      conversations/       # un dossier par section
      thread/
  appointment/             # dossier de thème (optionnel) : seulement des modules
    view-appointments/
      view-appointments-types.ts
      view-appointments-service.ts
    create-appointment/
  adapters/
    date-utils/
      date-utils-types.ts
      dayjs-date-utils-service.ts
```

- Un module = `<module>-types.ts` (types, contrats, constantes) + `<module>-service.ts` (logique, fabrique `create<Module>Service`). Aucun autre fichier à la racine du module, hors variantes.
- Découpée, l'implémentation devient le dossier `<module>-service/`, dont seul l'`index.ts` s'importe. Aucune fonction exportée en vrac depuis `<module>-service.ts` ou `index.ts`.
- Section d'un contrat : `Repository["todo"]`, `MessagingService["thread"]`.
- Derrière un [adapter](../services.md#adapters) : dayjs, driver SQL, `fetch`. Exceptions déjà approuvées : Zod, utilisé directement dans les types ([validation](#validation)), et une librairie de classes CSS.
- De l'[infra](../services.md#infra-et-système) : Express, React, TanStack.

### DI

Dans `services/di.ts` (et `core/di.ts` pour le core). Forme : déclarer chaque service avant le `return`, puis retourner la liste des références.

```ts
export function createDependencies() {
  const repository = createSQLiteRepositoryService();
  const todo = createTodoService(repository.todo);

  return Object.freeze({ todo });
}
```

### Core

Package `packages/core` en monorepo (à côté de `apps/api` et `apps/web`), dossier `core/` en monolithe.

```
core/
  di.ts                    # createCoreDependencies + singleton core
  errors/
    errors-types.ts        # AppError, appErrors, ErrorsService
    errors-service.ts      # createErrorsService
  adapters/
    clock/
      clock-types.ts       # ClockService : now(): Date
      dayjs-clock-service.ts
```

- `di.ts` exporte le singleton `export const core = createCoreDependencies()`, créé au chargement.
- Un service pur s'importe : `import { core } from "@<projet>/core"` puis `core.errorsService.createAppError(...)`. Les types, schémas et constantes s'importent par module (`@<projet>/core/errors`). Exemple : `createProjectService(api)` reçoit l'API par la DI, et lit le texte d'erreur avec `core.errorsService.readErrorText`.
- **Exposition** : en monorepo, la map `exports` du package n'expose que `core` (`.`) et les types de chaque module (`./<module>`, `./clock`). Aucune entrée vers une fabrique ou un fichier service. En monolithe, mêmes points d'entrée : `core/di.ts` et les `<module>-types.ts`.
- Module de même nom dans le core et dans une app : chacun son contrat `<Module>Service`. Un seul contrat public par module, quel que soit le suffixe.
- Un contrat du core s'utilise via `core` (`core.appointmentService.getStatus(appointment, now)`), sans `extends`. Alias, si l'import du type est vraiment nécessaire : `import type { AppointmentService as CoreAppointmentService }`.

## Tests

- **Vitest** : rapide, compatible TypeScript sans configuration lourde.
- Tous les tests vivent dans `tests/` à la racine du projet, monorepo compris. Il a accès à tous les packages et applications.
- Deux projets Vitest réunis par `projects` dans la config racine. L'extension choisit l'environnement, un fichier n'en a qu'un :
  - **node** : `tests/**/*.spec.ts`, tests de logique.
  - **ui** : `tests/**/*.spec.tsx`, [tests UI](../tests.md#tests-ui) en DOM simulé (`happy-dom`).

`tests/` est le miroir des sources : chaque fichier qui porte de la logique a son fichier de test au même chemin, `src/` retiré.

```
apps/api/src/services/todo/todo-service/create.ts   →  tests/apps/api/services/todo/todo-service/create.spec.ts
apps/web/src/components/todo/todo-list-page.tsx     →  tests/apps/web/components/todo/todo-list-page.spec.tsx
packages/core/src/todo/todo-types.ts                →  tests/packages/core/todo/todo-types.spec.ts

tests/
  apps/…                        # miroir de apps/<app>/src/
  packages/…                    # miroir de packages/<package>/src/
  isolation-setup.ts            # isolation partagée
  ui-setup.ts                   # nettoyage du DOM entre les tests
```

- Un fichier de test par fichier source : `<fichier>.spec.ts`, ou `<fichier>.spec.tsx` pour un source `.tsx`. En monolithe, le miroir part de la racine des sources de la même façon. Un [dossier de thème](../services.md#modules) se retrouve tel quel dans le chemin miroir.
- Tout fichier de test a son fichier source ; le [contrôle automatique](../code.md#contrôle-automatique) le vérifie.
- Fixtures : `<nom>-fixtures.ts` dans le dossier miroir. Tests d'un assemblage : `di.spec.ts`, `app.spec.ts` ; du point d'entrée d'un module : `index.spec.ts`.
- `describe` racine = chemin miroir du fichier source, sans extension : `apps/api/services/todo/todo-service/create`.
- Numérotation hiérarchique sous le `describe` racine, trois niveaux maximum : `1`, `1.1`, `1.1.1`. Une correction avant merge a sa section numérotée (ex. `3. Correction : titre`).

```ts
describe("apps/api/services/todo/todo-service/create", () => {
  describe("1. Création", () => {
    it("1.1 refuse un titre vide avec Invalid input", async () => {
      // ...
    });
  });

  describe("2. Correction : titre normalisé", () => {
    it("2.1 retire les espaces autour du titre", async () => {
      // ...
    });
  });
});
```

## Prérequis du projet

- Dépôt Git et `package.json`, avec `eslint`, `prettier`, `vitest` et `typescript` en dépendances.
- Configurations ESLint et Prettier.
- Une [commande de vérification](../code.md#commande-de-vérification), qui enchaîne les scripts `lint`, `check:architecture`, `format:check`, `typecheck`, `test` et `build` :

  ```sh
  bun run lint && bun run check:architecture && bun run format:check && bun run typecheck && bun run test && bun run build
  ```

S'il en manque, l'IA le signale et le met en place avant de livrer.

## Règles de lint

Générées à partir des règles de code et d'architecture, elles couvrent notamment :

- nommage en kebab-case (sous-extensions admises), aucune classe ;
- librairie externe importée seulement dans un adapter, exceptions approuvées exceptées ;
- sens des dépendances contrats ← services ← bords ;
- aucun import de `mockup/` hors de `mockup/`, aucun import de stories par l'application ;
- tout fichier de test a son fichier source miroir.

## Modèles

Fichiers techniques à copier dans un nouveau projet, au même chemin, puis à adapter (nom du package `@projet`, librairies admises, dossiers). Un projet qui a déjà les siens les garde : le modèle n'est pas à resynchroniser.

| Modèle | Rôle |
| --- | --- |
| [eslint.config.js](../../assets/modeles/typescript/eslint.config.js) | Lint : pas de classe, immutabilité, sens des dépendances |
| [scripts/check-architecture.mjs](../../assets/modeles/typescript/scripts/check-architecture.mjs) | Nommage, état des components, containers, librairies, miroir des tests |
| [vitest.config.ts](../../assets/modeles/typescript/vitest.config.ts) | Projets `node` et `ui` |
| [tests/isolation-setup.ts](../../assets/modeles/typescript/tests/isolation-setup.ts) | Blocage des effets de bord |
