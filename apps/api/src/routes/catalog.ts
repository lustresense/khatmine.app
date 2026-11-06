import { PRODUCTS } from "../../../../src/shared/data/products.ts";
export function catalogResponse():Response{return Response.json({status:200,data:{count:PRODUCTS.length,items:PRODUCTS}})}
