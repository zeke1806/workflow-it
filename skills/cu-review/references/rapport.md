# Rapport

## Dossier

`.scratch/review-scrum-N/` à la racine du projet, N étant le numéro Jira du ticket (`review-scrum-52`), ou l'horodatage d'une demande sans ticket (`review-2612261103`) :

- `rapport.md` : le rapport ;
- `captures/` : les images, nommées `<identifiant>-<écran>-app.png` et `<identifiant>-<écran>-maquette.png`.

Le dossier n'est jamais commité. Le vérifier avec `git check-ignore` ; s'il n'est pas ignoré, ajouter `.scratch/review-*/` à `.git/info/exclude`, sans toucher au `.gitignore` du projet. Une nouvelle review du même ticket remplace le rapport.

## Structure

Aller droit au but : quelques lignes par cas, aucun paragraphe d'explication.

1. **En-tête** : ticket (lien), PR ou branche et commit testés, date, données employées (`.env`, seeds, fournies, mockées), modifications temporaires du code s'il y en a eu.
2. **À corriger** : en haut, la liste de tous les KO, revue de code, architecture et tests réunis, chacun en une ligne avec un lien vers sa section. Sans KO, « Rien à corriger ».
3. **Revue de code** : un `###` par finding, KO d'abord. Niveau (Important, Mineur, Existant, À arbitrer), `fichier:ligne`, défaut, scénario d'échec, confirmation (reproduit, sur lecture du code). Un finding écarté reste, marqué « Écarté » avec la raison.
4. **Architecture et qualité** : d'abord la vérification du projet, une ligne par commande (OK, ou KO avec l'erreur). Puis un `###` par écart à CU Archi ou aux règles du plugin, KO d'abord : règle enfreinte avec son lien (`cu-archi/references/services.md#adapters`), `fichier:ligne`, ce qui est fait, ce qui est attendu. Sans écart, « Conforme à CU Archi ».
5. **Tests** : un `###` par identifiant du ticket, titré par l'identifiant et le libellé du ticket (`### TA01 : connexion avec un mot de passe erroné`), dans l'ordre du ticket, KO d'abord.
6. **Écarts visuels** : un `###` par écran, avec les écarts mesurés et le tableau « Application actuelle » | « Maquette / design system ».
7. **Hors de ce ticket** : écarts vus dans le code non touché et constats hors périmètre.

## Cas de test

```markdown
### TA03 : mot de passe sans majuscule

Contexte : à l'inscription patient, saisir « motdepasse1 » puis valider.
Résultat : KO, aucune erreur affichée, le compte est créé.
Preuve : ![](captures/TA03-inscription-app.png)
```

- **Contexte** : une phrase, ce qui a été fait, avec un petit exemple (données, valeurs, compte).
- **Résultat** : OK ou KO, puis ce qui a été observé si c'est KO ou si l'attendu n'est pas évident. « Non testé » avec la raison et les alternatives essayées si rien ne le permet. Mentionner un mock ou une modification temporaire du code quand le cas en dépend : ce qui a été contourné, et où.
- **Preuve** : capture encadrée de rouge, réponse API (statut et extrait du corps) ou mesure. Obligatoire pour un KO.
