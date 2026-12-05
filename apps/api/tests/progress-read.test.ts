import {expect,test} from "bun:test";
import {progressResponse} from "../src/routes/progress.ts";
import {syncStore} from "../src/routes/sync.ts";
test("progress GET awaits asynchronous storage and retains missing semantics",async()=>{
 const read=syncStore.read;
 try {
  syncStore.read=async(id:string)=>id==="account-a"?{version:1,progressData:{currentPage:17},updatedAt:"2026-11-08"}:undefined;
  const user={uid:"account-a",email:"",name:"",picture:""};
  const response=await progressResponse(user);expect(response.status).toBe(200);expect((await response.json()).data.progress.currentPage).toBe(17);
  expect((await progressResponse({...user,uid:"account-b"})).status).toBe(404);
 } finally {syncStore.read=read;}
});
