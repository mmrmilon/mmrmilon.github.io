import { pathToFileURL } from "node:url";

export async function sync(env, request = fetch) {
  const {
    NETLIFY_SITE_ID: id,
    NETLIFY_AUTH_TOKEN: token,
    PUBLIC_APP_URL: site,
    SUPABASE_URL: url,
    SUPABASE_PUBLISHABLE_KEY: key,
  } = env;
  if (!id || !token || !key || key.startsWith("sb_secret_"))
    throw Error("Missing or invalid settings");
  for (const origin of [site, url]) {
    if (!origin?.startsWith("https://") || new URL(origin).origin !== origin)
      throw Error("Use canonical HTTPS origins");
  }
  if (
    !key.startsWith("sb_publishable_") &&
    JSON.parse(Buffer.from(key.split(".")[1], "base64url")).role !== "anon"
  )
    throw Error("Expected publishable key");
  async function api(path, method = "GET", body) {
    const res = await request("https://api.netlify.com/api/v1" + path, {
      method,
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw Error("Netlify configuration rejected: " + res.status);
    if (method === "GET") return res.json();
  }
  const target = await api("/sites/" + encodeURIComponent(id));
  if (!target.account_slug || target.ssl_url !== site)
    throw Error("Check site ID and primary HTTPS origin");
  const base = "/accounts/" + encodeURIComponent(target.account_slug) + "/env";
  const query = "?site_id=" + encodeURIComponent(id);
  const existing = new Set((await api(base + query)).map((x) => x.key));
  for (const [name, value] of Object.entries({
    SITE_URL: site,
    SUPABASE_URL: url,
    SUPABASE_PUBLISHABLE_KEY: key,
  })) {
    const entry = { context: "production", value };
    if (existing.has(name))
      await api(base + "/" + name + query, "PATCH", entry);
    else
      await api(base + query, "POST", [
        {
          key: name,
          values: [entry],
          scopes: ["functions", "builds", "runtime", "post_processing"],
        },
      ]);
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  sync(process.env).catch(() => {
    console.error(
      "Netlify settings sync failed. Verify production origins, publishable key, site ID and token permissions.",
    );
    process.exitCode = 1;
  });
