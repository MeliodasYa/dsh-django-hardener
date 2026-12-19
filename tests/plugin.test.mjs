import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("scanner catches all 5 Django security flaws", () => {
  const dirty = [
    "DEBUG = True",
    "ALLOWED_HOSTS = ['*']",
    "SESSION_COOKIE_SECURE = False",
    "@csrf_exempt",
    "html = mark_safe(f'<b>{user_name}</b>')",
  ].join("\n");
  const rules = new Set(scanText(dirty, "views.py").map((f) => f.ruleId));
  assert.equal(rules.size, 5);
  assert.equal(scanText("DEBUG = False\nALLOWED_HOSTS = ['app.example.com']\n", "ok.py").length, 0);
});

test("generator validates hosts/HSTS and outputs Django security settings", () => {
  assert.equal(generate({ input: "allowedHosts=*" }).ok, false);
  const res = generate({ input: "allowedHosts=app.example.com hstsSeconds=31536000" });
  assert.equal(res.ok, true);
  assert.equal(res.code.includes("DEBUG = False"), true);
  assert.equal(res.code.includes("SESSION_COOKIE_SECURE = True"), true);
});

test("Cordis plugin owner gate works", async () => {
  const routes = []; const tools = new Map();
  applyPlugin({
    inject: (deps, fn) => {
      if (deps.includes("tools")) fn({ tools: { register: (t) => tools.set(t.name, t) } });
      if (deps.includes("webServer")) fn({ connection: { ownerId: "u1" }, webServer: { register: (r) => routes.push(r) } });
    },
  });
  let status = 0;
  const resMock = { headersSent: false, writeHead: (s) => { status = s; }, end: () => {} };
  await routes[0].handler({ method: "GET", url: "/dsh-django-hardener/api/state", headers: {} }, resMock, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ method: "GET", url: "/dsh-django-hardener/api/state", headers: {} }, resMock, { principal: { kind: "owner" } });
  assert.equal(status, 200);
  assert.equal(tools.size, 2);
});
