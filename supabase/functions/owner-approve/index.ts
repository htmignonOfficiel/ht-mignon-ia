// HT Mignon AI — owner approval endpoint
// Deploy as: supabase/functions/owner-approve/index.ts
// Required Edge Function secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// Invoke with the signed-in user's Supabase access token. Never expose service role key.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return reply({ error: "Authentication required" }, 401);

    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return reply({ error: "Server is not configured" }, 500);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const token = authHeader.slice("Bearer ".length);
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return reply({ error: "Invalid session" }, 401);
    const ownerId = authData.user.id;

    const payload = await req.json();
    const draftId = String(payload.draft_id ?? "");
    const expectedVersion = Number(payload.content_version);
    const decision = payload.decision;
    const note = typeof payload.note === "string" ? payload.note.slice(0, 1000) : null;

    if (!draftId || !Number.isInteger(expectedVersion) || !["approved", "rejected"].includes(decision)) {
      return reply({ error: "Invalid approval request" }, 400);
    }

    const { data: draft, error: draftError } = await admin
      .from("social_drafts")
      .select("id, workspace_id, approval_version, status")
      .eq("id", draftId)
      .maybeSingle();
    if (draftError || !draft) return reply({ error: "Draft not found" }, 404);

    const { data: workspace, error: workspaceError } = await admin
      .from("social_workspaces")
      .select("id")
      .eq("id", draft.workspace_id)
      .eq("owner_id", ownerId)
      .maybeSingle();
    if (workspaceError || !workspace) return reply({ error: "Owner access denied" }, 403);
    if (draft.approval_version !== expectedVersion) {
      return reply({ error: "This draft changed. Review the latest version before approving." }, 409);
    }
    if (!["draft", "pending_approval"].includes(draft.status)) {
      return reply({ error: "This draft is not awaiting a decision" }, 409);
    }

    const now = new Date().toISOString();
    const nextStatus = decision === "approved" ? "approved" : "rejected";
    const { data: updated, error: updateError } = await admin
      .from("social_drafts")
      .update({
        status: nextStatus,
        approved_by: decision === "approved" ? ownerId : null,
        approved_at: decision === "approved" ? now : null,
        updated_at: now,
      })
      .eq("id", draftId)
      .eq("approval_version", expectedVersion)
      .select("id, status, approval_version, approved_at")
      .maybeSingle();
    if (updateError || !updated) return reply({ error: "Draft changed during approval. Reload and try again." }, 409);

    const { error: historyError } = await admin.from("social_approvals").insert({
      draft_id: draftId,
      owner_id: ownerId,
      decision,
      content_version: expectedVersion,
      note,
    });
    if (historyError) return reply({ error: "Decision saved, but history logging failed. Contact support." }, 500);

    const { error: auditError } = await admin.from("social_audit_log").insert({
      workspace_id: draft.workspace_id,
      actor_id: ownerId,
      draft_id: draftId,
      action: decision === "approved" ? "owner_approved_draft" : "owner_rejected_draft",
      details: { content_version: expectedVersion },
    });
    if (auditError) return reply({ error: "Decision saved, but audit logging failed. Contact support." }, 500);

    return reply({ success: true, draft: updated });
  } catch (_error) {
    return reply({ error: "Unexpected server error" }, 500);
  }
});

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
