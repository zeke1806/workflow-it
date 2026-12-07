# Retour Jira

Seulement sur demande de l'utilisateur, à partir du [rapport](rapport.md). Le retour ne contient que ce qui est à corriger : ni ligne OK, ni finding écarté, ni « aucun défaut », et un ticket revu entièrement conforme n'y figure pas. Le détail OK compris reste dans le rapport.

## Deux cas, au choix de l'utilisateur

- **Ticket de correction** : une Task dans le sprint en cours, statut initial, assignée comme le retour précédent s'il existe. Titre « Corrections review SCRUM-N » (« Corrections revue et recette sprint N » pour plusieurs tickets). Un lien `Relates` vers chaque ticket qui a des retours, et seulement vers eux.
- **Retours sur le ticket revu** : un commentaire sur le ticket, de même structure, sans changer son statut sauf demande.

## Contenu

1. Une phrase d'introduction : branche et commit testés, méthode (revue de code, contrôle CU Archi, tests réels par API, navigateur ou device, données employées), cadre rouge sur les captures, niveaux employés.
2. Une section par ticket qui a des retours, titre `h2` numéroté « N. Titre court » (omis dans un commentaire sur le ticket revu) :
   - une carte (`inlineCard`) vers le ticket ;
   - **Revue de code (PR #X)** en gras, puis une liste `Niveau : fichier:ligne, défaut et scénario`. Niveaux : Important (reproduit, ou sur lecture du code), Mineur, Existant (antérieur au ticket), À arbitrer. Sans finding à corriger, pas de rubrique ;
   - **Architecture et qualité** en gras s'il y a un écart : vérification du projet en échec, puis `Règle (référence CU Archi) : fichier:ligne, fait, attendu` ;
   - **Tests** en gras, seulement s'il y a un KO : `Identifiant : KO, …` (identifiant du ticket, RA, RG, TA…), `Remarque : …`, `À vérifier en staging : …` ;
   - la capture d'un KO fonctionnel, seule, après la liste ;
   - **Écarts visuels** en gras s'il y en a : liste des écarts mesurés, puis un tableau à deux colonnes « Application actuelle » | « Design system / maquette », une ligne d'images. Sans image côté maquette, une phrase dans la colonne de droite.
3. **Hors de ce ticket** : constats hors du périmètre revu.

## Création par REST

Depuis un onglet Jira connecté, `fetch` avec l'en-tête `X-Atlassian-Token: no-check` :

1. Ticket de correction : `POST /rest/api/3/issue` (projet, type, titre, assigné, sprint, description provisoire ; le champ sprint, souvent `customfield_10020`, et son id se lisent sur le ticket revu), puis `POST /rest/api/3/issueLink` par ticket avec retours : `{ type: { name: "Relates" }, inwardIssue, outwardIssue }`.
2. Captures : injecter un `input type=file multiple` dans la page, le remplir avec l'outil d'envoi de fichiers du navigateur depuis `captures/`, puis `POST /rest/api/3/issue/KEY/attachments` en `FormData` (champ `file`). Pour un commentaire, les pièces jointes vont sur le ticket revu.
3. Id media de chaque pièce jointe : `fetch('/rest/api/3/attachment/content/{id}')` suit la redirection ; l'id est le segment `file/<uuid>` de `response.url`.
4. Contenu ADF : `PUT /rest/api/3/issue/KEY` (description) ou `POST /rest/api/3/issue/KEY/comment` (`{ body }`). Image : `mediaSingle` `{ width: 336, widthType: "pixel", layout: "center" }` (600 pour une capture seule) contenant `media` `{ type: "file", id, collection: "", width, height }`, dimensions de l'image en pixels.
5. Relire dans le navigateur : images chargées, cartes, liens, sprint, statut.

Ne jamais faire sortir d'un outil une URL signée, un cookie ou un jeton : n'en renvoyer que des comptes ou des statuts.
