import "./reference.css";
import React,{useState,useRef,useMemo} from "react";
import {useNavigate} from "react-router-dom";
import {getPageVerses,getChapterMeta,TOTAL_PAGES,type AyahItem} from "@khatmine/domain";
import {useKhatmine} from "../../shared/context/KhatmineContext";
import {ReferenceIcon} from "./reference-ui";
import {ReferenceNavigator,ReferenceBooklistSheet} from "./ReferenceSheets";
import {useReferenceBooklists} from "./reference-booklists";

export const QuranPage:React.FC=()=>{
  const navigate=useNavigate();
  const {state,updateState}=useKhatmine();
  const [navOpen,setNavOpen]=useState(false);
  const [listOpen,setListOpen]=useState(false);
  const bookmarkRef=useRef<HTMLDivElement>(null);
  const {lists,uniqueKeys}=useReferenceBooklists();
  const lastPage=Math.max(1,Math.min(TOTAL_PAGES,Number(state.readerPage)||1));
  const bookmarks=Array.isArray(state.bookmarkedPages)?state.bookmarkedPages.filter(n=>n>=1&&n<=604):[];
  const savedPages=Array.from(new Set([...bookmarks,...[...uniqueKeys].map(k=>k.startsWith("page-")?Number(k.slice(5)):0).filter(n=>n>=1&&n<=604)])).sort((a,b)=>a-b);
  // Show both page and ayah collections without duplicating or fabricating verse content.
  const savedAyahs=useMemo(()=>{
    const wanted=new Set([...uniqueKeys].filter(k=>/^ayah-\\d+:\\d+$/.test(k)));
    const found:Array<{key:string;page:number;verse:AyahItem}>=[];
    if(!wanted.size)return found;
    for(let page=1;page<=TOTAL_PAGES&&wanted.size;page++){
      for(const verse of getPageVerses(page)){
        const key=`ayah-${verse.chapter}:${verse.verse}`;
        if(wanted.delete(key))found.push({key,page,verse});
      }
    }
    return found;
  },[uniqueKeys]);
  const labelFor=(key:string)=>lists.find(list=>list.keys.includes(key))?.name||"Pribadi";
  const open=(page:number)=>{updateState({readerPage:Math.max(1,Math.min(604,page))});navigate("/reader");};
  return <section className="kmk page" aria-label="Kitab">
    <header className="kmk-heading">
      <div><h1>Kitab</h1><p>Temukan kembali halaman yang ingin kamu baca.</p></div>
      <button className="kmk-icon-btn" aria-label="Cari Surah atau Halaman" onClick={()=>setNavOpen(true)}><ReferenceIcon name="search"/></button>
    </header>
    <section className="kmk-content-section">
      <div className="kmk-section-head"><h2>Penanda</h2><button className="kmk-icon-btn plus" aria-label="Kelola Booklist" onClick={()=>setListOpen(true)}><ReferenceIcon name="plus"/></button></div>
      <div className="kmk-bookmark-cards">
        <button className="kmk-bookmark-card active" onClick={()=>open(lastPage)}>
          <span className="kmk-small-icon"><ReferenceIcon name="calendar" size={17}/></span>
          <span><strong>Sesuai jadwal</strong><small>Lanjut di hal. {lastPage}</small></span>
        </button>
        <button className="kmk-bookmark-card" onClick={()=>bookmarkRef.current?.scrollIntoView({behavior:"smooth",block:"start"})}>
          <span className="kmk-small-icon"><ReferenceIcon name="bookmark" size={17}/></span>
          <span><strong>Pribadi</strong><small>{savedPages.length+savedAyahs.length} item · {lists.length} booklist</small></span>
        </button>
      </div>
    </section>
    <button className="kmk-resume" onClick={()=>open(lastPage)}>
      <span><strong>Lanjut sesuai jadwal</strong><small>Buka target hari yang dipilih.</small><span className="kmk-current-page">Hal. {lastPage} ›</span></span>
      <ReferenceIcon name="arrow-right"/>
    </button>
    <section className="kmk-content-section kmk-choose">
      <h2>Pilih kitab</h2>
      <article className="kmk-chooser">
        <span className="kmk-cover"><ReferenceIcon name="book" size={29}/></span>
        <div><h3>Al-Qur'an</h3><p>Buka mushaf per halaman dengan terjemah, latin &amp; tafsir.</p>
          <button className="kmk-primary" onClick={()=>open(lastPage)}>Pilih mushaf <ReferenceIcon name="arrow-right" size={16}/></button>
        </div>
      </article>
      <div className="kmk-other"><ReferenceIcon name="book"/> Kitab lainnya menyusul.</div>
    </section>
    <section className="kmk-saved" ref={bookmarkRef}>
      <h2>Daftar Penanda Booklist</h2>
      {savedPages.length===0&&savedAyahs.length===0?<p className="kmk-empty">Belum ada penanda di booklist. Ketuk ikon penanda di dalam Mushaf untuk memilih booklist.</p>:
        savedPages.map(n=>{
          const v=getPageVerses(n)[0];
          return <article className="kmk-saved-item" key={n}>
            <div className="kmk-saved-head"><span className="kmk-chip">{labelFor("page-"+n)}</span><span className="kmk-chip soft">Hal. {n} · QS. {v?getChapterMeta(v.chapter)?.transliteration:"Al-Qur'an"}</span><button className="kmk-primary" onClick={()=>open(n)}>Buka Hal. {n} ›</button></div>
            {v&&<><p className="kmk-arabic" lang="ar" dir="rtl">{v.textUthmani}</p><p className="kmk-translation">{v.translationId||"Terjemahan belum tersedia."}</p></>}
          </article>;
        })}
      {savedAyahs.map(({key,page,verse:v})=>
        <article className="kmk-saved-item" key={key}>
          <div className="kmk-saved-head"><span className="kmk-chip">{labelFor(key)}</span>
            <span className="kmk-chip soft">Hal. {page} · QS. {getChapterMeta(v.chapter)?.transliteration||v.chapter}:{v.verse}</span>
            <button className="kmk-primary" onClick={()=>open(page)}>Buka Hal. {page} ›</button></div>
          <p className="kmk-arabic" lang="ar" dir="rtl">{v.textUthmani}</p>
          <p className="kmk-translation">{v.translationId||"Terjemahan belum tersedia."}</p>
        </article>)}
    </section>
    {navOpen&&<ReferenceNavigator onClose={()=>setNavOpen(false)} onGo={open}/>}
    {listOpen&&<ReferenceBooklistSheet page={lastPage} onClose={()=>setListOpen(false)} onSaved={saved=>{
       const next=new Set(bookmarks);if(saved)next.add(lastPage);else next.delete(lastPage);updateState({bookmarkedPages:[...next].sort((a,b)=>a-b)});
    }}/>}
  </section>;
};
export default QuranPage;
