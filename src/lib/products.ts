import { cache } from "react";
import { GOLD, NEW_DAYS } from "@/configs/products";
import { AdminError } from "@/lib/admin-api";
import { db, inTransaction, isMissingReference } from "@/lib/db";
import { dropImages } from "@/lib/image-store";
import { getCalendarDateString } from "@/lib/prices-date";
import { lowest, sellPrices } from "@/lib/product-pricing";
import type { ProductInput } from "@/lib/product-schema";
import type { PriceRow } from "@/types/prices";
import type { Material, Price, Product, PublicProduct, Size } from "@/types/products";

const select = (ofSize: string) => `
  SELECT p.id, p.code, p.name, p.kind, p.material, p.material_note AS "materialNote", p.audiences, p.pricing, p.stone,
         p.description, p.featured, p.hidden, to_json(p.created_at) AS "createdAt", to_json(p.updated_at) AS "updatedAt",
         (SELECT coalesce(json_agg(json_build_object('id', s.id, 'label', s.label, 'weight', s.weight::float8,
                   ${ofSize}) ORDER BY s.position), '[]')
            FROM product_sizes s WHERE s.product_id = p.id) AS sizes,
         (SELECT coalesce(json_agg(i.url ORDER BY i.position), '[]') FROM product_images i WHERE i.product_id = p.id) AS images,
         (SELECT coalesce(json_agg(c.collection_id), '[]') FROM collection_products c WHERE c.product_id = p.id) AS "collectionIds"
  FROM products p`;

const FOR_OWNER = select("'quantity', s.quantity, 'labour', s.labour, 'price', s.price");
/**
 * The number of pieces and the labour do not leave the database for a visitor's page: nothing there can let them slip.
 * So the sum is made here, the same as in priceOf. $1: what the shop asks today per chỉ, by material.
 */
const FOR_VISITORS = `${select(`'inStock', s.quantity > 0, 'total', CASE p.pricing
                     WHEN 'fixed' THEN s.price
                     WHEN 'weight' THEN round(($1::jsonb ->> p.material)::numeric * s.weight / 1000) * 1000 + s.labour END`)}
  WHERE NOT p.hidden`;

type VisibleProduct = Omit<Product, "sizes"> & {
  sizes: (Pick<Size, "id" | "label" | "weight"> & { inStock: boolean; total: number | null })[];
};

/** Today's, and only today's: without them a piece says to ask. */
export const todayBoard = cache(async (): Promise<PriceRow[]> => {
  const { rows } = await db.query<{ prices: PriceRow[] }>("SELECT prices FROM gold_prices WHERE date = $1", [
    getCalendarDateString(),
  ]);
  return rows[0]?.prices ?? [];
});

export const todaySellPrices = async (): Promise<Map<Material, number>> => sellPrices(await todayBoard());

/** Of what is sold by weight, for FOR_VISITORS. */
async function goldPrices(): Promise<string> {
  const sell = await todaySellPrices();
  return JSON.stringify(Object.fromEntries(GOLD.map((material) => [material, sell.get(material)])));
}

/** For the owner. */
export async function listAllProducts(): Promise<Product[]> {
  return (await db.query<Product>(`${FOR_OWNER} ORDER BY p.created_at DESC`)).rows;
}

/** Field by field, so that nothing new on Product reaches a visitor unnoticed. */
function toPublic(product: VisibleProduct): PublicProduct {
  const sizes = product.sizes.map((size) => ({
    id: size.id,
    label: size.label,
    weight: size.weight,
    inStock: size.inStock,
    price: (size.total && product.pricing !== "ask" ? { kind: product.pricing, total: size.total } : { kind: "ask" }) as Price,
  }));
  return {
    id: product.id,
    code: product.code,
    name: product.name,
    kind: product.kind,
    material: product.material,
    materialNote: product.materialNote,
    pricing: product.pricing,
    audiences: product.audiences,
    stone: product.stone,
    description: product.description,
    featured: product.featured,
    createdAt: product.createdAt,
    images: product.images,
    collectionIds: product.collectionIds,
    sizes,
    inStock: sizes.some((size) => size.inStock),
    from: lowest(sizes),
    isNew: Date.now() - Date.parse(product.createdAt) < NEW_DAYS * 24 * 60 * 60 * 1000,
  };
}

/** For visitors. shortcut: reads every visible piece, page in SQL beyond about a thousand */
export const listPublicProducts = cache(async (): Promise<PublicProduct[]> => {
  const { rows } = await db.query<VisibleProduct>(`${FOR_VISITORS} ORDER BY p.created_at DESC`, [await goldPrices()]);
  return rows.map(toPublic);
});

/** Once per request, for the page and its metadata alike. */
export const getPublicProduct = cache(async (code: number): Promise<PublicProduct | null> => {
  const { rows } = await db.query<VisibleProduct>(`${FOR_VISITORS} AND p.code = $2`, [await goldPrices(), code]);
  return rows[0] ? toPublic(rows[0]) : null;
});

const notFound = () => new AdminError(404, "Không tìm thấy món này");

/** Creates a piece, or with `editing` replaces it. Returns its id. */
export async function saveProduct(input: ProductInput, editing?: string): Promise<string> {
  const { productId, unused } = await inTransaction(async (client) => {
    let id = editing;
    if (id) {
      const { rows } = await client.query<{ same: boolean }>(
        "SELECT updated_at = $2::timestamptz AS same FROM products WHERE id = $1 FOR UPDATE",
        [id, input.updatedAt]
      );
      if (!rows[0]) throw notFound();
      if (!rows[0].same) throw new AdminError(409, "Món này đã được lưu hoặc sửa ở nơi khác. Đóng lại rồi bấm Sửa để xem bản mới nhất.");
    } else {
      // The same form sent again because the answer got lost: every upload has an address of its own
      const twin = await client.query<{ product_id: string }>("SELECT product_id FROM product_images WHERE url = $1 AND position = 1", [
        input.images[0],
      ]);
      id = twin.rows[0]?.product_id;
    }
    const values = [
      input.name, input.kind, input.material, input.material === "khac" ? input.materialNote : "", input.audiences,
      input.pricing, input.stone, input.description, input.featured,
    ];
    const { rows } = id
      ? await client.query(
          `UPDATE products SET name = $1, kind = $2, material = $3, material_note = $4, audiences = $5, pricing = $6,
                  stone = $7, description = $8, featured = $9, updated_at = now() WHERE id = $10 RETURNING id`,
          [...values, id]
        )
      : await client.query(
          `INSERT INTO products (name, kind, material, material_note, audiences, pricing, stone, description, featured)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
          values
        );
    if (!rows[0]) throw notFound();
    const productId: string = rows[0].id;

    // Sizes keep their id, so that a sale tapped on an older screen still finds its size. What was sold while the form was
    // open stays sold: only the owner's own change to the number is added.
    const kept: string[] = [];
    for (const [position, size] of input.sizes.entries()) {
      const fields = [
        productId, size.label, size.quantity,
        size.weight,
        input.pricing === "weight" ? size.labour : null,
        input.pricing === "fixed" ? size.price : null,
        position,
      ];
      const updated = size.id
        ? await client.query(
            `UPDATE product_sizes SET label = $2, quantity = GREATEST(0, quantity + $3 - COALESCE($9::int, quantity)), weight = $4, labour = $5, price = $6, position = $7
             WHERE product_id = $1 AND id = $8 RETURNING id`,
            [...fields, size.id, size.quantityWas ?? null]
          )
        : null;
      const row =
        updated?.rows[0] ??
        (
          await client.query(
            `INSERT INTO product_sizes (product_id, label, quantity, weight, labour, price, position)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
            fields
          )
        ).rows[0];
      kept.push(row.id);
    }
    await client.query("DELETE FROM product_sizes WHERE product_id = $1 AND id <> ALL($2)", [productId, kept]);

    const old = await client.query<{ url: string }>("DELETE FROM product_images WHERE product_id = $1 RETURNING url", [productId]);
    await client.query(
      "INSERT INTO product_images (product_id, url, position) SELECT $1, url, n FROM unnest($2::text[]) WITH ORDINALITY AS t(url, n)",
      [productId, input.images]
    );
    await client.query("DELETE FROM collection_products WHERE product_id = $1", [productId]);
    await client.query("INSERT INTO collection_products (collection_id, product_id) SELECT DISTINCT unnest($2::uuid[]), $1::uuid", [
      productId,
      input.collectionIds,
    ]);
    return { productId, unused: old.rows.map((row) => row.url).filter((url) => !input.images.includes(url)) };
  }).catch((error) => {
    throw isMissingReference(error) ? new AdminError(400, "Bộ sưu tập không còn nữa, hãy chọn lại") : error;
  });
  await dropImages(unused);
  return productId;
}

export async function setHidden(id: string, hidden: boolean): Promise<void> {
  const { rowCount } = await db.query("UPDATE products SET hidden = $2 WHERE id = $1", [id, hidden]);
  if (!rowCount) throw notFound();
}

export async function deleteProduct(id: string): Promise<void> {
  const urls = await inTransaction(async (client) => {
    const { rows } = await client.query<{ hidden: boolean }>("SELECT hidden FROM products WHERE id = $1 FOR UPDATE", [id]);
    if (!rows[0]) throw notFound();
    if (!rows[0].hidden) throw new AdminError(409, "Hãy ẩn món này trước khi xóa hẳn");
    const images = await client.query<{ url: string }>("SELECT url FROM product_images WHERE product_id = $1", [id]);
    await client.query("DELETE FROM products WHERE id = $1", [id]);
    return images.rows.map((row) => row.url);
  });
  await dropImages(urls);
}

/** One less of a size. In one statement: two taps at once cannot sell the same piece twice. */
export async function sellOne(id: string, sizeId: string): Promise<number> {
  const { rows } = await db.query<{ quantity: number }>(
    "UPDATE product_sizes SET quantity = quantity - 1 WHERE id = $1 AND product_id = $2 AND quantity > 0 RETURNING quantity",
    [sizeId, id]
  );
  if (!rows[0]) throw new AdminError(409, "Món này đã hết hàng");
  return rows[0].quantity;
}
