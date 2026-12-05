import {expect,test} from "bun:test";
import {apiClient} from "./apiClient";
test("demo and blank credentials reject before fetch; unavailable checkout fails closed",async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=(async()=>{calls++;return Response.json({data:{}})}) as typeof fetch;
 try {
  await expect(apiClient.loadProfile({uid:"demo:udin",email:"udin@example.invalid",displayName:"Udin"},"synthetic-fixture")).rejects.toThrow();
  await expect(apiClient.loadProgress({uid:"account-a",email:"",displayName:"A"},"")).rejects.toThrow();
  await expect(apiClient.createDemoOrder("fixture",1,[])).rejects.toThrow();
  expect(calls).toBe(0);
 }finally{globalThis.fetch=original;}
});
