import { readdir, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
const root = resolve(import.meta.dir, "..");
const directories = ["apps/site/src", "apps/client/src", "apps/api/src", "packages"];
const banned = [/\bkhatmine-datascrapping\b/, /(?:from\s*['"]|import\s*\(\s*['"]|require\s*\(\s*['"])[^'"]*data\/scraping\//];
const exts = /\.(tsx?|jsx?|astro|json|css)$/;
const violations: string[] = [];
async function scan(dir: string) {
  for (const e of await readdir(dir, {withFileTypes:true})) {
    if (e.name === "node_modules" || e.name === "dist") continue;
    const path = join(dir,e.name);
    if (e.isDirectory()) await scan(path);
    else if (e.isFile() && exts.test(e.name)) {
      const contents = await readFile(path,"utf8");
      if (banned.some(rule=>rule.test(contents))) violations.push(path.replace(root + "/", ""));
    }
  }
}
for(const d of directories) await scan(resolve(root,d));
if(violations.length){console.error("Restricted research references in shipped source:\n"+violations.join("\n"));process.exit(1);}
console.log("Data boundary check passed for application sources.");
