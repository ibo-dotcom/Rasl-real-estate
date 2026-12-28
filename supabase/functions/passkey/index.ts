// passkey: sign in with Face ID / fingerprint.
// reg_options, reg_verify, list, off: only for a person who is signed in (their own token is checked here).
// auth_options, auth_verify: open for everybody; a session is given only after the phone's signature is proved.
import { createClient } from "npm:@supabase/supabase-js@2";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "npm:@simplewebauthn/server@14.2.1";

const ORIGIN = "https://ibo-dotcom.github.io", RP = "ibo-dotcom.github.io";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const hex = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join("");
const toB64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: any = {};
  try { b = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const ip = await hex("passkey:" + (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "none"));
  const action = String(b?.action ?? "");
  try {
    if (action === "auth_options") {
      const options = await generateAuthenticationOptions({ rpID: RP, userVerification: "required" });
      const { data: id, error } = await admin.rpc("passkey_challenge", { p_challenge: options.challenge, p_kind: "auth", p_uid: null, p_ip: ip });
      if (error) return json({ error: "failed" }, 500);
      return id ? json({ ok: true, id, options }) : json({ error: "busy" }, 429);
    }
    if (action === "auth_verify") {
      const { data: challenge } = await admin.rpc("passkey_take", { p_id: b.id, p_kind: "auth", p_uid: null });
      if (!challenge) return json({ error: "expired" }, 400);
      const { data: k } = await admin.from("passkeys").select("*").eq("id", String(b.response?.id ?? "")).maybeSingle();
      if (!k) return json({ error: "unknown" }, 400);
      const v = await verifyAuthenticationResponse({ response: b.response, expectedChallenge: challenge, expectedOrigin: ORIGIN, expectedRPID: RP, requireUserVerification: true,
        credential: { id: k.id, publicKey: fromB64(k.public_key), counter: Number(k.counter), transports: k.transports ?? undefined } });
      if (!v.verified) return json({ error: "refused" }, 400);
      await admin.from("passkeys").update({ counter: v.authenticationInfo.newCounter, last_used_at: new Date().toISOString() }).eq("id", k.id);
      const { data: u } = await admin.auth.admin.getUserById(k.uid);
      if (!u?.user?.email) return json({ error: "refused" }, 400);
      const { data: g } = await admin.auth.admin.generateLink({ type: "magiclink", email: u.user.email });
      const hash = g?.properties?.hashed_token;
      if (!hash) return json({ error: "failed" }, 500);
      const anon = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: s } = await anon.auth.verifyOtp({ token_hash: hash, type: "email" });
      // the session must belong to the owner of this passkey
      if (!s?.session || s.user?.id !== k.uid) return json({ error: "failed" }, 400);
      return json({ ok: true, session: { access_token: s.session.access_token, refresh_token: s.session.refresh_token } });
    }
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: w } = await admin.auth.getUser(token);
    const user = w?.user;
    if (!user) return json({ error: "signed_out" }, 401);
    const { data: mine } = await admin.from("passkeys").select("id,transports,created_at,last_used_at").eq("uid", user.id);
    if (action === "list") return json({ ok: true, n: mine?.length ?? 0 });
    if (action === "off") {
      const { error } = await admin.from("passkeys").delete().eq("uid", user.id);
      return error ? json({ error: "failed" }, 500) : json({ ok: true, n: 0 });
    }
    if (action === "reg_options") {
      if ((mine?.length ?? 0) >= 10) return json({ error: "many" }, 400);
      const { data: p } = await admin.from("profiles").select("code,full_name").eq("id", user.id).maybeSingle();
      const options = await generateRegistrationOptions({ rpName: "Rasl Real Estate Global", rpID: RP, userID: new TextEncoder().encode(user.id), userName: p?.code ? `${p.full_name ?? ""} · ${p.code}`.trim() : (user.email ?? "Rasl"), userDisplayName: p?.full_name ?? "Rasl",
        attestationType: "none", excludeCredentials: (mine ?? []).map((x: any) => ({ id: x.id, transports: x.transports ?? undefined })), authenticatorSelection: { residentKey: "required", userVerification: "required" } });
      const { data: id, error } = await admin.rpc("passkey_challenge", { p_challenge: options.challenge, p_kind: "reg", p_uid: user.id, p_ip: ip });
      if (error) return json({ error: "failed" }, 500);
      return id ? json({ ok: true, id, options }) : json({ error: "busy" }, 429);
    }
    if (action === "reg_verify") {
      const { data: challenge } = await admin.rpc("passkey_take", { p_id: b.id, p_kind: "reg", p_uid: user.id });
      if (!challenge) return json({ error: "expired" }, 400);
      const v = await verifyRegistrationResponse({ response: b.response, expectedChallenge: challenge, expectedOrigin: ORIGIN, expectedRPID: RP, requireUserVerification: true });
      if (!v.verified || !v.registrationInfo) return json({ error: "refused" }, 400);
      const c = v.registrationInfo.credential;
      const { error } = await admin.from("passkeys").insert({ id: c.id, uid: user.id, public_key: toB64(c.publicKey), counter: c.counter, transports: c.transports ?? null });
      return error ? json({ error: "failed" }, 500) : json({ ok: true });
    }
    return json({ error: "bad_request" }, 400);
  } catch (e) {
    console.error(action, String((e as Error)?.message ?? e).slice(0, 200));
    return json({ error: "refused" }, 400);
  }
});
