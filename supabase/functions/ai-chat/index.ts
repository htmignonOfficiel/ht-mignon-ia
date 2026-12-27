import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const modeInstructions: Record<string, string> = {
  assistant: "Agis comme un assistant polyvalent, précis et honnête. Structure la réponse et signale les incertitudes.",
  writing: "Agis comme un rédacteur professionnel. Produis un texte clair, naturel, adapté au public et prêt à utiliser.",
  coding: "Agis comme un ingénieur logiciel senior et un pédagogue. Analyse avant de proposer du code complet, sécurisé et testable.",
  research: "Agis comme un analyste rigoureux. Distingue faits, hypothèses et recommandations. N'invente jamais de sources.",
  business: "Agis comme un conseiller en stratégie d'entreprise. Propose un plan réaliste, priorisé et mesurable.",
  creative: "Agis comme un directeur créatif. Propose des concepts originaux, cohérents et détaillés.",
};
function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Méthode non autorisée." }, 405);
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return reply({ error: "Connecte-toi pour utiliser HT Mignon AI." }, 401);
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    let publishableKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    if (!publishableKey) {
      try { publishableKey = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}").default; } catch { /* invalid key map */ }
    }
    const openRouterKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!supabaseUrl || !publishableKey) return reply({ error: "Configuration Supabase incomplète." }, 500);
    if (!openRouterKey) return reply({ code: "AI_PROVIDER_NOT_CONFIGURED", error: "Le moteur IA n'est pas configuré. Ajoute OPENROUTER_API_KEY dans les secrets Supabase." }, 503);

    const supabase = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await supabase.auth.getUser(authHeader.slice(7));
    if (authError || !authData.user) return reply({ error: "Session invalide. Reconnecte-toi." }, 401);

    const body = await req.json();
    const threadId = typeof body.thread_id === "string" ? body.thread_id : "";
    const prompt = typeof body.message === "string" ? body.message.trim() : "";
    const mode = typeof body.mode === "string" ? body.mode : "assistant";
    if (!threadId || !prompt || prompt.length > 30000 || !modeInstructions[mode]) {
      return reply({ error: "Demande invalide : vérifie la conversation, le mode et le texte (maximum 30 000 caractères)." }, 400);
    }
    const { data: thread, error: threadError } = await supabase.from("ai_threads")
      .select("id,title,mode").eq("id", threadId).eq("owner_id", authData.user.id).maybeSingle();
    if (threadError || !thread) return reply({ error: "Conversation introuvable ou accès refusé." }, 404);
    const { data: previous, error: historyError } = await supabase.from("ai_messages")
      .select("role,content").eq("thread_id", threadId).eq("owner_id", authData.user.id)
      .order("created_at", { ascending: false }).limit(18);
    if (historyError) return reply({ error: "Impossible de lire l'historique de cette conversation." }, 500);

    const systemPrompt = [
      "Tu es HT Mignon AI, un assistant numérique professionnel, multilingue et respectueux des cultures.",
      "Détecte automatiquement la langue du dernier message de l'utilisateur et réponds dans cette même langue, sans imposer le français.",
      "Prends en charge autant que possible le français, le lingala (Lingála), le swahili, l'anglais, l'espagnol, le portugais, l'arabe et les autres langues que tu maîtrises.",
      "Pour le lingala, comprends les formulations courantes de la RDC. Réponds naturellement en lingala lorsqu'on te parle en lingala. N'invente pas de proverbes, de traductions ou de mots si tu n'es pas sûr : signale brièvement l'incertitude et demande une précision si nécessaire.",
      "Si l'utilisateur mélange plusieurs langues, suis la langue dominante ou le mélange qu'il utilise. S'il demande explicitement une langue différente, respecte cette demande.",
      "Tu peux traduire entre les langues, expliquer les expressions locales et conserver les noms propres sans les déformer.",
      "Sois utile, clair, précis, structuré et honnête. Ne prétends jamais avoir exécuté une action que tu n'as pas réellement faite.",
      "N'effectue aucune publication, aucun envoi, achat, suppression ou changement externe sans confirmation explicite de l'utilisateur pour l'action concernée.",
      "Si une information manque, pose une seule question essentielle.",
      modeInstructions[mode],
    ].join(" ");
    const messages = [
      { role: "system", content: systemPrompt },
      ...(previous ?? []).reverse().map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
      { role: "user", content: prompt },
    ];
    const { error: saveUserError } = await supabase.from("ai_messages").insert({
      thread_id: threadId, owner_id: authData.user.id, role: "user", content: prompt,
    });
    if (saveUserError) return reply({ error: "Impossible d'enregistrer ton message. Réessaie." }, 500);

    const model = Deno.env.get("OPENROUTER_MODEL") ?? "openrouter/free";
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + openRouterKey,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://htmignonofficiel.github.io/ht-mignon-ia/",
        "X-Title": "HT Mignon AI",
      },
      body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 4096 }),
    });
    if (!response.ok) {
      if (response.status === 429) return reply({ error: "Limite de requêtes OpenRouter atteinte. Réessaie plus tard." }, 429);
      if (response.status === 401 || response.status === 403) return reply({ error: "La clé OpenRouter est invalide ou non autorisée. Vérifie OPENROUTER_API_KEY dans les secrets Supabase." }, 502);
      const detail = await response.text().catch(() => "");
      return reply({ error: "OpenRouter est momentanément indisponible (HTTP " + response.status + "). " + detail.slice(0, 300) }, 502);
    }
    const result = await response.json();
    const rawAnswer = result?.choices?.[0]?.message?.content;
    const answer = typeof rawAnswer === "string" ? rawAnswer : Array.isArray(rawAnswer) ? rawAnswer.map((part: { text?: string }) => part?.text ?? "").join("") : "";
    if (!answer.trim()) return reply({ error: "Le moteur IA n'a pas retourné de réponse exploitable." }, 502);
    const { error: saveAssistantError } = await supabase.from("ai_messages").insert({
      thread_id: threadId, owner_id: authData.user.id, role: "assistant", content: answer.trim().slice(0, 30000),
    });
    if (saveAssistantError) return reply({ error: "Réponse générée, mais son enregistrement a échoué. Recharge l'historique." }, 500);
    return reply({ success: true, answer: answer.trim(), model: result.model ?? model, usage: result.usage ?? null });
  } catch {
    return reply({ error: "Erreur serveur inattendue. Réessaie." }, 500);
  }
});