const fs = require("fs");
const path = require("path");
const vm = require("vm");

const targets = process.argv.slice(2);
const files = targets.length ? targets : ["index.html", "arcade.html"];
let ok = true;

for (const file of files) {
  console.log("==", file, "==");
  if (!fs.existsSync(file)) {
    console.log("MISSING");
    ok = false;
    continue;
  }

  const html = fs.readFileSync(file, "utf8");

  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  console.log("scripts:", scripts.length);
  scripts.forEach((s, i) => {
    try {
      new vm.Script(s[1]);
      console.log("script", i, "OK", s[1].length, "chars");
    } catch (e) {
      ok = false;
      console.log("script", i, "SYNTAX ERROR:", e.message);
    }
  });

  const ids = [...new Set([...html.matchAll(/getElementById\("([^"]+)"\)/g)].map(m => m[1]))];
  const missing = ids.filter(id => !html.includes('id="' + id + '"'));
  console.log("ids referenced:", ids.length, "missing:", missing.length ? missing : "none");
  if (missing.length) ok = false;

  const links = [...new Set([...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]))]
    .filter(href => !/^(https?:|mailto:|#|data:)/.test(href));
  const missingLinks = links.filter(href => !fs.existsSync(path.resolve(path.dirname(file), href)));
  console.log("local links:", links.length, "missing:", missingLinks.length ? missingLinks : "none");
  if (missingLinks.length) ok = false;

  if (html.includes("SPRITE_KEYS")) {
    const listed = (html.match(/var SPRITE_KEYS = \[([^\]]+)\]/) || [])[1] || "";
    const spriteKeys = [...new Set([
      ...[...html.matchAll(/assets\/characters2d\/([a-z-]+)\.svg/g)].map(m => m[1]),
      ...[...listed.matchAll(/"([a-z-]+)"/g)].map(m => m[1])
    ])];
    const dir = path.resolve(path.dirname(file), "assets/characters2d");
    const spriteFiles = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
    const missingFiles = spriteKeys.filter(k => !spriteFiles.includes(k + ".svg"));
    console.log("sprites referenced:", spriteKeys.join(", "));
    console.log("missing sprite files:", missingFiles.length ? missingFiles : "none");
    if (missingFiles.length) ok = false;
  }
}

console.log(ok ? "ALL CHECKS PASSED" : "CHECKS FAILED");
process.exit(ok ? 0 : 1);
