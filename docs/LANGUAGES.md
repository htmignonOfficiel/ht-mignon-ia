# HT Mignon AI — prise en charge multilingue

## Comportement attendu
- Détecter la langue du dernier message et répondre dans cette langue par défaut.
- Prendre en charge le français, le lingala (Lingála), le swahili, l'anglais, l'espagnol, le portugais, l'arabe et toute autre langue réellement maîtrisée par le modèle connecté.
- Respecter une demande explicite de changement de langue.
- Suivre naturellement les messages qui mélangent le français et le lingala.
- Traduire et expliquer des expressions sans inventer une certitude lorsque la formulation est ambiguë.
- Préserver les noms propres, noms d'artistes et titres de chansons.

## Limites honnêtes
La consigne multilingue est ajoutée au prompt système de la fonction `ai-chat`. Elle ne garantit pas à elle seule une qualité parfaite : les performances dépendent du modèle réellement servi par OpenRouter, de sa disponibilité et de ses capacités en lingala. Le modèle est fixé sur `openrouter/free` pour respecter le budget gratuit : aucune variable d'environnement ne peut sélectionner un modèle payant. OpenRouter annonce 50 requêtes gratuites par jour pour un compte sans achat de crédits ; nous n'achèterons pas de crédits. La disponibilité et la qualité du modèle choisi automatiquement peuvent varier.

## Tests fonctionnels à effectuer avec un compte connecté
1. Envoyer « Bonjour, comment peux-tu m'aider ? » → réponse en français.
2. Envoyer « Mbote, ozali malamu ? » → réponse en lingala.
3. Envoyer « Nakomi na problème na application na ngai, aide ngai » → réponse naturelle en français/lingala, sans ignorer l'une des langues.
4. Envoyer « Please explain how to create a website » → réponse en anglais.
5. Demander « Traduis cette phrase en swahili » → traduction en swahili.
6. Demander explicitement « Réponds désormais en français » après une conversation en lingala → réponse en français.

## État de réalisation
- Instructions multilingues ajoutées à `supabase/functions/ai-chat/index.ts` sur la branche `ai-foundation`.
- Déployé sur Supabase dans la fonction `ai-chat`, version 8, avec vérification JWT toujours activée.
- Source de la fonction déployée synchronisée dans la branche `ai-foundation`.
- Vérification de lecture après déploiement : prompt multilingue et mention du lingala présents.
- Tests conversationnels réels en lingala et dans les autres langues encore à effectuer avec une session utilisateur connectée ; la qualité dépend du modèle gratuit effectivement sélectionné.
