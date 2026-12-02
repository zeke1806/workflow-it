# Suivi local des demandes

La spec est la demande de l'utilisateur. Son titre est `SCRUM-N : titre`, où `N` est l'horodatage à la minute `YYMMDDHHmm` (ex. `2610241735` pour le 24 octobre 2026 à 17:35), créé avec `date +%y%m%d%H%M` au moment du `to-spec`. Ne jamais renuméroter.

Une demande tient dans une seule spec, qui couvre tout le périmètre : données, modules, pages, components. Ce qui attend un autre travail non livré va dans son « Out of Scope », puis dans une nouvelle demande. Pas de notes ni de journal à côté : les décisions vont dans la spec, les écarts de réalisation dans le [rapport](rapport.md).

## Fichiers

- `.scratch/scrum-N/spec.md` : titre, `Status:`, `Jira: PROJ-123` si un ticket Jira est associé à la spec, `Design:` (lien ou chemin, jamais deviné) si un design existe, et contenu de `to-spec`. `Design:` peut aussi figurer dans un ticket, pour le design de ce ticket.
- `.scratch/scrum-N/issues/` : tickets générés au cadrage par `to-tickets`, au découpage et à la numérotation libres. Ils ne sont pas de nouvelles demandes SCRUM.
- `.scratch/scrum-N/correction-T/` : `spec.md` et `issues/` d'une correction avant merge (voir [correction](correction.md)). `T` = `date +%y%m%d%H%M`, ne jamais renuméroter. Ce ne sont pas de nouvelles demandes SCRUM.
- `.scratch/scrum-N/rapport/rapport.md` : [rapport](rapport.md) de livraison, écrit par l'agent.
- `.scratch/archive/AAAA-MM/scrum-N/` : specs [archivées](#archivage).
- `Status:` (`**Status:**` dans un ticket), sur la spec et chaque ticket : `ready-for-agent`, `claimed` pendant le travail, `resolved` une fois les critères validés. Le passage à `resolved` fait partie du commit de réalisation.

Ce que l'agent ne peut pas finir (parcours manuel, autre dépôt, accès qu'il n'a pas) n'est pas un ticket : section « À vérifier par toi » de la spec, reprise dans le rapport.

Pour une spec `SCRUM-N`, « publier au tracker » signifie écrire ces fichiers, sans issue ni label distant.

Cette règle ne s'applique pas à un ticket Jira métier, destiné à des humains : si l'utilisateur demande de le publier sur Jira, c'est permis (via son MCP Jira). Ce n'est pas une spec `SCRUM-N`.

## Archivage

Les specs terminées quittent la racine de `.scratch/` au fil des livraisons, ou sur demande.

- **Où** : `.scratch/archive/AAAA-MM/scrum-N/`, le mois venant de `N` (`2610241735` : `2026-10`).
- **Quoi** : les specs entièrement `resolved` (spec et tickets, `correction-T/` compris), déjà sur la branche de départ. Jamais la spec en cours de livraison, ni une spec dont la branche `claude/scrum-X` existe encore, locale ou distante.
- **Comment** : `git mv` du dossier, dans le commit de réalisation. Mettre à jour les liens et chemins qui mènent au dossier déplacé ou qui en partent.
- **Ne pas archiver, et le dire dans le rapport** : une spec sans horodatage, ou un `.scratch/` ignoré par Git. Un dossier qui contient des fichiers ignorés : `git mv` les emporte, vérifier qu'ils restent ignorés à leur nouvelle place.
- **Lecture** : l'agent ne lit ni ne fouille `.scratch/archive/` sauf demande.
- **Suppression** : les mois de plus de 6 mois se proposent dans le rapport, jamais supprimés sans l'accord de l'utilisateur. L'historique Git les garde.

## Commits

- Cadrage (spec, tickets, glossaire, ADR, intégrations visuelles) : aucun commit exigé. Non commité au lancement de la réalisation, il entre en entier dans le commit de réalisation.
- Correction avant merge : `SCRUM-N (correction) : problème`, commité par l'utilisateur sur `claude/scrum-N`, jamais conservé tel quel : squashé dans le commit de réalisation.
- Réalisation : `SCRUM-N : titre`, ou `SCRUM-N (PROJ-123) : titre` si un ticket Jira est associé à la spec, un seul commit sur `claude/scrum-N` ([workflow](../SKILL.md#workflow)). Le numéro vient de la ligne `Jira:` de la spec, sinon de la demande de réalisation de l'utilisateur ; l'agent ne l'invente ni ne le déduit jamais. Seul ce commit porte le numéro : le format de correction ne change pas.
