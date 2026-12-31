import { z } from "zod";
import { AUDIENCES, GOLD, KINDS, MATERIALS, MAX_PHOTOS } from "@/configs/products";
import { isOwnImage } from "@/lib/image-type";
import type { Audience, Kind, Material } from "@/types/products";

const oneOf = <T extends string>(names: Record<T, unknown>, error: string) =>
  z.enum(Object.keys(names) as [T, ...T[]], { error });
const money = z.number().int().min(0, "Số tiền không hợp lệ").max(1e12, "Số tiền quá lớn").nullable();

const sizeSchema = z.object({
  id: z.uuid().optional(),
  label: z.string().trim().max(40, "Tên cỡ quá dài"),
  quantity: z.number({ error: "Chưa nhập số lượng" }).int().min(0, "Số lượng không hợp lệ").max(100_000),
  quantityWas: z.number().int().min(0).optional(), // in stock when the form was opened
  weight: z.number().positive("Trọng lượng không hợp lệ").max(1000, "Trọng lượng quá lớn").multipleOf(0.001, "Trọng lượng ghi tối đa 3 số lẻ").nullable(),
  labour: money,
  price: money,
});

export const productSchema = z
  .object({
    name: z.string().trim().min(1, "Chưa nhập tên món").max(120, "Tên món quá dài"),
    kind: oneOf<Kind>(KINDS, "Chưa chọn là món gì"),
    material: oneOf<Material>(MATERIALS, "Chưa chọn chất liệu"),
    materialNote: z.string().trim().max(80, "Tên chất liệu quá dài"),
    audiences: z.array(oneOf<Audience>(AUDIENCES, "Chưa chọn món này cho ai")).min(1, "Chưa chọn món này cho ai").max(3),
    pricing: z.enum(["weight", "fixed", "ask"], { error: "Chưa chọn cách tính giá" }),
    stone: z.string().trim().max(120, "Phần đá quá dài"),
    description: z.string().trim().max(2000, "Mô tả quá dài"),
    featured: z.boolean(),
    updatedAt: z.iso.datetime({ offset: true }).nullable(), // of the piece as the form was opened with it; null: a new one
    collectionIds: z.array(z.uuid()).max(50),
    images: z
      .array(z.string().refine(isOwnImage, "Ảnh không hợp lệ"))
      .min(1, "Chưa có ảnh")
      .max(MAX_PHOTOS, `Tối đa ${MAX_PHOTOS} ảnh`),
    sizes: z.array(sizeSchema).min(1, "Chưa nhập số lượng").max(30, "Quá nhiều cỡ"),
  })
  .superRefine(({ pricing, material, sizes }, context) => {
    const refuse = (message: string) => context.addIssue({ code: "custom", message });
    if (pricing === "weight") {
      if (!(GOLD as readonly string[]).includes(material)) refuse(`${MATERIALS[material]} chưa tính theo cân nặng được`);
      if (sizes.some((size) => size.weight === null)) refuse("Chưa nhập trọng lượng");
      if (sizes.some((size) => size.labour === null)) refuse("Chưa nhập tiền công, không lấy tiền công thì nhập 0");
    }
    if (pricing === "fixed" && sizes.some((size) => !size.price)) refuse("Chưa nhập giá");
    const labels = new Set(sizes.map((size) => size.label.toLowerCase()));
    if (sizes.length > 1 && (labels.has("") || labels.size < sizes.length)) refuse("Mỗi cỡ cần một tên riêng");
  });

export type ProductInput = z.infer<typeof productSchema>;
