import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../shared/context/AuthContext";
export interface ReferenceBooklist {id:string;name:string;keys:string[]}
const initial:ReferenceBooklist[]=[{id:"pribadi",name:"Pribadi",keys:[]},{id:"favorit",name:"Ayat Favorit",keys:[]},{id:"hafalan",name:"Target Hafalan",keys:[]}];
function load(owner:string):ReferenceBooklist[]{
  try {
    const raw=localStorage.getItem("khatmine:ref-booklists:"+owner);
    if(!raw)return initial.map(x=>({...x,keys:[]}));
    const p:unknown=JSON.parse(raw);
    if(!Array.isArray(p))return initial.map(x=>({...x,keys:[]}));
    const valid=p.filter((v:any)=>v&&typeof v.id==="string"&&typeof v.name==="string"&&Array.isArray(v.keys))
      .slice(0,30).map((v:any)=>({id:v.id.slice(0,60),name:v.name.slice(0,36),keys:v.keys.filter((k:any)=>typeof k==="string").slice(0,300)}));
    return valid.length?valid:initial.map(x=>({...x,keys:[]}));
  }catch{return initial.map(x=>({...x,keys:[]}));}
}
export function useReferenceBooklists(){
  const {user,isDemo,loading}=useAuth();
  const owner=isDemo?"demo":user?.uid?"uid:"+user.uid:"guest";
  const [store,setStore]=useState<{owner:string;lists:ReferenceBooklist[]}>(()=>({owner,lists:load(owner)}));
  const lists=store.owner===owner?store.lists:load(owner);
  useEffect(()=>{setStore({owner,lists:load(owner)});},[owner]);
  const mutate=(fn:(v:ReferenceBooklist[])=>ReferenceBooklist[])=>{
    if(loading)return;
    const next=fn(lists);setStore({owner,lists:next});
    try{localStorage.setItem("khatmine:ref-booklists:"+owner,JSON.stringify(next));}catch{}
  };
  const uniqueKeys=useMemo(()=>new Set(lists.flatMap(l=>l.keys)),[lists]);
  const toggle=(id:string,key:string)=>mutate(prev=>prev.map(l=>l.id===id?{...l,keys:l.keys.includes(key)?l.keys.filter(k=>k!==key):[key,...l.keys]}:l));
  const add=(name:string,key?:string)=>{
    const trimmed=name.trim().slice(0,36);if(!trimmed||lists.length>=30)return false;
    mutate(prev=>[{id:"list-"+Date.now(),name:trimmed,keys:key?[key]:[]},...prev]);return true;
  };
  return {lists,uniqueKeys,toggle,add};
}
