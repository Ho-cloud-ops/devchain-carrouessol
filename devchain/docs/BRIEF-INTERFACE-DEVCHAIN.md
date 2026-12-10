# Brief d'interface — DevChain

## Objectif

Faire évoluer l'interface existante de DevChain vers une expérience soignée, lisible et cohérente, en s'inspirant de l'esthétique sombre, cinématique et vitrée du brief Aura. Il s'agit d'améliorer une application blockchain fonctionnelle, pas de la transformer en service SaaS de messagerie.

## Contexte du projet

DevChain permet aux développeurs de déposer des projets dans une blockchain et de vérifier leur intégrité. L'application comprend :

- une inscription et une connexion ;
- un accueil qui présente le bloc genesis et les projets sous forme de sélecteur ;
- un tableau de bord avec statistiques, état des nœuds et projets ;
- le dépôt de projets et de fichiers, avec minage ;
- un explorateur de blocs ;
- le détail d'un projet, l'aperçu et le téléchargement de fichiers ou d'une archive ZIP avec preuve ;
- la vérification des blocs, des fichiers et de la racine de Merkle ;
- un thème clair/sombre et la prise en charge d'un réseau de nœuds.

## Contraintes techniques — à respecter

- Conserver Node.js 18+ et l'architecture actuelle.
- L'interface est dans `public/index.html` et utilise HTML, CSS et JavaScript natifs.
- Ne pas migrer vers React, TypeScript, Vite ou Tailwind.
- Ne pas ajouter Supabase, de backend externe ni de dépendance sans nécessité démontrée.
- Conserver les routes et formats de l'API existante, l'authentification, les contrôles d'accès et les comportements actuels.
- Ne jamais exécuter les fichiers déposés. Conserver les règles de sécurité et les téléchargements en pièce jointe.
- Réutiliser les icônes SVG, les variables CSS, les composants et les conventions déjà présents dans `public/index.html`.
- Garder l'interface en français et les termes techniques déjà employés dans le projet (bloc, hash, nonce, racine de Merkle).
- Faire des changements ciblés ; ne pas réécrire les fonctions métier pour des raisons purement visuelles.

## Direction visuelle

- Donner à l'application une apparence premium et technique : surfaces sombres, contrastes nets, transparences et flous modérés, filets discrets et accents lumineux.
- Réutiliser les couleurs et variables existantes afin de conserver les thèmes clair et sombre.
- Utiliser des dégradés et des effets de matière avec parcimonie, surtout pour mettre en valeur les blocs, l'état de synchronisation et les actions principales.
- Préférer des fonds CSS légers à une vidéo distante en lecture automatique. Ne pas ajouter de ressource externe obligatoire.
- Préserver les animations existantes lorsqu'elles aident à comprendre une transition. Respecter `prefers-reduced-motion`.
- Soigner les tailles de texte, les espacements et les contrastes ; aucun libellé, bouton ou indicateur ne doit se chevaucher, y compris en paysage et sur petits écrans.

## Parcours et sections à préserver

### 1. Inscription et connexion

Garder les formulaires et leurs validations, les états d'erreur, le basculement clair/sombre et l'accès au compte. Donner la priorité à la lisibilité et à une utilisation clavier confortable. Ne pas ajouter de connexion Apple ni de promesse de téléchargement d'application.

### 2. Accueil — sélecteur de blocs et de projets

Préserver le sélecteur existant : le bloc genesis reste toujours le premier, suivi des projets ou blocs dans l'ordre de la chaîne. Conserver les commandes précédent/suivant, les détails du bloc, l'explorateur, la vérification et le dépôt.

Le bloc central peut rester l'élément visuel principal. Les commandes et la barre d'état du réseau doivent toutefois rester distinctes, alignées et utilisables à toutes les tailles d'écran. Prévoir explicitement les formats paysage courts, et pas uniquement les téléphones en portrait.

Les détails d'un bloc doivent continuer à exposer les données réellement disponibles : index, propriétaire si pertinent, date, hash, hash précédent, nonce, cible, racine de Merkle et état de validation.

### 3. Tableau de bord

Présenter clairement :

- les statistiques de la chaîne ;
- l'état du nœud local et de ses pairs, lorsque l'API le fournit ;
- les projets de l'utilisateur et leur accès à la page de détail ;
- les actions « Déposer un projet », « Explorateur » et « Vérifier ».

Ne pas afficher de données fictives ni d'indicateurs de réseau si l'API n'a pas fourni ces données. Garder des états de chargement, d'erreur et de liste vide compréhensibles.

### 4. Dépôt d'un projet

Conserver le formulaire existant (nom, description, version, catégorie et fichiers), la sélection ou le glisser-déposer des fichiers et la progression du minage. Expliquer le traitement avec des informations exactes : calcul des empreintes SHA-256, racine de Merkle, minage puis ajout du bloc.

À la réussite, présenter le numéro du bloc et les résultats effectivement renvoyés par le serveur. Les erreurs de validation ou de dépôt doivent rester visibles et ne pas être transformées en faux succès.

### 5. Détail et intégrité d'un projet

Préserver l'arborescence des fichiers, l'aperçu des fichiers texte, le téléchargement individuel et l'archive ZIP avec `DEVCHAIN-PROOF.json`. Distinguer visuellement les contrôles réussis et échoués pour le bloc, la chaîne, les fichiers et la racine de Merkle.

Respecter les limites d'aperçu et les droits du propriétaire. Ne jamais interpréter ou exécuter le contenu déposé dans le navigateur.

### 6. Explorateur de blocs

Garder la chaîne consultable et la validation de chaque bloc. Rendre les relations entre blocs, les hashes et les erreurs faciles à comprendre sans masquer les valeurs techniques. Prévoir une présentation adaptée aux petits écrans.

## Comportements transverses

- Toutes les actions existantes doivent continuer à fonctionner avec l'API DevChain.
- Les boutons doivent avoir des libellés explicites, des états de survol/focus visibles et une zone tactile suffisante.
- Les mises en page doivent éviter les chevauchements à toute largeur, notamment entre les commandes de l'accueil et l'état du réseau.
- Les couleurs ne doivent pas être le seul moyen de différencier succès, erreur et synchronisation.
- Garder l'interface utilisable au clavier et ajouter des noms accessibles aux boutons uniquement iconographiques.
- Ne pas inventer de tarifs, témoignages, entreprises clientes, offres commerciales, fonctionnalités IA ou applications mobiles.

## Hors périmètre

Supprimer du brief Aura et ne pas implémenter :

- le produit de messagerie « Aura », sa boîte de réception, ses messages et son triage IA ;
- la barre de menus macOS, les logos Apple et les boutons de téléchargement d'application ;
- les offres Free/Standard/Pro, tarifs, abonnement annuel et appel commercial ;
- les témoignages, le logo cloud d'entreprises et les affirmations marketing non vérifiables ;
- Supabase, une nouvelle architecture React/Vite/Tailwind et toute vidéo CloudFront distante ;
- les libellés, exemples ou données de démonstration propres au produit Aura.

## Validation attendue

- Vérifier manuellement l'accueil, le tableau de bord, le dépôt, le détail d'un projet et l'explorateur.
- Tester les thèmes clair et sombre, le clavier, la réduction des animations et les formats téléphone, tablette, paysage court et bureau.
- Vérifier particulièrement qu'aucun bouton ni indicateur du réseau ne se superpose sur l'accueil.
- Exécuter `npm test` et confirmer que les fonctions blockchain, projets et réseau restent inchangées.
