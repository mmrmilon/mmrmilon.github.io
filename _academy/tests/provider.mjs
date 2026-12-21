// Local test double for GoTrue and PostgREST. Never deployed by Next.js.
import { createServer } from "node:http";
const rows = new Map();
let certificate = null;
const code = "11111111-1111-4111-8111-123456789012";
const id = "11111111-1111-4111-8111-111111111111";
const user = {
  id,
  email: "learner@example.test",
  role: "authenticated",
  aud: "authenticated",
  app_metadata: {},
  user_metadata: {},
  created_at: new Date().toISOString(),
};
createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:3301");
  let body = "";
  for await (const chunk of req) body += chunk;
  function send(value, status = 200) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(value));
  }
  if (url.pathname === "/auth/v1/authorize") {
    if (
      !["github", "google"].includes(url.searchParams.get("provider")) ||
      !url.searchParams.has("code_challenge")
    )
      return send({}, 400);
    res.writeHead(302, {
      location: "http://127.0.0.1:3300/auth/callback?code=test",
    });
    return res.end();
  }
  if (url.pathname === "/auth/v1/token") {
    if (!JSON.parse(body).code_verifier) return send({}, 400);
    return send({
      access_token: "fixture",
      refresh_token: "refresh",
      token_type: "bearer",
      expires_in: 3600,
      user,
    });
  }
  if (url.pathname === "/rest/v1/rpc/academy_verify")
    return send(
      certificate && JSON.parse(body).ticket === code ? certificate : null,
    );
  if (req.headers.authorization !== "Bearer fixture") return send({}, 401);
  if (url.pathname === "/rest/v1/rpc/academy_info")
    return send({
      admin: true,
      coffee: "test",
      certificate: certificate ? { code, revoked: false } : null,
    });
  if (url.pathname === "/rest/v1/rpc/academy_issue") {
    certificate = {
      recipient: JSON.parse(body).display_name,
      issued: new Date().toISOString(),
    };
    return send(code);
  }
  if (url.pathname === "/rest/v1/rpc/academy_unpublish") {
    certificate = null;
    return send(null);
  }
  if (url.pathname === "/rest/v1/rpc/academy_roster")
    return send([
      {
        id,
        email: user.email,
        active: true,
        joined: user.created_at,
        done: 80,
        weeks: Array(16).fill(5),
        certificate: "issued",
      },
    ]);
  if (url.pathname === "/auth/v1/user") return send(user);
  if (url.pathname === "/auth/v1/logout") return send({});
  if (url.pathname === "/rest/v1/enrollments") {
    let row = rows.get(id);
    if (req.method === "POST") {
      rows.set(id, { revision: 0, progress: null });
      return send(null, 201);
    }
    if (req.method === "PATCH") {
      if (!row || url.searchParams.get("revision") !== "eq." + row.revision)
        return send([]);
      row.progress = JSON.parse(body).progress;
      row.revision++;
    }
    return send(row ? [row] : []);
  }
  send({}, 404);
}).listen(3301, "127.0.0.1");
