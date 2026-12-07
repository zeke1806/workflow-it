# Retour Jira

Un seul ticket regroupe ce qui reste à corriger après la revue et la recette d'un lot. Il ne contient que des retours à corriger : un ticket du lot entièrement conforme n'y figure pas, et rien de conforme n'y est repris (ni ligne OK, ni finding écarté, ni « aucun défaut »). Le compte rendu complet (OK compris) se donne à l'utilisateur dans la conversation.

## Ticket

- Type Task, dans le sprint en cours, statut initial, assigné comme le retour précédent s'il existe.
- Titre : « Corrections revue et recette sprint N ».
- Un lien `Relates` vers chaque ticket qui a des retours, et seulement vers eux.

## Description

1. Une phrase d'introduction : branche et commit testés, méthode (une revue par PR, navigateur sur la stack locale avec données de test), seuls les tickets avec des retours, cadre rouge sur les captures, niveaux employés.
2. Une section par ticket qui a des retours, titre `h2` numéroté « N. Titre court », dans l'ordre du lot :
   - une carte (`inlineCard`) vers le ticket ;
   - **Revue de code (PR #X)** en gras, puis une liste `Niveau : fichier:ligne, défaut et scénario`. Niveaux : Important (reproduit, ou sur lecture du code), Mineur, Existant (antérieur au ticket), À arbitrer. Un finding écarté (non reproduit) n'y va pas. Sans finding à corriger, pas de rubrique « Revue de code » ;
   - **Tests** en gras, seulement s'il y a un retour : chaque `KO : …` détaillé, `Remarque : …`, `À vérifier en staging : …`. Jamais de ligne `OK` ;
   - la capture d'un KO fonctionnel, seule, après la liste ;
   - **Écarts visuels** en gras s'il y en a : liste des écarts mesurés, puis un tableau à deux colonnes « Application actuelle » | « Design system / maquette », une ligne d'images. Sans image côté maquette, une phrase dans la colonne de droite.
3. **Hors de ce ticket** : constats hors du périmètre du lot.

## Création par REST

Depuis un onglet Jira connecté, `fetch` avec l'en-tête `X-Atlassian-Token: no-check` :

1. `POST /rest/api/3/issue` : projet, type, titre, assigné, sprint (le champ sprint, souvent `customfield_10020`, et son id se lisent sur un ticket du lot), description provisoire.
2. `POST /rest/api/3/issueLink` par ticket avec retours : `{ type: { name: "Relates" }, inwardIssue, outwardIssue }`.
3. Captures : injecter un `input type=file multiple` dans la page, le remplir avec l'outil d'envoi de fichiers du navigateur, puis `POST /rest/api/3/issue/KEY/attachments` en `FormData` (champ `file`).
4. Id media de chaque pièce jointe : `fetch('/rest/api/3/attachment/content/{id}')` suit la redirection ; l'id est le segment `file/<uuid>` de `response.url`.
5. `PUT /rest/api/3/issue/KEY` avec la description ADF. Image : `mediaSingle` `{ width: 336, widthType: "pixel", layout: "center" }` (600 pour une capture seule) contenant `media` `{ type: "file", id, collection: "", width, height }`, dimensions de l'image en pixels.
6. Relire le ticket dans le navigateur : images chargées, cartes, liens, sprint, statut.

Ne jamais faire sortir d'un outil une URL signée, un cookie ou un jeton : n'en renvoyer que des comptes ou des statuts.
