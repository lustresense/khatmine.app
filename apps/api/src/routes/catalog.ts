import { PRODUCTS } from "../data/products";
export function catalogResponse(): Response {
  return Response.json({ status: 200, data: { count: PRODUCTS.length, items: PRODUCTS } });
}
