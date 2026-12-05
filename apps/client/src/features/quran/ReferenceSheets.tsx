import React,{useState} from "react";
import {CHAPTERS,TOTAL_PAGES,getPageVerses,type AyahItem} from "@khatmine/domain";
import {createPortal} from "preact/compat";
import {ReferenceIcon} from "./reference-ui";
import {useReferenceBooklists} from "./reference-booklists";
const JUZ_START=[1,22,42,62,82,102,122,142,162,182,202,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
export function ReferenceSheet({title,onClose,children,className=""}:{title:string;onClose:()=>void;children:React.ReactNode;className?:string}){
  return createPortal(<div className="kmr-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <section role="dialog" aria-modal="true" aria-label={title} className={"kmr-sheet "+className}>
      <div className="kmr-handle"/>
      <header className="kmr-sheet-head"><h2>{title}</h2><button className="kmr-icon-btn" aria-label="Tutup" onClick={onClose}><ReferenceIcon name="close"/></button></header>
      {children}
    </section>
  </div>,document.body);
}
export function ReferenceNavigator({onClose,onGo}:{onClose:()=>void;onGo:(page:number)=>void}){
  const [tab,setTab]=useState<"surah"|"juz">("surah"),[input,setInput]=useState("");
  const go=(page:number)=>{if(Number.isInteger(page)&&page>=1&&page<=TOTAL_PAGES){onGo(page);onClose();}};
  return <ReferenceSheet title="Pilih Surah, Juz, atau Halaman" onClose={onClose}>
    <form className="kmr-entry" onSubmit={e=>{e.preventDefault();go(Number(input));}}>
      <input type="number" inputMode="numeric" min={1} max={604} value={input} onChange={e=>setInput(e.currentTarget.value)} placeholder="Ketik halaman (1–604)..." aria-label="Nomor halaman"/>
      <button className="kmr-btn primary" type="submit">Buka</button>
    </form>
    <div className="kmr-segments"><button aria-pressed={tab==="surah"} onClick={()=>setTab("surah")}>114 Surah</button><button aria-pressed={tab==="juz"} onClick={()=>setTab("juz")}>30 Juz</button></div>
    <div className="kmr-nav-list">
      {tab==="surah"?CHAPTERS.map(s=><button key={s.id} onClick={()=>go((s as any).startPage || getSurahFirstPage(s.id))}><span><b>{s.id}. {s.transliteration}</b><small>{s.translation} · {s.total_verses} ayat</small></span><span className="kmr-arabic">{s.name}</span></button>):
        JUZ_START.map((n,i)=><button key={i} onClick={()=>go(n)}><span><b>Juz {i+1}</b><small>Hal. {n}</small></span><span>›</span></button>)}
    </div>
  </ReferenceSheet>;
}
// Map each surah to its actual first page using the same vetted domain mapping as the reader.
const chapterStartPages=new Map<number,number>();
for(let page=1;page<=TOTAL_PAGES;page++){
 for(const verse of getPageVerses(page)){
  if(!chapterStartPages.has(verse.chapter))chapterStartPages.set(verse.chapter,page);
 }
}
function getSurahFirstPage(chapter:number){return chapterStartPages.get(chapter)||1;}
export function ReferenceBooklistSheet({page,verse,onClose,onSaved}:{page:number;verse?:AyahItem|null;onClose:()=>void;onSaved?:(saved:boolean)=>void}){
 const {lists,toggle,add}=useReferenceBooklists();const [name,setName]=useState("");
 const key=verse?`ayah-${verse.chapter}:${verse.verse}`:`page-${page}`;
 const saved=lists.some(l=>l.keys.includes(key));
 return <ReferenceSheet title="Simpan ke Booklist" onClose={onClose}>
   <p className="kmr-sheet-sub"> {verse?`QS. ${verse.chapter} : ${verse.verse} · Hal. ${page}`:`Halaman ${page}`}</p>
   <form className="kmr-entry" onSubmit={e=>{e.preventDefault();if(add(name,key)){setName("");onSaved?.(true);}}}>
     <input maxLength={36} placeholder="Nama booklist baru (mis. Hafalan)..." value={name} onChange={e=>setName(e.currentTarget.value)} aria-label="Nama booklist baru"/>
     <button type="submit" className="kmr-btn primary">+ Buat</button>
   </form>
   <div className="kmr-nav-list booklists">
    {lists.map(l=><button key={l.id} className={l.keys.includes(key)?"selected":""} onClick={()=>{toggle(l.id,key);onSaved?.(!l.keys.includes(key)||lists.some(x=>x.id!==l.id&&x.keys.includes(key)));}}>
       <span className="kmr-list-icon"><ReferenceIcon name="bookmark" size={17} filled={l.keys.includes(key)}/></span>
       <span><b>{l.name}</b><small>{l.keys.length} tersimpan</small></span>
       <span className="kmr-save-state">{l.keys.includes(key)?"Tersimpan ✓":"Simpan"}</span>
    </button>)}
   </div>
   <footer className="kmr-sheet-foot"><button className="kmr-btn primary full" onClick={onClose}>{saved?"Selesai":"Tutup"}</button></footer>
 </ReferenceSheet>;
}
