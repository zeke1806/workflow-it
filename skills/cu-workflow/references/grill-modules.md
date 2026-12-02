# Grill modules

Suite facultative du grill de Matt Pocock, centrée sur les modules de CU Archi (services, services front, core, adapters) : leur interface publique et leurs liens. Elle part de la [carte](../../cu-carte/SKILL.md).

## Quand

Une fois le grill de base terminé, et avant `to-spec`, l'agent pose une seule question : continuer par un grill modules ? Si l'utilisateur refuse, ne pas insister et passer à la suite. Ne jamais le lancer sans accord.

## Déroulé

- D'abord la carte cible : modules, pages et components touchés, chacun `nouveau`, `modifié` ou `retiré`, avec leurs opérations publiques et leurs liens, tels qu'ils découlent du grill de base.
- Même style que le grill de Matt Pocock, avec une réponse recommandée à chaque question. Le plugin ne fixe pas le nombre de questions : c'est à l'utilisateur de le dire s'il en veut un.
- La numérotation continue celle du grill de base : si le grill s'est arrêté à la question 12, la première question modules est la 13. Jamais de retour à 1.
- Partir du contexte acquis pendant le grill de base et du code existant ; ne pas reposer ce qui est déjà tranché.
- Montrer la carte cible à jour quand une réponse la change.

## Sujets

Vocabulaire et règles : [services](../../cu-archi/references/services.md) et [front](../../cu-archi/references/front.md) de CU Archi, sans les recopier ici.

- Modules existants touchés et leur rôle.
- Nouveaux modules : faut-il en créer, ou la logique va-t-elle dans un module existant (une fonction va dans le module qui l'utilise) ?
- Contrats `*-types.ts` à créer ou modifier : opérations, entrées, sorties, erreurs nouvelles.
- Librairies externes et leurs adapters.
- Interconnexions : qui consomme qui, pur partagé (core, importé) ou non pur (injecté), endpoints entre front et API.
- Si interface : services-front, et ce que les pages et components du domaine reçoivent d'eux.

Hors sujet : le détail interne d'un module et le découpage en fichiers, que CU Archi tranche à la réalisation.

## Sortie

Aucun fichier en plus : les décisions s'ajoutent au contexte du grill et `to-spec` les reprend dans la spec, comme le reste, avec la carte cible. La carte y nomme les modules et les opérations, sans chemin de fichier.
