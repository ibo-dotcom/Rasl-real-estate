// join: a person opens an account with a sponsor code and is a member at once (no confirmation e-mail).
// Actions: signup -> { ok, code, recovery }, recover -> { ok, recovery } (a new password with the recovery code),
// google -> { ok, session, code? } | { error: "new" | "link", email, name } (new: ask for the sponsor code; link: ask once for the password of the account that already has this e-mail).
// The database trigger private.handle_new_user gives the member code, keeps the 10-member limit and asks for the accepted terms.
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5";

// Google proves who the person is with a signed ID token; only tokens made for our own client id count.
const GOOGLE_KEYS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => { let s = ""; for (const x of crypto.getRandomValues(new Uint8Array(8))) s += ALPH[x % 32]; return s.slice(0, 4) + "-" + s.slice(4); };
const hex = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join("");
const clean = (c: unknown) => String(c ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
// the same form as in rasl-auth: one recovery code serves both apps
const codeHash = (c: unknown) => hex("rasl:" + clean(c));
const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const ip = req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "none";
  const action = b.action === "recover" ? "recover" : b.action === "google" ? "google" : "signup";
  let email = s(b.email, 200).toLowerCase().replace(/\s+/g, "");
  let password = String(b.password ?? "");
  const anon = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
  const tokens = (x: any) => x ? { access_token: x.access_token, refresh_token: x.refresh_token } : null;
  let sub = "";
  const open = async (mail: string) => {
    const { data: g } = await admin.auth.admin.generateLink({ type: "magiclink", email: mail });
    const hash = g?.properties?.hashed_token;
    if (!hash) return null;
    const { data } = await anon().auth.verifyOtp({ token_hash: hash, type: "email" });
    return tokens(data?.session);
  };

  if (action === "google") {
    const audience = Deno.env.get("GOOGLE_CLIENT_ID");
    if (!audience) return json({ error: "off" }, 400);
    let p: any;
    try { p = (await jwtVerify(String(b.credential ?? ""), GOOGLE_KEYS, { audience, issuer: ["https://accounts.google.com", "accounts.google.com"], algorithms: ["RS256"] })).payload; } catch { return json({ error: "google" }, 400); }
    if (!p.sub || !p.email || p.email_verified !== true) return json({ error: "google" }, 400);
    sub = String(p.sub); email = String(p.email).toLowerCase();
    const { data: known } = await admin.from("join_google").select("uid").eq("sub", sub).maybeSingle();
    if (known) {
      const { data: u } = await admin.auth.admin.getUserById(known.uid);
      const session = u?.user?.email ? await open(u.user.email) : null;
      return session ? json({ ok: true, session }) : json({ error: "failed" }, 400);
    }
    const { data: uid } = await admin.rpc("rasl_uid_by_email", { p_email: email });
    if (uid) {
      // e-mails are not checked when joining, so somebody else may have opened this account: its password is asked for once
      if (!password) return json({ error: "link", email }, 400);
      const { data: free } = await admin.rpc("join_gate", { p_ip: await hex("join:" + ip), p_kind: "recover" });
      if (!free) return json({ error: "busy" }, 429);
      const { data: l } = await anon().auth.signInWithPassword({ email, password });
      if (!l?.session || l.user?.id !== uid) return json({ error: "bad_pass" }, 400);
      await admin.from("join_google").insert({ sub, uid });
      return json({ ok: true, session: tokens(l.session) });
    }
    if (!b.sponsor_code) return json({ error: "new", email, name: s(p.name, 120) }, 400);
    password = crypto.randomUUID() + crypto.randomUUID().slice(0, 30);
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return json({ error: "email" }, 400);
  if (password.length < 8 || new TextEncoder().encode(password).length > 72) return json({ error: "password" }, 400);
  const giveCode = async (uid: string) => {
    const c = newCode();
    const { error } = await admin.from("rasl_recovery").upsert({ uid, code_hash: await codeHash(c), fails: 0, locked_until: null, updated_at: new Date().toISOString() });
    return error ? null : c;
  };

  if (action !== "recover") {
    // telephone accounts of the projects app have their own door
    if (/@m\.rasl\.app$/.test(email)) return json({ error: "email" }, 400);
    const full_name = s(b.full_name, 120), phone = s(b.phone, 40), country = s(b.country, 80), sponsor_code = s(b.sponsor_code, 60).toUpperCase();
    if (full_name.length < 2) return json({ error: "name" }, 400);
    if (phone.replace(/[^0-9٠-٩۰-۹]/g, "").length < 7) return json({ error: "phone" }, 400);
    if (!s(b.terms, 20)) return json({ error: "terms" }, 400);
    const sponsor = async () => { const { data } = await admin.rpc("check_code_v3", { p_code: sponsor_code }); return Array.isArray(data) ? data[0] : data; };
    const why = (r: any) => !r ? "sponsor" : !r.active ? "sponsor_inactive" : r.max_direct > 0 && r.direct >= r.max_direct ? "sponsor_full" : "";
    const bad = why(await sponsor());
    if (bad) return json({ error: bad }, 400);
    const { data: free, error: gateErr } = await admin.rpc("join_gate", { p_ip: await hex("join:" + ip), p_kind: "signup" });
    if (gateErr) return json({ error: "failed" }, 500);
    if (!free) return json({ error: "busy" }, 429);
    const { data, error } = await admin.auth.admin.createUser({
      email, password, email_confirm: true,
      user_metadata: { sponsor_code, full_name, phone, country, terms: s(b.terms, 20), lang: s(b.lang, 2) },
    });
    if (error || !data?.user) {
      if (/already|registered|exists/i.test(String(error?.message || ""))) return json({ error: "exists" }, 400);
      return json({ error: why(await sponsor()) || "failed" }, 400);
    }
    if (sub) {
      const { error: linkErr } = await admin.from("join_google").insert({ sub, uid: data.user.id });
      const [{ data: p }, session, recovery] = await Promise.all([admin.from("profiles").select("code").eq("id", data.user.id).maybeSingle(), open(email), linkErr ? giveCode(data.user.id) : null]);
      return json({ ok: true, code: p?.code ?? null, session, recovery });
    }
    const [{ data: p }, recovery] = await Promise.all([admin.from("profiles").select("code").eq("id", data.user.id).maybeSingle(), giveCode(data.user.id)]);
    return json({ ok: true, code: p?.code ?? null, recovery });
  }

  const { data: free, error: gateErr } = await admin.rpc("join_gate", { p_ip: await hex("join:" + ip), p_kind: "recover" });
  if (gateErr) return json({ error: "failed" }, 500);
  if (!free) return json({ error: "busy" }, 429);
  const { data: uid } = await admin.rpc("rasl_uid_by_email", { p_email: email });
  const { data: r } = uid ? await admin.from("rasl_recovery").select("*").eq("uid", uid).maybeSingle() : { data: null };
  if (!uid || !r) return json({ error: "bad_code" }, 400);
  if (r.locked_until && new Date(r.locked_until) > new Date()) return json({ error: "busy" }, 429);
  if (r.code_hash !== await codeHash(b.recovery)) {
    const fails = (r.fails || 0) + 1, lock = fails >= 5;
    await admin.from("rasl_recovery").update({ fails: lock ? 0 : fails, locked_until: lock ? new Date(Date.now() + 30 * 60000).toISOString() : null }).eq("uid", uid);
    return json({ error: lock ? "busy" : "bad_code" }, 400);
  }
  const { error } = await admin.auth.admin.updateUserById(uid as string, { password });
  if (error) return json({ error: "failed" }, 400);
  return json({ ok: true, recovery: await giveCode(uid as string) });
});
