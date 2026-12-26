# Tests

Tests unitaires et d'intégration, sans effet de bord (donc rapides). Les tests suivent la méthode de Matt Pocock (skill `tdd`) : un comportement à la fois, rouge puis vert.

## Organisation

- Une seule commande lance tous les tests du projet. Ils passent le même contrôle de types que le code.
- **Emplacement et nom** des fichiers de test : ceux du [profil](../SKILL.md#profils), sinon la convention du langage.
- Chaque fichier qui porte de la logique a ses propres tests, qui ne testent que son comportement.
- Pas de test pour un fichier sans logique : types seuls, réexport, styles, route qui ne fait que fournir service et bindings au container.
- Fixtures (mocks, données, préparation) : dans un fichier à part, à côté des tests, pour garder la mécanique hors des fichiers de tests. Partagées par plusieurs fichiers de test, elles montent dans leur plus proche dossier commun.
- Cas particuliers, règle par défaut à ajuster au jugement :
  - Assemblage de plusieurs modules (DI, routes HTTP) : tests du fichier qui assemble.
  - Module découpé en plusieurs fichiers : tests du fichier qui porte la logique ; si le comportement ne se teste que par le point d'entrée du module, tests de ce point d'entrée.
  - Stories rejouées : tests du component qu'elles montrent ; parcours : tests du container.
- Le test d'une correction avant merge ne crée pas de fichier : il va dans les tests du fichier corrigé, dans une section à part qui nomme la correction.
- Une demande purement documentaire se vérifie par relecture, pas par des tests qui assertent du texte.

## Écriture

- Un concept par test, avec la même exigence de lisibilité que le code. Toute fonctionnalité a ses tests ; couverture élevée avant livraison ou refactor.
- Intitulés en français et parlants. Les termes techniques restent en anglais (`mock`, `fixture`, `service`, `status`).
- Un sujet qui porte des règles métier les décrit en langage métier, sans détail technique dans les intitulés, lisible par un non-technicien en relecture.

## Tests UI

Ils donnent à l'IA un retour sur l'affichage et les parcours, sans navigateur ni appareil : rendu simulé en mémoire. Même écriture et même isolation que les autres tests.

- **Components** : rejoués par leurs [stories](front.md#catalogue) ; le test vérifie ce qu'elles rendent (rôles, textes) et les callbacks appelés.
- **Containers** : rendus tels quels, avec les services construits par la DI sur des implémentations mockées et des bindings mockés (navigation comprise), sans routeur ; ils portent les parcours d'une page.
- **Un parcours par scénario de la spec** (parcours utilisateur, cas d'erreur compris) : l'IA les écrit d'office avec le front, sans attendre de demande.
- **Pages** : une route qui ne fait que fournir service et bindings au container n'a pas de test ; une route qui valide des paramètres d'URL se teste dans un routeur en mémoire.
- **Interactions** : celles d'un vrai utilisateur. Éléments cherchés par rôle accessible ou libellé, jamais par détail de style.
- Les tests UI sont l'outil de travail de l'IA sur l'interface : elle écrit tous ceux qui l'aident à vérifier ce qu'elle livre (états, interactions, cas d'erreur, accessibilité par rôles et libellés), en plus des parcours.

## Isolation

- Aucun effet de bord : pas de réseau, de serveur, de fichier, de base réelle (même en mémoire), d'horloge réelle.
- Tout est mocké derrière les contrats. On teste surtout les services, construits par la DI avec des implémentations mock : c'est la raison d'être de l'injection.
- Les services purs du core (`core`) ne sont jamais mockés : le test les exécute réellement. Un module non pur du core (horloge, aléa, identifiants…) est injecté par la DI de l'app, donc mocké comme les autres.
- Exception : l'implémentation d'un adapter de librairie pure (dates, par exemple) peut avoir un test de contrat qui l'exécute réellement. Un adapter à effet (base, réseau, fichier) reste mocké.
- Tests unitaires et d'intégration (plusieurs vrais modules assemblés en mémoire) uniquement. Jamais d'end-to-end, de navigateur ni d'appareil réel. Un rendu simulé en mémoire est autorisé.
- Déterministes : pas de dépendance à l'ordre, pas d'état partagé entre suites, pas d'attente chronométrée.
- Les contrôles manuels sur l'application réelle se consignent à part et ne sont pas présentés comme des tests.
