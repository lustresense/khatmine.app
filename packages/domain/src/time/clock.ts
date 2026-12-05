import type {Language} from '../types';
export function sameDay(a:Date,b:Date):boolean{return a.toDateString()===b.toDateString()}
export function getGreetingKey(now=new Date()):'gM'|'gS'|'gA'|'gN'{const h=now.getHours();return h<11?'gM':h<15?'gS':h<19?'gA':'gN'}
export function getDayHeaders(lang:Language):string[]{return lang==='en'?['Su','Mo','Tu','We','Th','Fr','Sa']:['Ah','Se','Se','Ra','Ka','Ju','Sa']}
export function getGregorianMonths(lang:Language):string[]{return lang==='en'?['January','February','March','April','May','June','July','August','September','October','November','December']:['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']}
export function getLocaleCode(lang:Language):string{return lang==='en'?'en-GB':'id-ID'}
