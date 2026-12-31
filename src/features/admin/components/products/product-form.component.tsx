"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AUDIENCES, GOLD, KINDS, MATERIALS } from "@/configs/products";
import { parseMoney } from "@/lib/product-pricing";
import type { Audience, Kind, Material, Pricing } from "@/types/products";
import { emptySize, formatMoney, keepUnfinished, preview, toInput, usualPricing } from "../../lib/product-draft";
import type { ProductDraft, SizeDraft, Unfinished } from "../../lib/product-draft";
import type { AdminCall } from "../../lib/use-admin-api";
import { PhotoPicker, type Photo } from "./photo-picker.component";
import styles from "./styles.module.css";

const PRICINGS: Record<Pricing, string> = { weight: "Theo cân nặng", fixed: "Giá cố định", ask: "Báo giá riêng" };

interface ProductFormProps {
  start: Unfinished;
  collections: { id: string; name: string }[];
  sell: Partial<Record<Material, number>>;
  call: AdminCall;
  onSaved: () => void;
  onClose: () => void;
}

/** A group of large buttons instead of a drop-down: every choice in sight, one tap each. */
function Choices<T extends string>(props: {
  legend: string;
  hint?: string;
  names: Record<T, string>;
  chosen: T[];
  onToggle: (value: T) => void;
  disabled?: (value: T) => boolean;
  single?: boolean;
  children?: ReactNode;
}) {
  return (
    <fieldset className={styles.field}>
      <legend>
        {props.legend} {props.hint && <small>{props.hint}</small>}
      </legend>
      <div className={styles.choices}>
        {(Object.entries(props.names) as [T, string][]).map(([value, name]) => (
          <label key={value} className={styles.choice}>
            <input
              type={props.single ? "radio" : "checkbox"}
              name={props.legend}
              checked={props.chosen.includes(value)}
              disabled={props.disabled?.(value)}
              onChange={() => props.onToggle(value)}
            />
            <span>{name}</span>
          </label>
        ))}
      </div>
      {props.children}
    </fieldset>
  );
}

const toggle = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

export function ProductForm({ start, collections, sell, call, onSaved, onClose }: ProductFormProps) {
  const [draft, setDraft] = useState(() => ({
    ...start.draft,
    // A collection deleted since would have no button to take it off again, and no save would go through
    collectionIds: start.draft.collectionIds.filter((id) => collections.some((collection) => collection.id === id)),
  }));
  const [photos, setPhotos] = useState<Photo[]>(() => start.images.map((url) => ({ key: url, src: url, url })));
  const [several, setSeveral] = useState(start.draft.sizes.length > 1 || start.draft.sizes[0].label !== "");
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const images = photos.flatMap((photo) => photo.url ?? []);
  const uploading = photos.some((photo) => !photo.url && !photo.error);

  useEffect(() => {
    if (touched) keepUnfinished(start.id, { id: start.id, draft, images: photos.flatMap((photo) => photo.url ?? []) });
  }, [touched, draft, photos, start.id]);

  const set = (change: Partial<ProductDraft>) => {
    setTouched(true);
    setError("");
    setDraft((now) => ({ ...now, ...change }));
  };
  const setSize = (at: number, change: Partial<SizeDraft>) =>
    set({ sizes: draft.sizes.map((size, i) => (i === at ? { ...size, ...change } : size)) });

  const shown = preview(draft, sell);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (uploading) return setError("Ảnh đang tải lên, chờ một chút rồi bấm lại");
    if (photos.some((photo) => photo.error)) return setError("Có ảnh chưa tải lên được: thử lại hoặc bỏ ảnh đó");
    const { input, error } = toInput(draft, images);
    if (!input) return setError(error);
    setSaving(true);
    try {
      await call(start.id ? "PUT" : "POST", start.id ? `/products/${start.id}` : "/products", input);
      keepUnfinished(start.id, null);
      onSaved();
    } catch (error) {
      setError((error as Error).message);
      setSaving(false);
    }
  }

  const text = (id: string, label: string, value: string, onChange: (value: string) => void, over: object = {}) => (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} {...over} />
    </div>
  );
  // Groups the digits while typing; anything else stays as it is and is refused on saving
  const money = (typed: string) => {
    const n = parseMoney(typed);
    return n === null ? typed : formatMoney(n);
  };

  return (
    <form onSubmit={save} className={styles.form} noValidate>
      <div className={styles.formHead}>
        <h2>{start.id ? "Sửa món" : "Đăng món mới"}</h2>
        <button type="button" className={styles.plain} onClick={onClose}>
          Đóng
        </button>
      </div>

      <PhotoPicker
        photos={photos}
        call={call}
        onChange={(change) => {
          setTouched(true);
          setError("");
          setPhotos(change);
        }}
      />

      {text("ten", "Tên món", draft.name, (name) => set({ name }), { maxLength: 120 })}

      <Choices<Kind> single legend="Là món gì?" names={KINDS} chosen={draft.kind ? [draft.kind] : []} onToggle={(kind) => set({ kind })} />

      <Choices<Material>
        single
        legend="Bằng gì?"
        names={MATERIALS}
        chosen={draft.material ? [draft.material] : []}
        onToggle={(material) => set({ material, pricing: usualPricing(material) })}
      >
        {draft.material === "khac" &&
          text("chat-lieu", "Tên chất liệu", draft.materialNote, (materialNote) => set({ materialNote }), { maxLength: 80 })}
      </Choices>

      <Choices<Audience>
        legend="Cho ai?"
        hint="chọn được nhiều"
        names={AUDIENCES}
        chosen={draft.audiences}
        onToggle={(value) => set({ audiences: toggle(draft.audiences, value) })}
      />

      {collections.length > 0 && (
        <Choices<string>
          legend="Dịp nào?"
          hint="không bắt buộc"
          names={Object.fromEntries(collections.map((c) => [c.id, c.name]))}
          chosen={draft.collectionIds}
          onToggle={(value) => set({ collectionIds: toggle(draft.collectionIds, value) })}
        />
      )}

      <Choices<Pricing>
        single
        legend="Tính giá"
        names={PRICINGS}
        chosen={[draft.pricing]}
        disabled={(value) =>
          value === "weight" && draft.material !== null && !(GOLD as readonly string[]).includes(draft.material)
        }
        onToggle={(pricing) => set({ pricing })}
      />

      {draft.sizes.map((size, i) => (
        <fieldset key={size.id ?? i} className={several ? styles.size : styles.oneSize}>
          <legend className={several ? undefined : "sr-only"}>{several ? `Cỡ ${i + 1}` : "Số lượng và giá"}</legend>
          {several && text(`co-${i}`, "Tên cỡ", size.label, (label) => setSize(i, { label }), { placeholder: "ví dụ 12", maxLength: 40 })}
          {text(`so-luong-${i}`, "Số lượng", size.quantity, (quantity) => setSize(i, { quantity }), { inputMode: "numeric" })}
          {draft.pricing !== "fixed" &&
            text(
              `nang-${i}`,
              draft.pricing === "ask" ? "Trọng lượng (chỉ), nếu muốn ghi" : "Trọng lượng (chỉ)",
              size.weight,
              (weight) => setSize(i, { weight }),
              { inputMode: "decimal", placeholder: "ví dụ 1,5" }
            )}
          {draft.pricing === "weight" &&
            text(`cong-${i}`, "Tiền công (đồng)", size.labour, (labour) => setSize(i, { labour: money(labour) }), {
              inputMode: "numeric",
              placeholder: "không lấy thì nhập 0",
            })}
          {draft.pricing === "fixed" &&
            text(`gia-${i}`, "Giá (đồng)", size.price, (price) => setSize(i, { price: money(price) }), { inputMode: "numeric" })}
          {several && draft.sizes.length > 1 && (
            <button type="button" className={styles.plain} onClick={() => set({ sizes: draft.sizes.filter((_, n) => n !== i) })}>
              Bỏ cỡ này
            </button>
          )}
        </fieldset>
      ))}
      <button
        type="button"
        className={styles.plain}
        onClick={() => {
          setSeveral(true);
          // The next size mostly differs in weight only
          const last = draft.sizes[draft.sizes.length - 1];
          set({ sizes: [...draft.sizes, { ...emptySize(), labour: last.labour, price: last.price }] });
        }}
      >
        {several ? "Thêm cỡ" : "Món này có nhiều cỡ"}
      </button>

      <p className={styles.preview} aria-live="polite">
        Khách sẽ thấy:{" "}
        <strong>
          {shown.price.kind === "ask"
            ? "Nhắn Zalo hỏi giá"
            : `${shown.several ? "Từ " : shown.price.kind === "weight" ? "Khoảng " : ""}${formatMoney(shown.price.total)} đ`}
        </strong>
        {shown.reason && <span>{shown.reason}</span>}
      </p>

      {text("da", "Loại đá, nếu có", draft.stone, (stone) => set({ stone }), { maxLength: 120 })}
      <div className={styles.field}>
        <label htmlFor="mo-ta">Mô tả, nếu có</label>
        <textarea id="mo-ta" rows={4} maxLength={2000} value={draft.description} onChange={(e) => set({ description: e.target.value })} />
      </div>
      <label className={styles.check}>
        <input type="checkbox" checked={draft.featured} onChange={(e) => set({ featured: e.target.checked })} />
        Món nổi bật, được ô ảnh lớn
      </label>

      <div className={styles.formFoot}>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className={styles.main} disabled={saving}>
          {saving ? "Đang lưu…" : start.id ? "Lưu thay đổi" : "Đăng món"}
        </button>
      </div>
    </form>
  );
}
