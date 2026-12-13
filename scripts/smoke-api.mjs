// End-to-end API smoke test. Needs web on :3000 (and ideally realtime on :4000).
// Usage: node scripts/smoke-api.mjs [baseUrl]
const BASE = process.argv[2] ?? "http://localhost:3000";
const rnd = Math.random().toString(36).slice(2, 8);
let failures = 0;
const check = (cond, msg) => { if (cond) console.log("  ✓", msg); else { failures++; console.log("  ✗", msg); } };

function client(name) {
  let cookie = "";
  return {
    name,
    async req(method, path, body) {
      const res = await fetch(BASE + path, {
        method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), "x-forwarded-for": `10.0.0.${name.length}${rnd.length}` },
        body: body ? JSON.stringify(body) : undefined, redirect: "manual",
      });
      const set = res.headers.get("set-cookie");
      if (set) cookie = set.split(";")[0];
      const text = await res.text();
      return { status: res.status, data: text ? JSON.parse(text) : null };
    },
  };
}

const a = client("alice"), b = client("bob"), c = client("carol");
const signup = (cl, char) => cl.req("POST", "/api/auth/signup", { email: `${cl.name}.${rnd}@test.dev`, password: "password123", username: `${cl.name}_${rnd}`, displayName: cl.name })
  .then(async (r) => { await cl.req("PATCH", "/api/profile", { character: char }); return r; });

console.log("auth");
let r = await signup(a, "fox"); check(r.status === 201 && r.data.user.email.startsWith("alice"), "alice signs up");
check(!JSON.stringify(r.data).includes("passwordHash"), "no password hash in response");
r = await a.req("POST", "/api/auth/signup", { email: `alice.${rnd}@test.dev`, password: "password123", username: `x${rnd}`, displayName: "dup" });
check(r.status === 422 && r.data.error.fields?.email, "duplicate email rejected");
r = await a.req("POST", "/api/auth/signup", { email: "bad", password: "1", username: "!", displayName: "" });
check(r.status === 422 && Object.keys(r.data.error.fields).length >= 3, "validation errors per field");
await signup(b, "seal"); await signup(c, "dog");
r = await client("anon").req("GET", "/api/auth/session"); check(r.status === 200 && r.data.user === null, "anonymous session is null, not 401");
r = await client("anon").req("POST", "/api/auth/login", { email: `alice.${rnd}@test.dev`, password: "wrongpass1" }); check(r.status === 401, "wrong password rejected");

console.log("couple");
r = await a.req("GET", "/api/world"); check(r.status === 403 && r.data.error.code === "no_couple", "world needs a couple");
r = await a.req("POST", "/api/couple/invitations"); check(r.status === 201 && r.data.code.length === 8, "alice creates invite");
const code = r.data.code;
r = await client("anon").req("GET", `/api/couple/invitations/${code}`); check(r.data.status === "valid" && r.data.inviter.displayName === "alice", "public preview works");
r = await a.req("POST", `/api/couple/invitations/${code}/accept`); check(r.status === 422, "can't accept own invite");
r = await b.req("POST", `/api/couple/invitations/${code}/accept`); check(r.status === 200 && r.data.couple.status === "pending", "bob accepts → pending");
r = await c.req("POST", `/api/couple/invitations/${code}/accept`); check(r.status === 409, "carol can't reuse the code");
r = await b.req("POST", "/api/couple/confirm"); check(r.status === 403, "bob can't confirm (alice must)");
r = await b.req("GET", "/api/world"); check(r.status === 403, "pending couple has no world yet");
r = await a.req("POST", "/api/couple/confirm"); check(r.status === 200 && r.data.couple.status === "active" && r.data.partner.displayName === "bob", "alice confirms → active");
r = await a.req("POST", "/api/couple/invitations"); check(r.status === 409, "can't invite while in a couple");

console.log("world");
r = await a.req("PUT", "/api/status", { kind: "gaming", durationMinutes: 60 }); check(r.status === 200 && r.data.source === "manual" && r.data.expiresAt, "alice sets status");
r = await a.req("PUT", "/api/status", { kind: "custom" }); check(r.status === 422, "custom status needs text");
r = await b.req("PUT", "/api/mood", { mood: "romantic" }); check(r.status === 200 && r.data.mood === "romantic", "bob sets mood");
r = await b.req("POST", "/api/interactions", { type: "hug" }); check(r.status === 201, "bob sends hug");
r = await a.req("GET", "/api/world");
check(r.status === 200 && r.data.me.activity?.kind === "gaming" && r.data.partner.mood === "romantic", "alice's world has both states");
check(r.data.stats.interactionsToday === 1 && r.data.moments.some((m) => m.text.includes("bob sent a hug")), "interaction counted + moment");
r = await b.req("GET", "/api/world"); check(r.data.partner.activity?.label === "Gaming", "bob sees alice's status");
await b.req("PATCH", "/api/profile/privacy", { hideOnlineStatus: true, hideLastSeen: true });
r = await a.req("GET", "/api/world"); check(r.data.partner.presence.online === false && r.data.partner.presence.lastSeenAt === null, "privacy hides bob's presence");
r = await a.req("DELETE", "/api/status"); check(r.status === 204, "alice clears status");
r = await b.req("GET", "/api/world"); check(r.data.partner.activity === null, "status cleared for partner");

console.log("authorization");
r = await c.req("GET", "/api/world"); check(r.status === 403, "carol has no access to their world");
r = await c.req("POST", "/api/interactions", { type: "hug" }); check(r.status === 403, "carol can't send interactions");
r = await client("anon").req("PUT", "/api/mood", { mood: "happy" }); check(r.status === 401, "anonymous gets 401");
r = await a.req("GET", "/api/realtime/token"); check(r.status === 200 && (r.data.token === null || r.data.token.split(".").length === 3), "realtime token issued (or polling mode)");

console.log("password reset + disconnect");
r = await client("anon").req("POST", "/api/auth/password/forgot", { email: `carol.${rnd}@test.dev` });
const token = r.data.devResetUrl?.split("token=")[1];
if (!token) { console.log("  – no dev reset link (production): skipping reset checks"); }
else {
check(!!token, "dev reset link returned");
r = await client("anon").req("POST", "/api/auth/password/reset", { token, password: "newpassword1" }); check(r.status === 200, "password reset");
r = await client("anon").req("POST", "/api/auth/password/reset", { token, password: "newpassword2" }); check(r.status === 422, "reset token single-use");
r = await client("anon").req("POST", "/api/auth/login", { email: `carol.${rnd}@test.dev`, password: "newpassword1" }); check(r.status === 200, "login with new password");
}
r = await b.req("DELETE", "/api/couple"); check(r.status === 204, "bob disconnects");
r = await a.req("GET", "/api/world"); check(r.status === 403, "alice's world is gone after disconnect");
r = await a.req("POST", "/api/couple/invitations"); check(r.status === 201, "alice can invite again");

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
