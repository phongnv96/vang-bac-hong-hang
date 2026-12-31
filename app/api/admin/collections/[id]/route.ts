import { idOf, parseAdminBody, withAdmin } from "@/lib/admin-api";
import { collectionSchema, deleteCollection, saveCollection } from "@/lib/collections";

type Context = { params: Promise<{ id: string }> };

export const PUT = withAdmin<Context>(async (request, { params }) => ({
  id: await saveCollection(await parseAdminBody(request, collectionSchema), await idOf(params)),
}));

export const DELETE = withAdmin<Context>(async (_, { params }) => {
  await deleteCollection(await idOf(params));
  return { success: true };
});
