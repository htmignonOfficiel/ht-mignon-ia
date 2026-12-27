# HT Mignon AI — revue de sécurité et corrections

## Constat initial
Le projet Supabase `dimgknktdyvslxvrsvem` était actif. Les sept tables applicatives du schéma `public` avaient RLS activé, mais les rôles clients `anon` et `authenticated` détenaient des privilèges de table trop larges. La vérification PostgreSQL confirmait notamment que les deux rôles pouvaient appeler `TRUNCATE` sur ces tables. RLS ne filtre pas `TRUNCATE`.

## Correction appliquée
Migration Supabase : `tighten_public_table_grants` (version enregistrée le 27 décembre 2026).

- Révocation de tous les privilèges directs du rôle `anon` sur les sept tables privées.
- Révocation du privilège `TRUNCATE` pour le rôle `authenticated`.
- Mise à jour des privilèges par défaut du rôle `postgres` dans le schéma `public` pour éviter de réintroduire ces deux configurations sur les futures tables créées par ce rôle.
- Les permissions usuelles des utilisateurs connectés sont conservées ; les tests de lecture des privilèges confirment que `authenticated` garde `SELECT` et `INSERT` sur les tables concernées.

## Vérification après correction
La requête de contrôle PostgreSQL a confirmé, sur les sept tables :
- `anon` : aucun accès direct SELECT, INSERT ou TRUNCATE.
- `authenticated` : TRUNCATE refusé.
- `authenticated` : SELECT et INSERT conservés.

Les politiques RLS existantes restent en place. Les permissions plus fines continuent à être contrôlées par les politiques par table.

## Autres constats non corrigés
- Supabase signale que la protection contre les mots de passe compromis est désactivée. À activer dans les paramètres Auth du projet après vérification des impacts sur l'expérience d'inscription.
- Plusieurs clés étrangères n'ont pas d'index couvrant ; amélioration de performance à planifier.
- Un index est signalé comme inutilisé ; ne pas le supprimer sans mesurer son usage réel.
- Les tests RLS automatisés par table restent à ajouter.

## Limites de validation
Cette revue confirme les privilèges SQL et l'état des politiques via des requêtes en lecture seule. Elle ne remplace pas des tests fonctionnels avec deux comptes distincts, ni un test complet de l'interface.

## Déploiement multilingue
La fonction Edge `ai-chat` est passée en version 8 avec détection de langue et consignes de réponse en français, lingala, swahili, anglais, espagnol, portugais, arabe et autres langues maîtrisées par le modèle. `verify_jwt` reste activé. Les tests conversationnels en lingala doivent encore être réalisés avec une session utilisateur valide.
