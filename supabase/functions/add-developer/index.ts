// add-developer: the app owner makes an account for the owner of a project (phone number + password),
// or gives such an account a new password. Nobody else can call it. The account is not a member.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// 12 characters, without the ones that look alike
const newPassword = () => {
  const a = "abcdefghjkmnpqrstuvwxyz23456789", out: string[] = [];
  while (out.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && out.length < 12) out.push(a[b % 31]);
  return out.join("");
};
// 0750… , 750… , +964750… , 00964750… are the same phone
const phoneOf = (v: unknown) => {
  let d = String(v ?? "").replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x6f0)).replace(/\D/g, "").replace(/^00/, "");
  if (/^07\d{9}$/.test(d)) d = "964" + d.slice(1); else if (/^7\d{9}$/.test(d)) d = "964" + d;
  return d;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: who, error: whoErr } = await admin.auth.getUser(token);
  if (whoErr || !who?.user) return json({ error: "not_signed_in" }, 401);
  const { data: me } = await admin.from("profiles").select("role").eq("id", who.user.id).maybeSingle();
  if (me?.role !== "owner") return json({ error: "owner_only" }, 403);

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const password = newPassword();

  if (b.action === "password") {
    const { data: d } = await admin.from("project_devs").select("uid, phone").eq("uid", String(b.uid ?? "")).maybeSingle();
    if (!d) return json({ error: "not_found" }, 404);
    const { error } = await admin.auth.admin.updateUserById(d.uid, { password });
    return error ? json({ error: "failed" }, 500) : json({ ok: true, phone: d.phone, password });
  }

  const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
  const name = s(b.name, 120), company = s(b.company, 120), phone = phoneOf(b.phone);
  const pids = Array.isArray(b.pids) ? [...new Set(b.pids.map(String))].filter((x) => /^[A-Za-z0-9]{3,40}$/.test(x)).slice(0, 50) : [];
  if (name.length < 2) return json({ error: "name" }, 400);
  if (!/^\d{8,15}$/.test(phone)) return json({ error: "phone" }, 400);
  const { data: old } = await admin.from("project_devs").select("uid").eq("phone", phone).maybeSingle();
  if (old) return json({ error: "exists" }, 409);

  // the address is only a sign-in name: ".invalid" can never receive mail, so nobody can ask for a reset link
  const email = phone + "@dev.rasl.invalid";
  // tells the database trigger that this account is not a member (it would ask for a sponsor code otherwise)
  const inv = await admin.from("dev_invites").upsert({ email, created_at: new Date().toISOString() });
  if (inv.error) return json({ error: "failed" }, 500);
  const { data: u, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, app_metadata: { app: "dev" }, user_metadata: { full_name: name } });
  await admin.from("dev_invites").delete().eq("email", email);
  if (error || !u?.user) return json({ error: "failed", detail: String(error?.message || "").slice(0, 120) }, 500);
  const r = await admin.from("project_devs").insert({ uid: u.user.id, name, company, phone });
  const l = !r.error && pids.length ? await admin.from("project_dev_links").insert(pids.map((pid) => ({ uid: u.user.id, pid }))) : { error: null };
  if (r.error || l.error) { await admin.auth.admin.deleteUser(u.user.id); return json({ error: "failed" }, 500); }
  return json({ ok: true, uid: u.user.id, phone, password });
});
