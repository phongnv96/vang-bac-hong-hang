import { parseAdminBody, withAdmin } from "@/lib/admin-api";
import { db } from "@/lib/db";
import { productSchema } from "@/lib/product-schema";
import { listAllProducts, saveProduct, todaySellPrices } from "@/lib/products";

// GET — mọi món, kể cả món đã ẩn, và những gì form đăng món cần
export const GET = withAdmin(async () => {
  const [products, collections, sell] = await Promise.all([
    listAllProducts(),
    db.query<{ id: string; name: string }>("SELECT id, name FROM collections ORDER BY builtin DESC, name"),
    todaySellPrices(),
  ]);
  return { products, collections: collections.rows, sell: Object.fromEntries(sell) };
});

// POST — đăng món mới
export const POST = withAdmin(async (request) => ({ id: await saveProduct(await parseAdminBody(request, productSchema)) }), 201);
