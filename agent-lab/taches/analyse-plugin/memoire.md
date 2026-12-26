# Mémoire : analyse-plugin

Une ligne par idée : `date | type | statut | titre court | fichiers`.
Type : `consolidation` ou `amelioration`. Statut : `proposee`, `appliquee`, `refusee`.
L'agent passe `proposee` à `appliquee` quand il le constate dans le repo. `refusee` : décision de l'utilisateur, à garder toujours. Limite dépassée : retirer les `appliquee` les plus anciennes.
