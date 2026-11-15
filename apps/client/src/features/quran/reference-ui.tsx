import React from "react";
type GlyphName="search"|"calendar"|"bookmark"|"book"|"plus"|"arrow-right"|"arrow-left"|"chevron-down"|"close"|"check"|"play"|"pause";
export function ReferenceIcon({name,size=20,filled=false}:{name:GlyphName;size?:number;filled?:boolean}) {
  const paths:Record<GlyphName,React.ReactNode>={
    search:<><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></>,
    calendar:<><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></>,
    bookmark:<path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>,
    book:<path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>,
    plus:<path d="M12 5v14M5 12h14"/>,
    "arrow-right":<path d="M5 12h14m-7-7l7 7-7 7"/>,
    "arrow-left":<path d="M15 19l-7-7 7-7"/>,
    "chevron-down":<path d="M19 9l-7 7-7-7"/>,
    close:<path d="M6 18L18 6M6 6l12 12"/>,
    check:<path d="m5 12 4 4L19 6"/>,
    play:<path d="M8 5v14l11-7z"/>,
    pause:<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
export function PageBookIcon({page}:{page:number}) {
  return <svg className="kmr-book-leaves" width="32" height="20" viewBox="0 0 32 20" fill="none" aria-hidden="true">
    <path d="M16 4.5C12.8 3 7.5 2.8 3 3.8V16.8C7.5 15.8 12.8 16 16 17.5V4.5Z" stroke="currentColor" strokeWidth={page%2===0?2:1.1} strokeLinejoin="round"/>
    <path d="M16 4.5C19.2 3 24.5 2.8 29 3.8V16.8C24.5 15.8 19.2 16 16 17.5V4.5Z" stroke="currentColor" strokeWidth={page%2===1?2:1.1} strokeLinejoin="round"/>
    <path d="M6.5 7.5H12.5M6.5 10.5H12.5M6.5 13.5H11M19.5 7.5H25.5M19.5 10.5H25.5M21 13.5H25.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity=".55"/>
  </svg>;
}
