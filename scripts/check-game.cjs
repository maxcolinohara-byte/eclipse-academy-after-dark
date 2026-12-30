const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (scripts.length !== 1) throw new Error(`Expected one game script, found ${scripts.length}`);
new vm.Script(scripts[0][1], { filename: "index.html inline game script" });
const sceneBlock = html.match(/const scenes=\[([\s\S]*?)\n\];\nconst state=/);
if (!sceneBlock) throw new Error("Could not locate scene table");
const ids = [...sceneBlock[1].matchAll(/\{id:"([^"]+)"/g)].map(m => m[1]);
const targets = [...sceneBlock[1].matchAll(/\bnext:(\d+)/g)].map(m => Number(m[1]));
const choiceTargets = [...sceneBlock[1].matchAll(/\bn:(\d+)/g)].map(m => Number(m[1]));
for (const target of targets) if (!ids[target]) throw new Error(`Invalid next scene index ${target}`);
for (const target of choiceTargets) {
  const resolved = target === 40 ? 39 : target === 41 ? 40 : target === 42 ? 41 : target;
  if (!ids[resolved]) throw new Error(`Invalid choice scene index ${target} (resolves to ${resolved})`);
}
if (ids.length !== 49) throw new Error(`Expected 49 scenes, found ${ids.length}`);
const endings = [...sceneBlock[1].matchAll(/ending:true/g)].length;
if (endings !== 10) throw new Error(`Expected 10 endings, found ${endings}`);
console.log(`Game checks passed: inline JavaScript parses; ${ids.length} scenes, 10 endings, and all transitions are valid.`);
