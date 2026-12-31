import { z } from "zod";
import { idOf, parseAdminBody, withAdmin } from "@/lib/admin-api";
import { sellOne } from "@/lib/products";

// POST — vừa bán một chiếc
export const POST = withAdmin<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { sizeId } = await parseAdminBody(request, z.object({ sizeId: z.uuid() }));
  return { quantity: await sellOne(await idOf(params), sizeId) };
});
