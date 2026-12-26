# Profil React

À charger pour un front React, avec le [profil TypeScript](typescript.md). Il complète [Front](../front.md) et [Tests](../tests.md) : leur forme en React et Storybook, et nos choix propres, parfois plus stricts.

## Services front

Le câblage `services/adapters/state-connector/` : contrat dans `state-connector-types.ts`, implémentation dans `react-state-connector-service.ts` ([modèle](#modèles)). Forme de référence :

```ts
// services/adapters/state-connector/state-connector-types.ts
export interface StateConnector<State, Bindings = undefined> {
  readonly getState: () => State;
  readonly setState: (update: (state: State) => State) => void;
  readonly bindings: Bindings; // contexte d'écran, intentions de navigation
  readonly isActive: () => boolean; // faux après démontage : plus aucune écriture
}

export interface ConnectedService<State, Actions, Bindings = undefined> {
  readonly createInitialState: (bindings: Bindings) => State; // pur
  readonly connect: (connector: StateConnector<State, Bindings>) => Actions; // pur
}

// container :
// const { state, actions } = useConnectedService(todoService, bindings);
// useServiceLifecycle(actions.load, actions.cancelLoad);
```

Une API native impérative se synchronise, dans un component, par un `useEffect` sans état propre (ex. `useNativeDialog` de `Modal`), jamais avec `useState`.

## Components et pages

```
components/
  common/      # primitives sans sens produit : inputs, boutons, cartes, layout, espacements
  todo/        # vues d'un domaine, leurs containers, stories et fixtures de stories
    todo-list-page.tsx            # vue
    todo-list-page-container.tsx  # container : vue + service front
  mockup/      # maquettes de conception par domaine (jamais importées hors de mockup/)
routes/        # pages : bindings du framework + container
```

- **components** : aucun état (`useState`, `useReducer`), même purement visuel (accordéon, onglet) : plus strict que la règle fondamentale.
- **containers** : `<vue>-container.tsx`, à côté de sa vue. Il câble par `useConnectedService` et `useServiceLifecycle`, sans `useState` ni `useReducer`. « container » est réservé à ce rôle : un component de mise en page se nomme autrement (`layout`, `shell`…).
- **routes** : une route n'exporte aucun component.

## Storybook

Il tient le [catalogue](../front.md#catalogue). Les trois groupes sont les racines des titres : `Mockup`, `Common`, `Business`.

- Les stories vivent dans `<app-interface>/src/`, à côté de ce qu'elles montrent, dans le dossier du component : `<nom>.stories.tsx`. Celles de `mockup/` restent dans `components/mockup/<domaine>/`, avec leurs vues.
- Leurs fichiers sont exemptés des règles de component (aucun état interdit, librairies de test et de Storybook admises).
- Leurs fixtures (`<domaine>-story-fixtures.ts`) vivent à côté d'elles et sont partagées avec les [tests UI](#tests-ui).
- Lancer aussi `build-storybook` avant de livrer si des stories ou des components ont changé.

### Démo

Un [parcours](../tests.md#tests-ui) s'écrit en **démo** : une story à interactions (`play` function) qui le rejoue en entier sur un **container**. Elle sert deux fois, avec le même code : vidéo à regarder dans Storybook (panneau Interactions, rejouable) et test de parcours rejoué par les tests UI. C'est la seule story avec une séquence d'interactions.

- Aucune gestion d'état réécrite dans la story, aucun effet de bord (réseau, horloge réelle, stockage) : mocks et données dans un fichier `<domaine>-demo-fixtures.tsx`, partagé avec les tests UI.
- Une démo et un fichier par scénario, `<scenario>-demo.stories.tsx`, dans `components/<domaine>/`. Titre sous Business avec préfixe visible : `Business/<Domaine>/▶ Démo · <scénario>`.
- `step()` nomme les étapes ; les vérifications sont des `expect` de `storybook/test` (rôles, libellés, textes), qui font échouer le test UI.
- Rythme : l'utilisateur vient du helper partagé `.storybook/demo-setup.ts` ([modèle](#modèles) ; `demoUser()`, `userEvent.setup({ delay })` de `storybook/test`). Délai réaliste dans Storybook, nul sous Vitest (`import.meta.env.MODE === "test"`) pour des tests rapides. Dans Storybook, `demoUser()` affiche aussi un faux curseur (popover, au-dessus des dialogues modaux) qui glisse jusqu'à l'élément avant chaque clic, choix ou saisie et marque le clic ; sous Vitest, il est désactivé.

## Tests UI

Forme des [tests UI](../tests.md#tests-ui) : un fichier `<fichier>.spec.tsx` au chemin miroir du component, du container ou de la page.

- **Environnement** : projet Vitest `ui`, DOM simulé (`happy-dom`), Testing Library, `ui-setup.ts` pour le nettoyage ; le fichier d'isolation est partagé avec les autres tests. Le rendu visuel réel (CSS, mise en page) n'est pas testé : il se contrôle dans Storybook.
- **Components** : stories rejouées par `composeStories`, importées depuis l'application.
- **Démos** : chaque [démo](#démo) d'un container est rejouée dans le fichier de test de ce container (`composeStories`, puis `const { container } = render(<Story />)` et `await Story.play?.({ canvasElement: container })`, qui exécute ses étapes et ses `expect`). Pas de `Story.run()` : il charge des modules à la volée pendant le test, ce que l'isolation refuse. Un parcours a une seule source, la démo.
- **Interactions** : `@testing-library/user-event`. Jamais de recherche par classe CSS. Une séquence qui n'a pas sa place dans une démo s'écrit directement avec `user-event`.

## Lint

En plus des [règles TypeScript](typescript.md#règles-de-lint) : aucun état dans `components/`.

## Modèles

À copier et adapter comme les [modèles TypeScript](typescript.md#modèles) :

| Modèle | Rôle |
| --- | --- |
| [state-connector](../../assets/modeles/typescript/apps/web/src/services/adapters/state-connector/react-state-connector-service.ts) et ses [types](../../assets/modeles/typescript/apps/web/src/services/adapters/state-connector/state-connector-types.ts) | Raccordement des services front à React |
| [tests/ui-setup.ts](../../assets/modeles/typescript/tests/ui-setup.ts) | Nettoyage du DOM |
| [.storybook/demo-setup.ts](../../assets/modeles/typescript/apps/web/.storybook/demo-setup.ts) | Utilisateur des démos, avec faux curseur |
