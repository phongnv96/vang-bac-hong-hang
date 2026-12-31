import { z } from "zod";
import { idOf, parseAdminBody, withAdmin } from "@/lib/admin-api";
import { productSchema } from "@/lib/product-schema";
import { deleteProduct, saveProduct, setHidden } from "@/lib/products";

type Context = { params: Promise<{ id: string }> };

export const PUT = withAdmin<Context>(async (request, { params }) => ({
  id: await saveProduct(await parseAdminBody(request, productSchema), await idOf(params)),
}));

// PATCH — ẩn hoặc hiện lại
export const PATCH = withAdmin<Context>(async (request, { params }) => {
  const { hidden } = await parseAdminBody(request, z.object({ hidden: z.boolean() }));
  await setHidden(await idOf(params), hidden);
  return { success: true };
});

export const DELETE = withAdmin<Context>(async (_, { params }) => {
  await deleteProduct(await idOf(params));
  return { success: true };
});
