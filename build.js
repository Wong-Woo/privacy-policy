// apps.yml + templates/*.html → dist/ (정적 사이트)
// 사용: npm run build
"use strict";
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
const LANGS = [
  { code: "ko", label: "한국어", html: "ko" },
  { code: "en", label: "English", html: "en" },
  { code: "ja", label: "日本語", html: "ja" },
  { code: "zh", label: "中文", html: "zh-Hans" },
];
const TYPES = ["admob", "firebase-analytics", "crashlytics", "firebase-auth"];
const INDEX_TEXT = {
  ko: ["개인정보 처리방침", "앱을 선택하세요."],
  en: ["Privacy Policy", "Select an app."],
  ja: ["プライバシーポリシー", "アプリを選択してください。"],
  zh: ["隐私政策", "请选择应用。"],
};

function fail(msg) {
  console.error("✖ " + msg);
  process.exit(1);
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// {{#if x}}..{{/if}}, {{#unless x}}..{{/unless}}, {{var}}
function render(tpl, vars, flags, where) {
  const block = /{{#(if|unless) ([\w-]+)}}((?:(?!{{#)[\s\S])*?){{\/\1}}/;
  let out = tpl, m;
  while ((m = block.exec(out))) {
    const [all, kind, key, body] = m;
    if (!(key in flags)) fail(`${where}: 알 수 없는 조건 '${key}'`);
    const on = kind === "if" ? flags[key] : !flags[key];
    out = out.slice(0, m.index) + (on ? body : "") + out.slice(m.index + all.length);
  }
  if (/{{[#/]/.test(out)) fail(`${where}: 짝이 맞지 않는 {{#if}}/{{/if}} 가 있습니다`);
  out = out.replace(/{{(\w+)}}/g, (_, k) => {
    if (!(k in vars)) fail(`${where}: 알 수 없는 값 '{{${k}}}'`);
    return esc(vars[k]);
  });
  return out.replace(/\n{3,}/g, "\n\n");
}

function page({ title, desc, assets, body }) {
  const nav = LANGS.map((l) => `    <button type="button" data-set="${l.code}">${l.label}</button>`).join("\n");
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="stylesheet" href="${assets}style.css">
  <script src="${assets}lang.js"></script>
</head>
<body>
<main>
  <nav class="lang-switch" aria-label="Language">
${nav}
  </nav>
${body}
</main>
</body>
</html>
`;
}

// ── 설정 읽기 및 검사 ─────────────────────────────────────
let cfg;
try {
  cfg = yaml.load(fs.readFileSync(path.join(ROOT, "apps.yml"), "utf8"));
} catch (e) {
  fail("apps.yml 을 읽을 수 없습니다: " + e.message);
}
const dateOk = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d));
const toDate = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));

if (!Array.isArray(cfg.apps) || cfg.apps.length === 0) fail("apps.yml 에 apps 목록이 없습니다");
const ids = new Set();
const apps = cfg.apps.map((a, i) => {
  const where = `apps[${i}]${a && a.id ? ` (${a.id})` : ""}`;
  if (!a || !a.id || !/^[a-z0-9][a-z0-9-]*$/.test(a.id)) fail(`${where}: id 는 영문 소문자·숫자·하이픈만 쓸 수 있습니다`);
  if (ids.has(a.id)) fail(`${where}: id 가 중복됩니다`);
  ids.add(a.id);
  if (!a.name) fail(`${where}: name 이 없습니다`);
  const types = a.types || [];
  if (!Array.isArray(types)) fail(`${where}: types 는 [a, b] 형식이어야 합니다`);
  types.forEach((t) => TYPES.includes(t) || fail(`${where}: 알 수 없는 type '${t}' (사용 가능: ${TYPES.join(", ")})`));
  const developer = a.developer || cfg.developer;
  const email = a.email || cfg.email;
  const date = toDate(a.effective_date || cfg.effective_date);
  if (!developer) fail(`${where}: developer 가 없습니다`);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(`${where}: email 형식이 올바르지 않습니다`);
  if (!dateOk(date)) fail(`${where}: effective_date 는 YYYY-MM-DD 형식이어야 합니다`);
  if (/example\.com$/.test(email)) console.warn(`⚠ ${where}: email 이 예시 주소(${email})입니다`);
  if (a.paid !== undefined && typeof a.paid !== "boolean") fail(`${where}: paid 는 true 또는 false 여야 합니다`);
  return { id: a.id, name: String(a.name), types, paid: !!a.paid, developer: String(developer), email, date };
});

// ── 출력 ───────────────────────────────────────────────────
const templates = Object.fromEntries(
  LANGS.map((l) => [l.code, fs.readFileSync(path.join(ROOT, "templates", `${l.code}.html`), "utf8")])
);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, "assets")))
  fs.copyFileSync(path.join(ROOT, "assets", f), path.join(OUT, "assets", f));

for (const app of apps) {
  const flags = { collects: app.types.length > 0, paid: app.paid };
  TYPES.forEach((t) => (flags[t] = app.types.includes(t)));
  const vars = { app: app.name, developer: app.developer, email: app.email, date: app.date };
  const sections = LANGS.map(
    (l) =>
      `\n  <section data-lang="${l.code}" lang="${l.html}">\n` +
      render(templates[l.code], vars, flags, `templates/${l.code}.html [${app.id}]`).trim() +
      `\n  </section>\n`
  ).join("");
  const body = sections + `\n  <footer>© ${esc(app.developer)}</footer>`;
  fs.mkdirSync(path.join(OUT, app.id), { recursive: true });
  fs.writeFileSync(
    path.join(OUT, app.id, "index.html"),
    page({ title: `${app.name} 개인정보 처리방침 / Privacy Policy`, desc: `${app.name} Privacy Policy`, assets: "../assets/", body })
  );
  console.log(`✔ ${app.id}/  ${app.name}  [${app.types.join(", ") || "수집 없음"}]${app.paid ? " (유료)" : ""}`);
}

const heads = LANGS.map(
  (l) =>
    `  <section data-lang="${l.code}" lang="${l.html}"><h1>${INDEX_TEXT[l.code][0]}</h1><p class="meta">${INDEX_TEXT[l.code][1]}</p></section>`
).join("\n");
const list = apps.map((a) => `    <li><a href="${a.id}/">${esc(a.name)}</a></li>`).join("\n");
fs.writeFileSync(
  path.join(OUT, "index.html"),
  page({
    title: "개인정보 처리방침 / Privacy Policy",
    desc: "Privacy Policy",
    assets: "assets/",
    body: `${heads}\n  <ul class="app-list">\n${list}\n  </ul>\n  <footer>© ${esc(cfg.developer || "")}</footer>`,
  })
);
console.log(`\n${apps.length}개 앱 → dist/`);
