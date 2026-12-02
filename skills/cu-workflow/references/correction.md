# Correction avant merge

Cas : le livrable `claude/scrum-N` (un commit de réalisation) n'est pas encore mergé et l'utilisateur a des retours. Après merge, une correction est une nouvelle demande. Formats de commit : [suivi](suivi-local.md#commits).

Deux voies : la correction cadrée (une spec de correction, ci-dessous), et la [correction directe](#correction-directe) pour un petit retour.

## Cadrage (utilisateur)

Grill, `to-spec`, `to-tickets` dans `.scratch/scrum-N/correction-T/` (`spec.md`, `issues/`), `T` créé avec `date +%y%m%d%H%M`. L'utilisateur fait un commit de correction sur `claude/scrum-N`, qui ne contient que `.scratch/scrum-N/correction-T/`. Plusieurs commits peuvent s'empiler avant de lancer l'agent.

## Gabarit de `spec.md`

```markdown
# SCRUM-N (correction) : problème constaté

Status: ready-for-agent

## Constat
Observé vs attendu.

## Reproduction
Étapes minimales ou test qui échoue.

## Correction attendue
Comportement cible, sans imposer l'implémentation.

## Critères de validation
- [ ] Le constat ne se reproduit plus
- [ ] Non-régression couverte par un test
- [ ] La spec `SCRUM-N` reste valide

## Hors périmètre
Ce qui devient une nouvelle demande.
```

## Réalisation (agent)

1. Sur `claude/scrum-N`, lister les commits au-dessus du commit de réalisation (celui dont le message est `SCRUM-N : titre` ou `SCRUM-N (PROJ-123) : titre`) : tous doivent être des commits de correction. Aucun, ou autre chose : s'arrêter et le dire.
2. Pour chaque `correction-T/`, dans l'ordre : `implement-spec` en une seule fois, sans question de cadrage (`cu-archi`, arrêt en cas de blocage comme à la réalisation), puis `Status: resolved` dans `spec.md` et chaque ticket de `issues/`. Spec ou tickets manquants : s'arrêter et renvoyer au cadrage. Le test de non-régression suit l'organisation des tests de CU Archi, quand le projet l'adopte.
3. Livraison : ramener la branche à un seul commit de réalisation (message inchangé) contenant le code et les `correction-T/` complets, `spec.md` et `issues/`, par exemple `git reset --soft <commit de réalisation>` puis `git commit --amend --no-edit`. Avant ce commit, faire le [contrôle visuel](controle-visuel.md) si le rendu change, lancer les vérifications ([livraison](livraison.md)), réécrire le [rapport](rapport.md) et vérifier `git diff --cached --stat` et les chemins indexés ([artefacts](artefacts.md)).
4. S'arrêter au commit et proposer les [suites](livraison.md#suites). Si la branche est déjà poussée, pousser se fait avec `git push --force-with-lease origin claude/scrum-N` : la PR reste la même. Ce push forcé ne vaut que pour cette branche. Sinon, push normal.
5. Un nouveau retour repart du même flux : les `correction-T/` précédents restent dans le commit.

## Correction directe

Sur demande explicite de corriger directement, sans spec, si le retour est petit et reste dans le périmètre de `SCRUM-N`. Un retour qui change un contrat public, une migration ou le périmètre demande une spec de correction : le dire et s'arrêter.

1. Sur `claude/scrum-N`, sans commit de correction en attente au-dessus du commit de réalisation : corriger selon `cu-archi`, avec un test de non-régression (même organisation qu'une correction cadrée).
2. Contrôle visuel si le rendu change, vérifications et rapport réécrit, comme pour une correction cadrée.
3. `git commit --amend --no-edit`, puis proposer les [suites](livraison.md#suites), comme à l'étape 4 ci-dessus.
