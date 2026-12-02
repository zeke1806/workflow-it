---
name: cu-carte
description: Montrer le système en surface - pages, components, modules, interfaces publiques, données et liens entre modules - sans entrer dans l'implémentation, pour en discuter. Utiliser quand l'utilisateur veut comprendre comment une fonctionnalité ou le système marche, avoir une vue globale, discuter ou concevoir un changement au niveau des modules, griller une spec, ou revoir un changement (livraison, branche, PR), dans un projet qui adopte CU Archi, ou sur demande.
---

# CU Carte

La carte montre le système comme un modèle : les pages, les components et les modules, ce que chacun expose et qui consomme qui. On en discute sans lire l'implémentation.

## Triggering

Utiliser dans un projet qui adopte CU Archi, ou sur demande, pour comprendre, discuter, concevoir ou revoir. Une question sur un détail précis (une ligne, un bug) n'a pas besoin de carte.

Lecture seule : ni branche, ni spec, ni fichier. La carte n'est jamais gardée comme document à part : elle se relit du code à chaque fois, donc elle ne périme pas. Seule la carte cible d'un changement entre dans la spec, par `to-spec`.

Vocabulaire et règles : [services](../cu-archi/references/services.md) et [front](../cu-archi/references/front.md) de CU Archi, sans les recopier ici.

## Niveaux

- **Vue système** : tous les modules par app (core, API, front), une ligne de rôle chacun, et les liens entre apps. Pas d'opérations.
- **Vue fonctionnalité** : seulement ce qui est touché, de la page aux données, avec les interfaces publiques. Vue par défaut dès qu'une fonctionnalité est nommée.

## Contenu

En surface seulement :

- **Pages et components** : la route, son container, les vues du domaine, et leurs props publiques utiles. Jamais `components/common/`.
- **Modules** (services, services front, core, adapters) : rôle et opérations du contrat public, avec entrée, sortie et erreurs quand elles éclairent la discussion. Une opération se nomme comme dans le contrat.
- **Liens** : qui consomme qui, importé (core) ou injecté (DI) ; endpoints entre front et API ; entrées extérieures (webhook, retour OAuth, tâche planifiée).
- **Données** : modèles de base et schémas partagés touchés.
- **Parcours** : la chaîne d'appels d'un scénario utile à la discussion.

Jamais : détail interne d'un module, découpage en fichiers, style.

## Sources

Lire les contrats (`*-types.ts`), les compositions (`di.ts`), les routes et endpoints, les pages et containers, le schéma de base. Ces fichiers suffisent le plus souvent : n'ouvrir une implémentation que si le contrat ne répond pas (par exemple, quelles opérations du core un service appelle). Les documents du projet disent où se trouvent ces éléments quand ils diffèrent de CU Archi (par exemple Nuxt).

Ne rien deviner : un élément non trouvé, ou un lien non vérifié, se dit.

## Forme

Texte avec flèches, lisible partout ; diagramme Mermaid sur demande. `→` suit le parcours, `⇢` nomme ce qui est consommé. Pour un changement, chaque élément touché porte son état : `nouveau`, `modifié` ou `retiré` ; le reste est existant.

```text
[page] /business/agenda
  → [container] AvailabilityPageContainer (agendaService, googleCalendarReturn, onRedirect…)
      vues : AvailabilityPage, AvailabilityPanel, LeavePanel
  → [service front] agenda : calendar, availability, leave
      ⇢ importe core.availability (expandIntervals, validateSlots), core.leave (validateLeave)
      ⇢ injecte api, clock
  → [API] /availabilities/professional
      /, /save                       → [service] availability  get, save
      /leaves, /leaves/create, …     → [service] leave  list, create, update, delete
[service] leave ⇢ clock, repository.leave → AvailabilityLeave
    modifié : create(profileId, payload) → Leave ; refuse aussi un congé de plus d'un an (badRequest)
```

## Usages

### Discussion

Montrer la carte d'abord, puis parler du système avec ses noms : modules, opérations, liens. Une idée de changement se montre comme l'écart entre la carte actuelle et la carte cible, avec ses conséquences : qui d'autre consomme ce contrat, quels liens naissent ou disparaissent. Passer à la réalisation seulement sur demande, par le cadrage ([CU Workflow](../cu-workflow/SKILL.md)).

### Grill

Au début du grill d'une fonctionnalité, montrer la carte actuelle de ce qui est touché : les faits, sans question. Les décisions du grill se disent sur la carte (données, pages, components, modules). Les interfaces publiques et les liens se tranchent dans le [grill modules](../cu-workflow/references/grill-modules.md), facultatif, à partir de la carte cible.

### Revue

Partir du diff limité aux [sources](#sources) de la carte (contrats, compositions, routes, pages, containers, schéma), qui en montre la structure sans le reste. Comparer la carte de la branche à celle de la spec (sans carte dans la spec : à celle de la branche de départ) : modules, pages, opérations et liens ajoutés, modifiés ou retirés, puis les écarts avec ce qui était prévu et les contrats dont d'autres modules dépendent. La revue de code de détail reste celle des skills Matt Pocock : la carte vient avant, pour juger la structure.
