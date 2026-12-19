function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "allowedHosts=app.example.com,api.example.com hstsSeconds=31536000" } = {}) {
  const kv = parseKv(input);
  const hosts = String(kv.allowedHosts || "app.example.com").split(",").map((s) => s.trim()).filter(Boolean);
  const hstsSeconds = Number(kv.hstsSeconds || 31536000);
  if (hosts.includes("*") || !Number.isInteger(hstsSeconds) || hstsSeconds < 300) {
    return { ok: false, error: "allowedHosts cannot be '*' and hstsSeconds must be >= 300." };
  }
  const py = [
    "DEBUG = False",
    "ALLOWED_HOSTS = " + JSON.stringify(hosts),
    "SECURE_SSL_REDIRECT = True",
    "SECURE_HSTS_SECONDS = " + hstsSeconds,
    "SECURE_HSTS_INCLUDE_SUBDOMAINS = True",
    "SESSION_COOKIE_SECURE = True",
    "SESSION_COOKIE_HTTPONLY = True",
    "CSRF_COOKIE_SECURE = True",
    "SECURE_CONTENT_TYPE_NOSNIFF = True",
    "X_FRAME_OPTIONS = \"DENY\"",
  ].join("\n") + "\n";
  return { ok: true, allowedHosts: hosts, hstsSeconds, code: py };
}
