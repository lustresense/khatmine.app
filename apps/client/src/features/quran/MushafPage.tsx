import "./reference.css";
import React,{useEffect,useLayoutEffect,useRef,useState} from "react";
import {gsap} from "gsap";
import {createPortal} from "preact/compat";
import {useNavigate} from "react-router-dom";
import {CHAPTERS,getChapterMeta,getJuzNumber,getPageVerses,toArabicNumerals,TOTAL_PAGES,type AyahItem} from "@khatmine/domain";
import {useKhatmine} from "../../shared/context/KhatmineContext";
import {ReferenceIcon,PageBookIcon,AyahMedallion} from "./reference-ui";
import {ReferenceNavigator,ReferenceBooklistSheet,ReferenceSheet} from "./ReferenceSheets";
import {useReferenceBooklists} from "./reference-booklists";

type PaperTheme="light"|"dark";
const PAPER:Record<PaperTheme,{bg:string;fg:string;line:string}>={
 light:{bg:"#FFFFFF",fg:"#1E2B22",line:"rgba(29,55,36,.12)"},
 dark:{bg:"#18251D",fg:"#EFF3EA",line:"rgba(208,225,201,.14)"}
};
const currentAppPaper=():PaperTheme=>document.documentElement.dataset.theme==="dark"?"dark":"light";
const BASMALAH="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
function readDisplay(){
 try{const v=JSON.parse(localStorage.getItem("khatmine-ref-reader-display")||"{}");
 return {size:Number.isInteger(v.size)?Math.max(22,Math.min(40,v.size)):28,
   translation:v.translation===true,latin:v.latin===true,spread:v.spread===true};}
 catch{return {size:28,translation:false,latin:false,spread:false};}
}
interface VerseGroup {chapter:number;startAtOne:boolean;items:AyahItem[]}
function groupVerses(v:AyahItem[]):VerseGroup[]{
 const groups:VerseGroup[]=[];
 for(const item of v){const last=groups[groups.length-1];if(!last||last.chapter!==item.chapter){groups.push({chapter:item.chapter,startAtOne:item.verse===1,items:[item]});}else last.items.push(item);}
 return groups;
}
function MushafSheet({page,translation,latin,size,paper,selected,onSelect,asSecond=false}:{page:number;translation:boolean;latin:boolean;size:number;paper:PaperTheme;selected:string|null;onSelect:(verse:AyahItem,page:number)=>void;asSecond?:boolean}){
 const verses=getPageVerses(page);
 const first=verses[0],last=verses[verses.length-1],groups=groupVerses(verses);
 const paperColor=PAPER[paper];
 const label=first?getChapterMeta(first.chapter)?.name||"القرآن الكريم":"القرآن الكريم";
 const ending=last&&last.chapter!==first?.chapter?getChapterMeta(last.chapter)?.name||label:null;
 return <article className={"kmr-mushaf-sheet "+(page%2?"right-leaf":"left-leaf")+(asSecond?" secondary":"")} style={{background:paperColor.bg,color:paperColor.fg}}>
   <div className="kmr-spine"/>
   <div className="kmr-sheet-inner" style={{borderColor:paperColor.line}}>
     <div className="kmr-page-running"><span>Juz {getJuzNumber(page)}</span><span lang="ar" dir="rtl" className="kmr-arabic">{label}{ending?" · "+ending:""}</span></div>
     <div className="kmr-mushaf-body">
       {verses.length===0?<div className="kmr-missing" role="status">Data halaman {page} belum tersedia. Tidak menampilkan teks pengganti agar tidak mengubah ayat.</div>:groups.map(group=>
        <div className="kmr-verse-group" key={group.chapter}>
         {group.startAtOne&&<div className="kmr-surah-opening">
           <div className="kmr-cartouche" lang="ar" dir="rtl">{getChapterMeta(group.chapter)?.name||"سورة"}</div>
           {group.chapter!==1&&group.chapter!==9&&<div className="kmr-bismillah" lang="ar" dir="rtl">{BASMALAH}</div>}
         </div>}
         {!translation&&!latin?
           <div className="kmr-arabic-flow" lang="ar" dir="rtl" style={{fontSize:size}}>
             {group.items.map(v=><React.Fragment key={v.chapter+":"+v.verse}>
               <span className={"kmr-ayah "+(selected===v.chapter+":"+v.verse?"chosen":"")} role="button" tabIndex={0}
                 aria-label={`Ayat ${v.chapter}:${v.verse}, buka detail`}
                 onClick={()=>onSelect(v,page)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(v,page);}}}>
                 {v.textUthmani}<AyahMedallion verse={v.verse}/>
               </span>{" "}
             </React.Fragment>)}
           </div>:
           <div className="kmr-study-list">{group.items.map(v=><button className="kmr-study-item" key={v.chapter+":"+v.verse} onClick={()=>onSelect(v,page)}>
             <span lang="ar" dir="rtl" className="kmr-arabic-flow" style={{fontSize:size}}>{v.textUthmani} <AyahMedallion verse={v.verse}/></span>
             {latin&&<span className="kmr-study-latin">{v.transliteration||"Transliterasi belum tersedia."}</span>}
             {translation&&<span className="kmr-study-translation">{v.translationId||"Terjemahan belum tersedia."}</span>}
           </button>)}</div>
         }
        </div>)}
     </div>
     <footer className="kmr-page-footer"><span>{page%2?"Halaman Kanan":"Halaman Kiri"}</span><strong>{toArabicNumerals(page)} · Hal. {page}</strong><span>{asSecond?"Mushaf Terbuka":"Geser kiri/kanan"}</span></footer>
   </div>
 </article>;
}

export const MushafPage:React.FC=()=>{
 const navigate=useNavigate(),{state,updateState,showToast,setTheme}=useKhatmine();
 const currentPage=Math.max(1,Math.min(TOTAL_PAGES,Number(state.readerPage)||1));
 const [display,setDisplay]=useState(readDisplay);
 const [appPaper,setAppPaper]=useState<PaperTheme>(currentAppPaper);
 const paperTheme=appPaper;
 const [showNav,setShowNav]=useState(false),[showSettings,setShowSettings]=useState(false);
 const [showBooklist,setShowBooklist]=useState(false),[booklistVerse,setBooklistVerse]=useState<AyahItem|null>(null),[showAyah,setShowAyah]=useState(false),[showTafsir,setShowTafsir]=useState(false);
 const [selected,setSelected]=useState<AyahItem|null>(null),[selectedPage,setSelectedPage]=useState(currentPage);
 const [arrowSide,setArrowSide]=useState<"left"|"right">("left");
 const [chromeVisible,setChromeVisible]=useState(true);
 const touchStart=useRef<{x:number;y:number}|null>(null);
 const spreadRef=useRef<HTMLDivElement>(null);
 const turningRef=useRef(false);
 const [desktop,setDesktop]=useState(()=>typeof window!=="undefined"&&window.innerWidth>=1024);
 const {uniqueKeys}=useReferenceBooklists();
 const verses=getPageVerses(currentPage);
 const first=verses[0];
 const firstChapter=getChapterMeta(first?.chapter||1);
 const secondPage=display.spread&&desktop&&currentPage<604?currentPage+1:null;
 const bookmarked=state.bookmarkedPages?.includes(currentPage)||uniqueKeys.has("page-"+currentPage);
 const go=(page:number)=>{
   const next=Math.max(1,Math.min(TOTAL_PAGES,page));
   if(next===currentPage)return;
   setChromeVisible(true);
   updateState({readerPage:next});
   window.scrollTo({top:0,behavior:"auto"});
   document.getElementById("app")?.scrollTo({top:0,behavior:"auto"});
 };
 const flip=(delta:number,side:"left"|"right")=>{
   const next=currentPage+delta;
   if(turningRef.current||next<1||next>TOTAL_PAGES)return;
   setArrowSide(side==="left"?"right":"left");
   const sheet=spreadRef.current?.querySelector(".kmr-mushaf-sheet") as HTMLElement|null;
   if(!sheet||window.matchMedia("(prefers-reduced-motion: reduce)").matches){go(next);return;}
   turningRef.current=true;
   const angle=delta>0?-78:78;
   const origin=delta>0?"left center":"right center";
   gsap.to(sheet,{duration:.22,rotationY:angle,opacity:.35,transformOrigin:origin,ease:"power2.in",onComplete:()=>{
     go(next);
     requestAnimationFrame(()=>{
       gsap.fromTo(sheet,{rotationY:-angle*.65,opacity:.4},{duration:.28,rotationY:0,opacity:1,ease:"power2.out",onComplete:()=>{
         gsap.set(sheet,{clearProps:"transform,opacity,transformOrigin"});
         turningRef.current=false;
       }});
     });
   }});
 };
 const select=(ayah:AyahItem,page:number)=>{setSelected(ayah);setSelectedPage(page);setShowAyah(true);};
 const complete=(ayah:AyahItem|null)=>{if(ayah){setSelected(ayah);setSelectedPage(currentPage);}showToast("Posisi membaca tersimpan");setShowAyah(false);};
 useEffect(()=>{
   try{localStorage.setItem("khatmine-ref-reader-display",JSON.stringify(display));}catch{}
 },[display]);
 // Keep Mushaf paper and both floating toolbars on the same light/dark canvas,
 // including system auto-theme transitions, without altering global app preferences.
 useEffect(()=>{
   const doc=document.documentElement;
   const refresh=()=>setAppPaper(doc.dataset.theme==="dark"?"dark":"light");
   const observer=new MutationObserver(refresh);
   observer.observe(doc,{attributes:true,attributeFilter:["data-theme"]});
   refresh();
   return ()=>observer.disconnect();
 },[]);
 useLayoutEffect(()=>{
   const root=document.documentElement;
   const meta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
   const originalMeta=meta?.content;
   root.classList.add("mushaf-root");
   root.dataset.mushafTheme=paperTheme;
   if(meta)meta.content=paperTheme==="dark"?"#101B14":"#F5F7F3";
   return ()=>{
     root.classList.remove("mushaf-root");
     delete root.dataset.mushafTheme;
     if(meta&&originalMeta!==undefined)meta.content=originalMeta;
   };
 },[paperTheme]);
 useEffect(()=>{const f=()=>setDesktop(window.innerWidth>=1024);window.addEventListener("resize",f);return()=>window.removeEventListener("resize",f);},[]);

 // Directional scroll chrome: hide on downward reading, show on upward reading.
 // Support document/window scrolling and the application shell when it is scrollable.
 useEffect(()=>{
   const app=document.getElementById("app");
   const readY=()=>Math.max(0,window.scrollY||0,document.documentElement.scrollTop||0,app?.scrollTop||0);
   let previousY=readY();
   let travel=0;
   let frame=0;
   const measure=()=>{
     frame=0;
     const y=readY();
     const delta=y-previousY;
     previousY=y;
     if(y<=32){travel=0;setChromeVisible(true);return;}
     if(Math.abs(delta)<0.5)return;
     travel=delta>0?Math.max(0,travel)+delta:Math.min(0,travel)+delta;
     if(y>80&&travel>=16){setChromeVisible(false);travel=0;}
     if(travel<=-12){setChromeVisible(true);travel=0;}
   };
   const onScroll=(e:Event)=>{
     if(e.target instanceof Element&&e.target.closest(".kmr-sheet,.kmr-overlay"))return;
     if(!frame)frame=window.requestAnimationFrame(measure);
   };
   window.addEventListener("scroll",onScroll,{passive:true});
   app?.addEventListener("scroll",onScroll,{passive:true});
   return ()=>{
     window.removeEventListener("scroll",onScroll);
     app?.removeEventListener("scroll",onScroll);
     if(frame)window.cancelAnimationFrame(frame);
   };
 },[]);
 useEffect(()=>{
   if(showNav||showSettings||showBooklist||showAyah||showTafsir)setChromeVisible(true);
 },[showNav,showSettings,showBooklist,showAyah,showTafsir]);

 useEffect(()=>()=>{const sheets=spreadRef.current?.querySelectorAll(".kmr-mushaf-sheet");if(sheets)gsap.killTweensOf(sheets);},[]);
 useEffect(()=>{
   const key=(e:KeyboardEvent)=>{if(showNav||showSettings||showBooklist||showAyah||showTafsir||e.ctrlKey||e.altKey||e.metaKey||(e.target instanceof Element&&e.target.closest("input,button,textarea,[role=dialog]")))return;
     if(e.key==="ArrowLeft"){e.preventDefault();flip(1,"left");}if(e.key==="ArrowRight"){e.preventDefault();flip(-1,"right");}};
   window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
 },[currentPage,showNav,showSettings,showBooklist,showAyah,showTafsir]);
 const updateDisplay=(patch:Partial<typeof display>)=>setDisplay(d=>({...d,...patch}));
 const onSwipeEnd=(x:number,y:number)=>{
   const s=touchStart.current;touchStart.current=null;
   if(!s)return;const dx=x-s.x,dy=y-s.y;
   if(Math.abs(dx)>=54&&Math.abs(dx)>Math.abs(dy)*1.3)flip(dx>0?1:-1,dx>0?"left":"right");
 };
 const overlay=(content:React.ReactNode)=>createPortal(content,document.body);
 return <section className={"kmr kmr-paper-"+paperTheme} data-paper={paperTheme} aria-label="Mushaf Al-Qur'an">
   <header className={"kmr-topbar"+(chromeVisible?"":" is-hidden")}>
     <div className="kmr-topbar-row">
       <button type="button" className="kmr-back" onClick={()=>navigate("/kitab")} aria-label="Kembali ke Kitab"><ReferenceIcon name="arrow-left"/><span>Kitab</span></button>
       <button className="kmr-title-pill" onClick={()=>setShowNav(true)} aria-label="Pilih Surah, Halaman atau Juz">
         <span><b>{firstChapter?.transliteration||"Al-Qur'an"}{secondPage?" ("+currentPage+"–"+secondPage+")":""}</b><small>Juz {getJuzNumber(currentPage)} · Hal. {currentPage} / 604</small></span>
         <ReferenceIcon name="chevron-down" size={17}/>
       </button>
       <div className="kmr-top-actions">
         <button className="kmr-icon-btn" aria-label="Simpan ke Booklist" onClick={()=>{setBooklistVerse(null);setShowBooklist(true);}}><ReferenceIcon name="bookmark" filled={Boolean(bookmarked)}/></button>
         <button className="kmr-icon-btn" aria-label="Pengaturan Mushaf, Tema dan Tampilan" onClick={()=>setShowSettings(true)}>Aa</button>
       </div>
     </div><div className="kmr-progress-track"><span style={{width:(currentPage/TOTAL_PAGES*100)+"%"}}/></div>
   </header>
   <div className="kmr-stage" ref={spreadRef}
     onClick={e=>{if(!(e.target as Element).closest("button,a,input,[role=button]"))setChromeVisible(v=>!v);}}
     onTouchStart={e=>{if(e.touches.length!==1)return;touchStart.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}}
     onTouchEnd={e=>{const t=e.changedTouches[0];if(t)onSwipeEnd(t.clientX,t.clientY);}}>
      <div className={"kmr-spread "+(secondPage?"is-double":"")}>
        <MushafSheet page={currentPage} translation={display.translation} latin={display.latin} size={display.size} paper={paperTheme} selected={selected?selected.chapter+":"+selected.verse:null} onSelect={select}/>
        {secondPage&&<MushafSheet page={secondPage} translation={display.translation} latin={display.latin} size={display.size} paper={paperTheme} selected={selected?selected.chapter+":"+selected.verse:null} onSelect={select} asSecond/>}
      </div>
   </div>
   <div className={"kmr-bottom-bar"+(chromeVisible?"":" is-hidden")}>
      <div className="kmr-bottom-inner">
       <div className="kmr-study-controls">
         <button aria-pressed={display.translation} onClick={()=>updateDisplay({translation:!display.translation})}>Terjemah</button>
         <button aria-pressed={display.latin} onClick={()=>updateDisplay({latin:!display.latin})}>Latin</button>
         <button onClick={()=>setShowTafsir(true)}>Tafsir Lengkap</button>
         <button disabled title="Audio belum dihubungkan ke sumber berlisensi" aria-label="Audio belum tersedia"><ReferenceIcon name="play" size={16}/> Audio</button>
       </div>
       <div className="kmr-page-controls">
         <button className={"kmr-arrow "+(arrowSide==="left"?"active":"")} onClick={()=>flip(1,"left")} disabled={currentPage>=604} aria-label="Halaman berikutnya"><ReferenceIcon name="arrow-left"/></button>
         <button className="kmr-page-selector" onClick={()=>setShowNav(true)} aria-label="Pilih posisi halaman"><PageBookIcon page={currentPage}/><b>{secondPage?currentPage+"–"+secondPage:currentPage} / 604</b></button>
         <button className={"kmr-arrow "+(arrowSide==="right"?"active":"")} onClick={()=>flip(-1,"right")} disabled={currentPage<=1} aria-label="Halaman sebelumnya"><ReferenceIcon name="arrow-right"/></button>
       </div>
      </div>
   </div>
   {showNav&&overlay(<ReferenceNavigator onClose={()=>setShowNav(false)} onGo={go}/>)}
   {showBooklist&&overlay(<ReferenceBooklistSheet page={booklistVerse?selectedPage:currentPage} verse={booklistVerse} onClose={()=>setShowBooklist(false)} onSaved={saved=>{
     if(!booklistVerse){const b=new Set(state.bookmarkedPages||[]);if(saved)b.add(currentPage);else b.delete(currentPage);updateState({bookmarkedPages:[...b].sort((a,z)=>a-z)});}
   }}/>)}
   {showSettings&&overlay(<ReferenceSheet title="Pengaturan Mushaf" onClose={()=>setShowSettings(false)} className="kmr-settings">
      <div className="kmr-settings-section"><label>Tema Kertas Bacaan</label><div className="kmr-themes">
       {(["light","dark"] as const).map(k=><button key={k} aria-pressed={paperTheme===k} className={"theme-"+k} onClick={()=>setTheme(k)}>{k==="light"?"Terang":"Gelap"}</button>)}
      </div></div>
      <div className="kmr-settings-section"><div className="kmr-settings-label"><label>Ukuran Khat Arab</label><b>{display.size}px</b></div>
       <div className="kmr-size-row"><button aria-label="Perkecil Khat" onClick={()=>updateDisplay({size:Math.max(22,display.size-2)})}>A-</button><span lang="ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ</span><button aria-label="Perbesar Khat" onClick={()=>updateDisplay({size:Math.min(40,display.size+2)})}>A+</button></div>
      </div>
      <div className="kmr-settings-section kmr-desktop-setting"><div><b>Tampilan 2 Halaman Terbuka</b><small>Menampilkan 2 halaman mushaf berdampingan</small></div><button aria-pressed={display.spread} onClick={()=>updateDisplay({spread:!display.spread})}>{display.spread?"2 Halaman":"1 Halaman"}</button></div>
   </ReferenceSheet>)}
   {showAyah&&selected&&overlay(<ReferenceSheet title={`QS. ${getChapterMeta(selected.chapter)?.transliteration||selected.chapter} : ${selected.verse} · Hal. ${selectedPage}`} onClose={()=>setShowAyah(false)}>
     <div className="kmr-ayah-details"><div className="kmr-ayah-box" lang="ar" dir="rtl">{selected.textUthmani}</div>
      <label>Transliterasi Latin</label><p className="kmr-detail-latin">{selected.transliteration||"Transliterasi belum tersedia di sumber saat ini."}</p>
      <label>Terjemahan</label><p>{selected.translationId||"Terjemahan belum tersedia di sumber saat ini."}</p>
      <label>Tafsir Lengkap</label><p>Belum tersedia. Sumber tafsir belum diintegrasikan dan diverifikasi lisensinya.</p>
     </div>
     <div className="kmr-two-actions"><button className="kmr-btn primary" onClick={()=>complete(selected)}>Tandai Terakhir Baca</button><button className="kmr-btn" onClick={()=>{setBooklistVerse(selected);setShowAyah(false);setShowBooklist(true);}}>Simpan ke Booklist</button></div>
   </ReferenceSheet>)}
   {showTafsir&&overlay(<ReferenceSheet title="Tafsir Lengkap" onClose={()=>setShowTafsir(false)}>
      <div className="kmr-ayah-details"><p>Belum tersedia. Konten tafsir tidak akan diisi dengan teks tiruan atau sumber yang belum diverifikasi hak penggunaannya.</p></div>
   </ReferenceSheet>)}
 </section>;
};
export default MushafPage;
