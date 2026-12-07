# Livraison

Ces règles ne valent qu'à la fin, une fois le travail des skills Matt Pocock terminé (implémentation et revue). Pendant le travail, leurs branches, worktrees, branche d'intégration et commits sont libres ; seul le livrable compte.

Livrable : une branche `claude/scrum-N`, un commit de réalisation au [format](suivi-local.md#commits) (nom de la spec et titre de la spec), avec son [rapport](rapport.md) et, s'il y en a, les [archives](suivi-local.md#archivage) du moment. Rien d'autre. La livraison s'arrête au commit : pousser ou intégrer se fait sur réponse de l'utilisateur ([suites](#suites)).

1. Créer `claude/scrum-N` depuis la branche de départ (`HEAD` au lancement de la réalisation) et y ramener le résultat final de la branche d'intégration, par exemple `git merge --squash <branche finale>`, sans commiter encore.
2. Si l'interface change, faire le [contrôle visuel](controle-visuel.md) et corriger.
3. Lancer les vérifications du projet (son `CLAUDE.md`) avant le `git commit` et les corriger, plus `build-storybook` si des stories ou des components ont changé.
4. [Archiver](suivi-local.md#archivage) les specs déjà intégrées, puis écrire le [rapport](rapport.md).
5. Vérifier le diff indexé selon [artefacts](artefacts.md).
6. Commiter : un seul commit, qui contient le code, tout le cadrage non commité au lancement, `Status: resolved` sur la spec et chaque ticket, le rapport, et les dossiers `correction-T/` s'il y en a. Aucun `Status` de `.scratch/scrum-N/` ne reste `ready-for-agent` ou `claimed`.
7. Nettoyer : supprimer tous les worktrees (`git worktree remove --force`, puis `git worktree prune`), la branche d'intégration et toute autre branche créée pendant le travail. Vérifier `git worktree list` et `git branch` : ne restent que `claude/scrum-N` et les branches déjà présentes sans lien avec le travail.
8. Si la branche de départ a avancé, rebaser `claude/scrum-N` dessus (jamais de merge, voir [historique linéaire](../SKILL.md#historique-linéaire)) et relancer les vérifications.

## Suites

Donner le verdict et le lien du rapport, puis proposer les suites par une question à choix (boutons si l'outil existe, sinon en texte) : pousser et ouvrir une PR ; intégrer dans la branche de départ ; ne rien pousser. Ne rien faire sans réponse ou demande explicite de l'utilisateur. Seul l'utilisateur décide d'intégrer.

- **Pousser** : uniquement `claude/scrum-N`, par son nom et extraite (`git push -u origin claude/scrum-N`), et ouvrir une PR vers la branche de départ, sans jamais y toucher. La PR se merge ensuite en rebase seul (`gh pr merge --rebase`). Si la PR ne peut pas être ouverte (`gh` absent ou non connecté), le dire et donner le lien de création. Le hook du plugin (`hooks/verify.mjs`) relance les vérifications au `git push` de `claude/scrum-*`, sans `build-storybook`, dans le dossier où la branche est extraite, et bloque le push en cas d'échec, de dépassement du budget ou de modifications non commitées : les corriger, ne pas contourner. Le push se lance seul, sans commit, amend, rebase ou reset dans la même commande.
- **Intégrer** : `claude/scrum-N` à jour sur la branche de départ et vérifiée (le hook ne contrôle pas ce chemin : relancer les vérifications si la branche a changé depuis), puis fast-forward de la branche de départ (`git merge --ff-only claude/scrum-N`), push de cette branche, et suppression de `claude/scrum-N`, locale et distante si elle existe. Push refusé (branche protégée, distante en avance…) : le dire, ne pas contourner ni forcer, et garder `claude/scrum-N`.

Après merge, une correction ouvre une nouvelle demande.
