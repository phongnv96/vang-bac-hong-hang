import { cache } from "react";
import { z } from "zod";
import { AdminError } from "@/lib/admin-api";
import { inSeason, slugOf } from "@/lib/collection-season";
import { db, inTransaction, isMissingReference } from "@/lib/db";
import { dropImages } from "@/lib/image-store";
import { isOwnImage } from "@/lib/image-type";
import { getCalendarDateString } from "@/lib/prices-date";
import type { Collection, PublicProduct } from "@/types/products";

const day = z.iso.date("Ngày không hợp lệ").nullable();

export const collectionSchema = z
  .object({
    name: z.string().trim().min(1, "Chưa nhập tên bộ sưu tập").max(80, "Tên quá dài"),
    intro: z.string().trim().max(200, "Câu giới thiệu quá dài"),
    coverUrl: z.string().refine(isOwnImage, "Ảnh không hợp lệ").nullable(),
    startsOn: day,
    endsOn: day,
    productIds: z.array(z.uuid()).max(1000),
  })
  .refine(({ startsOn, endsOn }) => !startsOn || !endsOn || startsOn <= endsOn, "Ngày kết thúc phải sau ngày bắt đầu");

export type CollectionInput = z.infer<typeof collectionSchema>;

const SELECT = `
  SELECT id, slug, name, intro, cover_url AS "coverUrl", starts_on::text AS "startsOn", ends_on::text AS "endsOn", builtin
  FROM collections ORDER BY builtin DESC, ends_on DESC NULLS LAST, name`;

export const listCollections = cache(async (): Promise<Collection[]> => (await db.query<Collection>(SELECT)).rows);

/** Today's collections that have something on show. */
export const seasonWith = (products: PublicProduct[], collections: Collection[]) =>
  inSeason(collections, getCalendarDateString()).filter(({ id }) => products.some((p) => p.collectionIds.includes(id)));

/** For the owner, with the pieces of each. */
export async function listCollectionsWithProducts(): Promise<(Collection & { productIds: string[] })[]> {
  const [collections, { rows }] = await Promise.all([
    listCollections(),
    db.query<{ collection_id: string; product_id: string }>("SELECT collection_id, product_id FROM collection_products"),
  ]);
  return collections.map((collection) => ({
    ...collection,
    productIds: rows.filter((row) => row.collection_id === collection.id).map((row) => row.product_id),
  }));
}

/** Creates a collection, or with `id` changes it. Its address stays: it may have been sent to people. */
export async function saveCollection(input: CollectionInput, id?: string): Promise<string> {
  const { collectionId, unused } = await inTransaction(async (client) => {
    let collectionId = id;
    let unused: string[] = [];
    if (id) {
      const { rows } = await client.query<{ cover_url: string | null; builtin: boolean }>(
        "SELECT cover_url, builtin FROM collections WHERE id = $1 FOR UPDATE",
        [id]
      );
      if (!rows[0]) throw new AdminError(404, "Không tìm thấy bộ sưu tập này");
      const { builtin, cover_url } = rows[0];
      await client.query("UPDATE collections SET name = $2, intro = $3, cover_url = $4, starts_on = $5, ends_on = $6 WHERE id = $1", [
        id, input.name, input.intro, input.coverUrl, builtin ? null : input.startsOn, builtin ? null : input.endsOn,
      ]);
      if (cover_url && cover_url !== input.coverUrl) unused = [cover_url];
      await client.query("DELETE FROM collection_products WHERE collection_id = $1", [id]);
    } else {
      const base = slugOf(input.name);
      const taken = new Set(
        (await client.query<{ slug: string }>("SELECT slug FROM collections WHERE starts_with(slug, $1)", [base])).rows.map(
          (row) => row.slug
        )
      );
      let slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      const { rows } = await client.query<{ id: string }>(
        "INSERT INTO collections (slug, name, intro, cover_url, starts_on, ends_on) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
        [slug, input.name, input.intro, input.coverUrl, input.startsOn, input.endsOn]
      );
      collectionId = rows[0].id;
    }
    await client.query("INSERT INTO collection_products (collection_id, product_id) SELECT DISTINCT $1::uuid, unnest($2::uuid[])", [
      collectionId, input.productIds,
    ]);
    return { collectionId: collectionId!, unused };
  }).catch((error) => {
    throw isMissingReference(error) ? new AdminError(400, "Có món không còn nữa, hãy chọn lại") : error;
  });
  await dropImages(unused);
  return collectionId;
}

export async function deleteCollection(id: string): Promise<void> {
  const { rows } = await db.query<{ cover_url: string | null }>(
    "DELETE FROM collections WHERE id = $1 AND NOT builtin RETURNING cover_url",
    [id]
  );
  if (!rows[0]) {
    const { rowCount } = await db.query("SELECT 1 FROM collections WHERE id = $1", [id]);
    throw rowCount
      ? new AdminError(409, "Đây là lối vào của trang sản phẩm, đổi tên được nhưng không xóa được")
      : new AdminError(404, "Không tìm thấy bộ sưu tập này");
  }
  if (rows[0].cover_url) await dropImages([rows[0].cover_url]);
}
