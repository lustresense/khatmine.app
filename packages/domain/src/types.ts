export type ProfileId='santri'|'pekerja'|'night'|'merata'|'custom'; export type Language='id'|'en';
export interface ReadingSlotRatio{name:string;p:number} export interface CustomSlot{name:string;pages:number} export interface ReadingProfileDefinition{id:ProfileId;icon:string;slots:Array<[string,number]>}
export interface HijriDate{year:number;month:number;day:number} export interface GregorianDateParts{year:number;month:number;day:number}
export interface ScheduleDay{date:string;h:HijriDate;ps:number;pe:number;dp:number;sessions:{name:string;pages:number}[]}
export interface KhatamPlanResult{rem:number;days:number;ppd:number;start:string;end:string;schedule:ScheduleDay[];profile:ProfileId;slots:ReadingSlotRatio[]}
export type CheckedMap=Record<string,boolean>; export interface ProgressStats{total:number;done:number;sTot:number;sDone:number;pct:number}
