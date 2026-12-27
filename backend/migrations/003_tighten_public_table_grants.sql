-- Security hardening for the seven private HT Mignon AI application tables.
-- RLS policies remain the row-level authorization layer for signed-in users.
-- Anonymous clients receive no direct table privileges.
REVOKE ALL PRIVILEGES ON TABLE
  public.social_workspaces,
  public.social_drafts,
  public.social_approvals,
  public.social_audit_log,
  public.ht_projects,
  public.ai_threads,
  public.ai_messages
FROM anon;

-- TRUNCATE bypasses row-level security, so client roles must not hold it.
REVOKE TRUNCATE ON TABLE
  public.social_workspaces,
  public.social_drafts,
  public.social_approvals,
  public.social_audit_log,
  public.ht_projects,
  public.ai_threads,
  public.ai_messages
FROM authenticated;

-- Keep future public tables created by postgres from inheriting broad client grants.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE TRUNCATE ON TABLES FROM authenticated;
