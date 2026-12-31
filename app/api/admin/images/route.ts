import { NextResponse } from "next/server";
import { adminRequired, isAdmin } from "@/lib/admin-session";
import { storeImage } from "@/lib/image-store";
import { imageType } from "@/lib/image-type";

const MAX_BYTES = 4 * 1024 * 1024;
const tooLarge = () => NextResponse.json({ error: "Ảnh quá lớn, tối đa 4 MB" }, { status: 413 });

// POST — tải một ảnh sản phẩm lên
export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) return adminRequired();
    // The form around the file adds a little
    if (Number(request.headers.get("content-length")) > MAX_BYTES + 10_000) return tooLarge();

    const file = (await request.formData().catch(() => null))?.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Thiếu ảnh" }, { status: 400 });
    if (file.size > MAX_BYTES) return tooLarge();

    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = imageType(bytes);
    if (!type) return NextResponse.json({ error: "Chỉ nhận ảnh JPG, PNG hoặc WebP" }, { status: 415 });

    return NextResponse.json({ url: await storeImage(bytes, type) }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/images] Error:", error);
    return NextResponse.json({ error: "Chưa lưu được ảnh, vui lòng thử lại" }, { status: 500 });
  }
}
