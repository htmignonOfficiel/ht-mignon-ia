# HT Mignon AI — Audit technique initial

Audit effectué en lecture seule sur la branche `main`, le 27 décembre 2026.

## Éléments déjà présents
- `index.html` : interface web responsive de studio créatif, compte, projets, studios, recherche, assistant et gestion sociale.
- `manifest.webmanifest` et `sw.js` : fondations PWA.
- `supabase/functions/ai-chat/index.ts` : fonction Edge qui authentifie l'utilisateur, vérifie la propriété du fil de discussion, charge un historique limité, appelle OpenRouter et enregistre les messages.
- `supabase/functions/owner-approve/index.ts` : fonction de validation propriétaire décrite dans le README backend.
- `backend/migrations/` : deux migrations de base de données sont référencées par le README.
- `supabase/config.toml` : vérification JWT activée pour `owner-approve`.

## Ce qui n'est pas confirmé par le dépôt seul
- L'état réel du projet Supabase distant.
- Si les migrations ont été appliquées.
- Si les Edge Functions sont déployées et accessibles.
- Si les secrets fournisseur sont configurés.
- Si le fournisseur IA répond actuellement et si le modèle choisi reste gratuit.
- Si l'application est bien installable sur les appareils cibles.
- Si une intégration WhatsApp officielle est disponible sans frais dans le contexte du propriétaire.

## Points à vérifier avant toute activation
1. Vérifier les migrations et politiques RLS ; ne pas supposer qu'un fichier SQL a été exécuté.
2. Vérifier la configuration des fonctions et des secrets côté serveur ; ne jamais demander ni exposer les secrets.
3. Tester l'authentification et l'accès inter-comptes (un utilisateur ne doit jamais lire les conversations/projets d'un autre).
4. Ajouter/valider une limitation de débit et une gestion des erreurs fournisseur pour éviter les abus et coûts inattendus.
5. Restreindre CORS aux origines autorisées avant une mise en production.
6. Confirmer les limites et tarifs du modèle OpenRouter/free au moment du test ; une route gratuite n'est ni garantie ni illimitée.
7. Vérifier les règles d'approbation pour toute publication ou action externe.
8. Garder WhatsApp en attente jusqu'à validation de l'API officielle, de l'éligibilité et du coût total.

## Décision
Ne pas réécrire l'application existante et ne pas créer un second moteur IA inutilement. Faire évoluer le cœur existant, après vérification de sécurité et du déploiement, afin que le web indépendant, le site HT Mignon, Android et WhatsApp puissent partager une même API sécurisée.

Aucune donnée distante n'a été modifiée par cet audit. Aucune fonction n'a été déployée et aucune publication n'a été faite.
