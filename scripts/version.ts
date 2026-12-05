/**
 * Khatmine monorepo version authority. Mirrors hitl-momo's single VERSION pattern,
 * implemented in Bun so the JS/TS application needs no Python dependency.
 *
 * bun scripts/version.ts --check
 * bun scripts/version.ts --bump patch --type Perbaikan --source "Owner 2026-11-15" --evidence "CI" --change "..."
 */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const root=resolve(import.meta.dir,"..");
const files=["package.json","apps/client/package.json","apps/api/package.json","apps/site/package.json","packages/domain/package.json","packages/contracts/package.json","packages/platform/package.json"];
const path=(file:string)=>resolve(root,file);
const args=process.argv.slice(2);
const get=(flag:string)=>{
 const index=args.indexOf(flag);
 return index>=0?args[index+1]:undefined;
};
const read=(file:string)=>readFile(path(file),"utf8");
const current=(await read("VERSION")).trim();
const format=/^\d+\.\d+\.\d+-alpha$/;
if(!format.test(current))throw new Error("Invalid VERSION (requires MAJOR.MINOR.PATCH-alpha): "+current);
const packages=await Promise.all(files.map(async file=>({file,content:await read(file)})));
const checks=packages.map(p=>({path:p.file,version:JSON.parse(p.content).version}));
const markdown=await read("CHANGELOG.md");
if(args.includes("--check")){
 const mismatches=checks.filter(x=>x.version!==current);
 if(!markdown.includes("## ["+current+"]"))throw new Error("CHANGELOG.md missing section for "+current);
 if(mismatches.length)throw new Error("Version mismatch: "+JSON.stringify(mismatches));
 console.log("Version consistent:",current,checks.length,"package files + CHANGELOG");
 process.exit(0);
}
if(!args.includes("--bump"))throw new Error("Usage: --check or --bump patch|minor --type ... --source ... --evidence ... --change ...");
if(checks.some(x=>x.version!==current))throw new Error("Cannot bump mismatched packages. Fix with --check first.");
const bump=get("--bump");
if(!["patch","minor"].includes(bump||""))throw new Error("--bump must be patch or minor");
const type=get("--type"),source=get("--source"),evidence=get("--evidence");
const changes:string[]=[];
for(let i=0;i<args.length;i++)if(args[i]==="--change"&&args[i+1])changes.push(args[i+1]);
if(!type||!source||!evidence||changes.length===0)throw new Error("--type, --source, --evidence and --change are required");
if(!["Fitur","Perbaikan","Tes","Dokumen"].includes(type))throw new Error("--type must be Fitur, Perbaikan, Tes, Dokumen");
const [major,minor,patch]=current.replace("-alpha","").split(".").map(Number);
const next=bump==="minor"?major+"."+(minor+1)+".0-alpha":major+"."+minor+"."+(patch+1)+"-alpha";
const date=new Date().toISOString().slice(0,10);
const block="## ["+next+"] - "+date+"\n\n**Tipe:** "+type+"\n\n**Sumber:** "+source+"\n\n**Bukti:** "+evidence+"\n\n**Perubahan:**\n"+changes.map(c=>"- "+c).join("\n")+"\n\n";
const before=markdown.indexOf("## ["+current+"]");
if(before<0)throw new Error("Current version section missing, refusing automatic bump");
for(const pkg of packages){
 const o=JSON.parse(pkg.content);o.version=next;
 await writeFile(path(pkg.file),JSON.stringify(o,null,2)+"\n","utf8");
}
await writeFile(path("CHANGELOG.md"),markdown.slice(0,before)+block+markdown.slice(before),"utf8");
await writeFile(path("VERSION"),next+"\n","utf8");
console.log("Bumped",current,"to",next,"(alpha only). Review diff before committing.");
