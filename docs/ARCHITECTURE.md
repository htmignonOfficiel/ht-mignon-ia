# HT Mignon AI — Architecture et plan de développement

## Décisions validées
- Nom : HT Mignon AI
- Interfaces visées : tableau de bord web indépendant, intégration dans l'écosystème HT Mignon, Android et WhatsApp.
- Budget : gratuit uniquement au départ.
- Autonomie : exécuter seulement les tâches préalablement autorisées ; demander une confirmation explicite pour les actions importantes.
- Langue initiale : français.
- Identité visuelle : bleu nuit, bleu électrique et or.

## Architecture cible
1. **Application web indépendante** : interface principale hébergée séparément, installable comme PWA.
2. **Intégration HT Mignon Official** : lien/entrée de navigation vers le tableau de bord et, si techniquement compatible, composant intégré. Le site musical en production ne sera pas modifié sans validation distincte.
3. **Application Android** : client Flutter utilisant les mêmes services sécurisés.
4. **WhatsApp** : intégration officielle uniquement après vérification des conditions, des frais et de l'éligibilité. Aucune automatisation non officielle de WhatsApp Web.
5. **Backend central** : Supabase Auth, base de données protégée par RLS et Edge Functions. Les secrets et clés privilégiées restent côté serveur.
6. **Moteur IA** : interface fournisseur interchangeable. Aucun fournisseur payant ne sera activé ; les offres gratuites seront vérifiées au moment de l'intégration. Pas de promesse d'IA cloud gratuite et illimitée.

## Règles de sécurité et d'autonomie
- Mode brouillon par défaut pour les publications, messages et modifications externes.
- Demander confirmation avant publication, envoi de message, suppression, connexion d'un compte, dépense ou changement irréversible.
- Ne jamais stocker de mot de passe de réseau social.
- Ne jamais exposer une clé secrète, une clé service_role ou un jeton fournisseur dans le code public.
- Journaliser les actions et leurs validations.
- Prévoir un bouton d'arrêt/désactivation des automatisations.
- N'utiliser que les API officielles et les autorisations accordées par le propriétaire.

## Phasage
- **Phase 0 — préparation** : branche de développement et documentation de l'architecture.
- **Phase 1 — interface** : audit de l'interface existante, tableau de bord web responsive, navigation et paramètres.
- **Phase 2 — cœur backend** : authentification, profils, conversations et règles RLS ; migrations testées avant activation.
- **Phase 3 — IA** : connecter un fournisseur compatible avec le budget, côté serveur uniquement.
- **Phase 4 — intégration HT Mignon** : entrée depuis le site musical sans modifier ni publier celui-ci sans accord.
- **Phase 5 — Android** : application Flutter connectée au même backend.
- **Phase 6 — WhatsApp** : étude de faisabilité, coût nul vérifié et intégration officielle si possible.

## État actuel
- Le dépôt existant `htmignonOfficiel/ht-mignon-ia` contient déjà une interface web/PWA et des fondations de gestion sociale.
- La branche `ai-foundation` est réservée au développement préparatoire.
- Ce document ne déploie rien et ne modifie pas la branche `main`.
- Les migrations et fonctions Supabase déjà présentes ne sont pas appliquées/déployées simplement parce qu'elles existent dans GitHub. Leur état doit être vérifié séparément avant toute activation.

## Critères de validation de la première version
- L'interface s'affiche correctement sur mobile et ordinateur.
- Les liens et commandes visibles fonctionnent.
- Aucun secret n'est présent dans le client.
- Les fonctions non encore connectées sont clairement signalées comme indisponibles, jamais simulées comme des actions réelles.
- Aucun contenu n'est publié ou envoyé sans confirmation explicite.
