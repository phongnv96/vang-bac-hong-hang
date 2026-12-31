import { parseAdminBody, withAdmin } from "@/lib/admin-api";
import { collectionSchema, listCollectionsWithProducts, saveCollection } from "@/lib/collections";
import { listAllProducts } from "@/lib/products";

// GET — mọi bộ sưu tập, và các món để chọn vào
export const GET = withAdmin(async () => {
  const [collections, products] = await Promise.all([listCollectionsWithProducts(), listAllProducts()]);
  return { collections, products: products.map(({ id, name, images, hidden }) => ({ id, name, image: images[0], hidden })) };
});

export const POST = withAdmin(
  async (request) => ({ id: await saveCollection(await parseAdminBody(request, collectionSchema)) }),
  201
);
