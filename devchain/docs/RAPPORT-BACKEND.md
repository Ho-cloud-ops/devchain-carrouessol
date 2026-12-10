# Rapport d'audit du backend DevChain

Date : 10 décembre 2026 — méthode : lecture du code (`blockchain.js`, `server.js`, `projects.js`) + tests pratiques (`node scripts/audit.js`) + 23 tests automatisés existants (tous passent).

## Verdict

Le **cœur cryptographique est correct** : c'est une vraie blockchain à preuve de travail, avec chaînage par hash, validation complète, règle de la chaîne la plus longue et synchronisation entre nœuds. En revanche, les mécanismes qui rendent une blockchain **fiable sans autorité centrale** (signatures, contrôle des blocs reçus, difficulté réaliste, réplication des données) sont absents. Aujourd'hui c'est un excellent prototype pédagogique, pas un réseau sûr.

## 1. Ce qui fonctionne (testé)

| Test | Résultat |
|---|---|
| Chaîne de 4 blocs minés et validée | OK |
| Modification d'une donnée détectée | OK |
| Bloc modifié puis re-miné : les blocs suivants cassent (previousHash) | OK |
| Un nœud adopte la chaîne valide plus longue d'un voisin | OK |
| Fork de même longueur : le nœud garde la sienne | OK |
| Chaîne locale falsifiée réparée depuis un voisin (test réseau) | OK |
| Hash SHA-256 de chaque fichier + racine de Merkle vérifiés | OK |
| Mots de passe hachés avec scrypt + sel, jetons signés HMAC | OK |
| Accès aux fichiers confiné au projet (anti Path Traversal), propriétaire seul | OK |

## 2. Problèmes trouvés

### Critiques (à corriger en premier)
1. **Aucune signature numérique.** Le champ `owner` est du simple texte. Test réel : un `POST /api/peer/block` sans aucune authentification, avec `owner: "victime"`, est **accepté** (`status: added`). N'importe qui peut inscrire un faux projet au nom de quelqu'un.
2. **Contenu des blocs reçus jamais contrôlé.** Un bloc de 5 Mo sans structure est accepté par un voisin : on peut gonfler ou polluer la chaîne.
3. **Difficulté trop faible et fixe.** Difficulté 3 = environ 5 ms par bloc ; 5 = environ 1,8 s. Réécrire tout l'historique (test 4) est faisable en une seconde. Pas d'ajustement de difficulté, et le consensus compare la longueur, pas le travail cumulé.
4. **Les fichiers ne sont pas répliqués.** Seuls les hash sont dans la chaîne : si le nœud qui a reçu les fichiers disparaît, le projet est perdu (la preuve reste, pas le contenu).

### Importants
5. **Hash du bloc ambigu** : `index + timestamp + JSON + previousHash + nonce` est concaténé sans séparateur. Test réel : (index 1, ts « 23 ») et (index 12, ts « 3 ») donnent le même hash. L'ordre des clés JSON change aussi le hash.
6. **Dates non contrôlées** : des blocs datés de 1970 puis de 2099 sont acceptés.
7. **Le minage bloque le serveur** (calcul synchrone) : à difficulté 5, tout le nœud est figé près de 2 s.
8. **Sauvegarde non atomique** : `chain.json` et `users.json` sont réécrits en entier ; un arrêt en plein écriture peut les corrompre.
9. **Pas de transactions ni de mineurs** : le serveur crée directement les blocs. Dans une vraie blockchain, l'utilisateur signe une transaction, un mempool la stocke, des mineurs la minent et sont récompensés.
10. **Réseau minimal** : pairs fixés à la main, pas de découverte, pas de limitation de débit, branches orphelines non conservées.

### Mineurs
11. Pas de limite de tentatives de connexion, pas de vérification d'e-mail, jeton de 24 h non révocable.
12. Racine de Merkle : duplication du dernier élément (variante connue de Bitcoin, CVE-2012-2459).
13. `GET /api/chain` renvoie toute la chaîne en une fois (pas de pagination).

## 3. Ce qui manque pour une vraie blockchain

Par ordre de priorité :
1. **Signatures** (Ed25519 ou ECDSA) : une paire de clés par développeur, le bloc est signé, chaque nœud vérifie la signature à la réception.
2. **Validation de schéma et de taille** de chaque bloc reçu, plus contrôle des dates (pas dans le futur, croissantes).
3. **Hash canonique** : sérialisation JSON triée + séparateurs. Attention : cela change le genesis, donc un nouveau réseau.
4. **Minage dans un `worker_thread`** et **sauvegarde atomique** (fichier temporaire puis renommage).
5. **Réplication des fichiers** entre nœuds (récupération par SHA-256) ou stockage décentralisé type IPFS.
6. **Difficulté ajustable** et consensus sur le **travail cumulé**.
7. **Transactions + mempool + mineurs** avec récompense, découverte de pairs, gestion des forks.

## 4. Reproduire les tests
```
node scripts/audit.js     # 12 vérifications sur la chaîne
npm test                  # 23 tests automatisés
```
