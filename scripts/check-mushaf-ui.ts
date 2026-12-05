/** Static guarantees for the immersive Quran UI, alongside functional/device QA. */
import { readFile,readdir } from "node:fs/promises";
import {resolve,join} from "node:path";
const root=resolve(import.meta.dir,"..");
const content=(path:string)=>readFile(resolve(root,path),"utf8");
const [shell,bar,reader,css,icons,globalStyles]=await Promise.all([
 content("apps/client/src/app/AstroApp.tsx"),
 content("apps/client/src/shared/components/ui/BottomTabBar.tsx"),
 content("apps/client/src/features/quran/MushafPage.tsx"),
 content("apps/client/src/features/quran/reference.css"),
 content("apps/client/src/features/quran/reference-ui.tsx"),
 content("apps/client/src/shared/styles/tokens.css")
]);
const checks:Record<string,boolean>={
 bookshelfRoute:shell.includes('path="/kitab" element={<KitabPage'),
 mushafRoute:shell.includes('path="/quran" element={<MushafPage'),
 legacyRedirect:shell.includes('path="/reader" element={<Navigate to="/quran"'),
 globalNavbarAbsent:shell.includes("!isReader &&"),
 bookshelfTab:bar.includes('path: "/kitab"'),
 noTransformedReader:!reader.includes('className={"kmr page'),
 floatingHeader:css.includes(".kmr-topbar{position:fixed"),
 floatingDock:css.includes(".kmr-bottom-bar{position:fixed"),
 viewportCanvas:css.includes('html.mushaf-root[data-mushaf-theme="light"]')&&css.includes('html.mushaf-root[data-mushaf-theme="dark"]'),
 justTwoThemes:!reader.includes('"warm"')&&!css.includes(".theme-warm"),
 svgVerseNumbers:icons.includes("export function AyahMedallion")&&reader.includes("<AyahMedallion"),
 scrollHide:reader.includes("setChromeVisible(false)")&&reader.includes("setChromeVisible(true)"),
 backToKitab:reader.includes('className="kmr-back" onClick={()=>navigate("/kitab")}')&&!reader.includes('className="kmr-back" onClick={()=>navigate("/quran")}'),
 slidingTop:css.includes("calc(-100% - 36px)")&&css.includes("visibility 0s linear .34s"),
 slidingBottom:css.includes("calc(100% + 44px + env(safe-area-inset-bottom,0px))"),
 rootedOverscroll:globalStyles.includes("overscroll-behavior-y:none")&&globalStyles.includes("background-color:var(--bg-app)")
};
const emojiPattern=/[\p{Extended_Pictographic}]/u;
const emojiSources:string[]=[];
async function visit(directory:string){
 for(const entry of await readdir(directory,{withFileTypes:true})){
  const at=join(directory,entry.name);
  if(entry.isDirectory())await visit(at);
  else if(entry.isFile()&&/\.(tsx|jsx|astro)$/.test(entry.name)&&!entry.name.includes(".test.")){
   const s=await readFile(at,"utf8");
   if(emojiPattern.test(s))emojiSources.push(at.replace(root+"/",""));
  }
 }
}
await visit(resolve(root,"apps/client/src"));
checks.noEmojiUI=emojiSources.length===0;
for(const [name,ok] of Object.entries(checks))console.log((ok?"PASS":"FAIL")+" "+name);
if(emojiSources.length)console.error("Emoji-like Unicode in rendered source:",emojiSources.join(", "));
if(Object.values(checks).some(ok=>!ok))process.exit(1);
