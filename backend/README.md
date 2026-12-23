# HT Mignon AI — Social Manager backend

This folder defines the next backend step for the GitHub Pages application.

## What is ready
- The public PWA has a Social Manager interface and an owner-approval policy.
- The Metricool workspace currently reports connected network identities in the connected account: Facebook, Instagram, Pinterest, TikTok and YouTube.
- The SQL migration in `migrations/001_social_manager.sql` defines owner-scoped drafts, approval history and an audit log with Row Level Security.

## What is not active yet
GitHub Pages is static hosting. It cannot safely store OAuth refresh tokens, run scheduled jobs while the browser is closed, or publish on its own. This migration is only a database foundation; it has not been applied to a Supabase project and does not connect or publish to any social network.

## Secure activation sequence
1. Create a Supabase project and keep its URL and anon key for the public app only.
2. Apply the SQL migration in the Supabase SQL Editor.
3. Enable email authentication and create the owner's account.
4. Deploy server-side Edge Functions for OAuth callbacks, encrypted token storage, approval, scheduling and publishing.
5. Register each platform's official OAuth app and request the minimum scopes. Use official APIs/approved providers only.
6. Configure secrets in Supabase Edge Function secrets — never in `index.html`, GitHub Pages, or a public repository.
7. Test with draft-only mode. Then test one approved post on a private/test account.

## Approval contract
A publish job must be rejected unless:
- the authenticated owner approved the exact current content version;
- the approval includes the exact target networks;
- the scheduled time is valid;
- no later edit invalidated the approval;
- the provider token is valid and belongs to the owner;
- the action is present in the audit log.

No autonomous DMs, comments, follows, deletion, paid promotion or spending are enabled by default. Each needs a separate explicit permission and confirmation.

## Metricool
The user can connect accounts in the Metricool browser interface. The PWA must not ask for social passwords. Metricool connection management is available at:
https://app.metricool.com/brands/connections?blogId=7072390

The connected brand's provider availability and plan limitations must be checked before scheduling. Do not claim all social networks are supported.
