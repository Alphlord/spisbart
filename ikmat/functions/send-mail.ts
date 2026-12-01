import { createClient } from "jsr:@supabase/supabase-js@2";

// Sender e-post til stedets e-postadresse. Krever hemmelighetene RESEND_API_KEY og MAIL_FROM.
const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

async function send(to: string, subject: string, html: string, text: string) {
  const key = Deno.env.get("RESEND_API_KEY"), from = Deno.env.get("MAIL_FROM");
  if (!key || !from) return "not_configured";
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });
  return r.ok ? "ok" : "send_failed";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  try {
    const org = typeof b.org_id === "string" && UUID.test(b.org_id) ? b.org_id : null;
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!org || !token) return json({ error: "forbidden" }, 403);
    const { data: u } = await admin.auth.getUser(token);
    if (!u || !u.user) return json({ error: "forbidden" }, 403);
    const { data: m } = await admin.from("members").select("role").eq("org_id", org).eq("user_id", u.user.id).maybeSingle();
    if (!m || m.role !== "leder") return json({ error: "forbidden" }, 403);
    const { data: o } = await admin.from("organizations").select("name, org_email").eq("id", org).single();
    if (!o || !o.org_email) return json({ error: "no_email" }, 400);

    if (b.action === "test") {
      const res = await send(o.org_email, "Testmelding fra FORTGJORT", `<p>Dette er en testmelding fra FORTGJORT for ${esc(o.name)}. Stedets e-post er riktig satt opp.</p>`, `Dette er en testmelding fra FORTGJORT for ${o.name}. Stedets e-post er riktig satt opp.`);
      return res === "ok" ? json({ ok: true }) : json({ error: res }, res === "not_configured" ? 503 : 502);
    }
    if (b.action === "invite") {
      // Koden lages som den innloggede lederen og sendes bare til stedets e-post.
      const asUser = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
      const { data: code, error } = await asUser.rpc("create_invite", { p_org: org, p_role: b.role === "leder" ? "leder" : "ansatt" });
      if (error || !code) return json({ error: "server" }, 500);
      const res = await send(o.org_email, `Invitasjonskode til ${o.name} i FORTGJORT`,
        `<p>Det er laget en invitasjonskode for ${esc(o.name)}.</p><p style="font-size:22px"><b>${esc(String(code))}</b></p><p>Koden virker én gang og i sju dager. Den som skal få tilgang oppretter bruker i FORTGJORT og skriver koden under «Bli med på et sted».</p>`,
        `Invitasjonskode for ${o.name}: ${code}\nKoden virker én gang og i sju dager. Opprett bruker i FORTGJORT og skriv koden under «Bli med på et sted».`);
      return res === "ok" ? json({ ok: true }) : json({ error: res }, res === "not_configured" ? 503 : 502);
    }
    return json({ error: "unknown_action" }, 400);
  } catch (_e) {
    return json({ error: "server" }, 500);
  }
});
