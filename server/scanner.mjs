import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".html", ".css", ".scss", ".conf", ".prisma", ".avsc", ".json", ".yml", ".yaml"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || norm.endsWith("package-lock.json") || norm.endsWith("last-scan.json")) return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  if (ext !== ".py" && ext !== ".conf" && ext !== ".yml" && ext !== ".yaml") {
    src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  }
  return src.split(/\r?\n/).map((line) => {
    if (ext === ".py" || ext === ".conf" || ext === ".yml" || ext === ".yaml") return line.replace(/(^|\s)#.*$/, "$1");
    return line.replace(/(^|[^:"'\\])\/\/.*$/, "$1");
  });
}

export function scanText(rawText, fileLabel = "settings.py") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/^\s*DEBUG\s*=\s*True\b/.test(code)) {
      push("DJANGO_DEBUG_TRUE_IN_SETTINGS", "CRITICAL", i, 0,
        "Hardcoded DEBUG = True exposes stack traces and environment settings in production.",
        "Default DEBUG = False and drive dev overrides via environment flags.");
    }
    if (/ALLOWED_HOSTS\s*=\s*\[\s*["']\*["']\s*\]/.test(code)) {
      push("DJANGO_WILDCARD_ALLOWED_HOSTS", "CRITICAL", i, 0,
        "ALLOWED_HOSTS = ['*'] permits HTTP Host header injection and password-reset link poisoning.",
        "Set ALLOWED_HOSTS to explicit domain names.");
    }
    if (/@csrf_exempt/.test(code)) {
      push("DJANGO_CSRF_EXEMPT_ON_MUTATION", "HIGH", i, 0,
        "@csrf_exempt disables CSRF verification on this Django view.",
        "Require CSRF tokens or stateless bearer authentication on API endpoints.");
    }
    if (/mark_safe\s*\(\s*f["']|format_html\s*\(\s*f["']/.test(code)) {
      push("DJANGO_MARK_SAFE_INTERPOLATION_XSS", "CRITICAL", i, 0,
        "Passing f-string interpolated HTML to mark_safe() / format_html() introduces stored XSS.",
        "Pass format arguments separately to format_html('{}', value) so Django auto-escapes.");
    }
    if (/(?:SESSION_COOKIE_SECURE|CSRF_COOKIE_SECURE|SECURE_SSL_REDIRECT)\s*=\s*False\b/.test(code)) {
      push("DJANGO_MISSING_HTTPS_COOKIE_GUARDS", "HIGH", i, 0,
        "Disabling HTTPS cookie or SSL redirect guards exposes Django sessions over plaintext HTTP.",
        "Set SESSION_COOKIE_SECURE, CSRF_COOKIE_SECURE, and SECURE_SSL_REDIRECT to True.");
    }
  }
  return findings;
}
