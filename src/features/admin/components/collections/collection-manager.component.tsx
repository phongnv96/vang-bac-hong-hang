"use client";

import { useCallback, useEffect, useState } from "react";
import type { Collection } from "@/types/products";
import { useAdminApi, type AdminCall } from "../../lib/use-admin-api";
import { PhotoPicker, type Photo } from "../products/photo-picker.component";
import styles from "../products/styles.module.css";
import own from "./styles.module.css";

type Listed = Collection & { productIds: string[] };
interface Shop {
  collections: Listed[];
  products: { id: string; name: string; image: string; hidden: boolean }[];
}

const NEW: Omit<Listed, "id" | "slug"> = {
  name: "", intro: "", coverUrl: null, startsOn: null, endsOn: null, builtin: false, productIds: [],
};

const shortDay = (day: string) => day.split("-").reverse().join("/");

function when({ startsOn, endsOn }: Collection) {
  if (startsOn && endsOn) return `${shortDay(startsOn)} đến ${shortDay(endsOn)}`;
  if (startsOn) return `Từ ${shortDay(startsOn)}`;
  return endsOn ? `Đến ${shortDay(endsOn)}` : "Quanh năm";
}

export function CollectionManager() {
  const { call, signInDialog } = useAdminApi();
  const [shop, setShop] = useState<Shop | null>(null);
  const [open, setOpen] = useState<Listed | "new" | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      setShop(await call<Shop>("GET", "/collections"));
    } catch (error) {
      setMessage((error as Error).message);
    }
  }, [call]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the answer, not here
    void load();
  }, [load]);

  const done = (said: string) => {
    setOpen(null);
    setMessage(said);
    void load();
  };

  if (open && shop) {
    return (
      <>
        <CollectionForm start={open === "new" ? null : open} products={shop.products} call={call} onDone={done} onClose={() => setOpen(null)} />
        {signInDialog}
      </>
    );
  }

  return (
    <div className={styles.manager}>
      <button type="button" className={styles.main} disabled={!shop} onClick={() => setOpen("new")}>
        Tạo bộ sưu tập
      </button>
      <p role="status" className={styles.message}>
        {message}
      </p>
      {!shop && !message && <p>Đang tải…</p>}
      <ul>
        {shop?.collections.map((collection) => (
          <li key={collection.id} className={own.row}>
            <div className={styles.rowText}>
              <strong>{collection.name}</strong>
              <span>
                {when(collection)} · {collection.productIds.length} món
              </span>
            </div>
            <a href={`/san-pham?dip=${collection.slug}`} target="_blank" rel="noopener" aria-label={`Xem trang ${collection.name}`}>
              Xem
            </a>
            <button type="button" onClick={() => setOpen(collection)}>
              Sửa
            </button>
          </li>
        ))}
      </ul>
      {signInDialog}
    </div>
  );
}

interface CollectionFormProps {
  start: Listed | null;
  products: Shop["products"];
  call: AdminCall;
  onDone: (said: string) => void;
  onClose: () => void;
}

function CollectionForm({ start, products, call, onDone, onClose }: CollectionFormProps) {
  const [draft, setDraft] = useState<Omit<Listed, "id" | "slug">>(start ?? NEW);
  const [cover, setCover] = useState<Photo[]>(
    start?.coverUrl ? [{ key: start.coverUrl, src: start.coverUrl, url: start.coverUrl }] : []
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (change: Partial<typeof draft>) => {
    setError("");
    setDraft((now) => ({ ...now, ...change }));
  };

  async function run(work: () => Promise<string>) {
    setSaving(true);
    try {
      onDone(await work());
    } catch (error) {
      setError((error as Error).message);
      setSaving(false);
    }
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (cover[0] && !cover[0].url) return setError("Ảnh bìa chưa tải lên xong, chờ một chút hoặc bỏ ảnh đó");
    const { name, intro, startsOn, endsOn, productIds } = draft;
    const body = { name, intro, startsOn, endsOn, productIds, coverUrl: cover[0]?.url ?? null };
    void run(async () => {
      await call(start ? "PUT" : "POST", start ? `/collections/${start.id}` : "/collections", body);
      return start ? "Đã lưu thay đổi" : "Đã tạo bộ sưu tập";
    });
  }

  const day = (id: string, label: string, key: "startsOn" | "endsOn") => (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="date" value={draft[key] ?? ""} onChange={(e) => set({ [key]: e.target.value || null })} />
    </div>
  );

  return (
    <form onSubmit={save} className={styles.form} noValidate>
      <div className={styles.formHead}>
        <h2>{start ? "Sửa bộ sưu tập" : "Bộ sưu tập mới"}</h2>
        <button type="button" className={styles.plain} onClick={onClose}>
          Đóng
        </button>
      </div>
      <div className={styles.field}>
        <label htmlFor="ten-bo">Tên bộ</label>
        <input id="ten-bo" type="text" maxLength={80} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
      </div>
      <div className={styles.field}>
        <label htmlFor="gioi-thieu">Một câu giới thiệu, nếu có</label>
        <input id="gioi-thieu" type="text" maxLength={200} value={draft.intro} onChange={(e) => set({ intro: e.target.value })} />
      </div>
      {draft.builtin ? (
        <p>
          {start?.slug === "do-cuoi"
            ? "Bộ này có góc riêng quanh năm, mở từ trang chủ và trang sản phẩm. Hình của góc là cố định."
            : "Khách thấy bộ này quanh năm ở mục Dịp, trong phần lọc của trang sản phẩm."}
        </p>
      ) : (
        <div className={own.days}>
          {day("tu-ngay", "Từ ngày", "startsOn")}
          {day("den-ngay", "Đến hết ngày", "endsOn")}
          <p>Trong khoảng này bộ tự hiện ở trang chủ và đầu trang sản phẩm. Để trống cả hai thì chỉ xem được qua link, lấy ở nút Xem.</p>
        </div>
      )}
      {start?.slug !== "do-cuoi" && (
        <fieldset className={styles.field}>
          <legend>Ảnh bìa, nếu không có thì lấy ảnh món mới nhất</legend>
          <PhotoPicker photos={cover} onChange={setCover} call={call} max={1} />
        </fieldset>
      )}
      <fieldset className={styles.field}>
        <legend>Các món trong bộ ({draft.productIds.length})</legend>
        {!products.length && <p>Chưa có món nào để chọn.</p>}
        <div className={own.pieces}>
          {products.map(({ id, name, image, hidden }) => {
            const chosen = draft.productIds.includes(id);
            return (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={chosen}
                  onChange={() =>
                    set({ productIds: chosen ? draft.productIds.filter((other) => other !== id) : [...draft.productIds, id] })
                  }
                />
                {/* eslint-disable-next-line @next/next/no-img-element -- already small, and only the owner sees it */}
                <img src={image} alt="" loading="lazy" />
                <span>
                  {name}
                  {hidden && " (đang ẩn)"}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {start && !start.builtin && (
        <button
          type="button"
          className={styles.plain}
          disabled={saving}
          onClick={() => {
            if (!window.confirm(`Xóa bộ ${start.name}? Các món trong bộ vẫn còn.`)) return;
            void run(async () => {
              await call("DELETE", `/collections/${start.id}`);
              return `Đã xóa bộ ${start.name}`;
            });
          }}
        >
          Xóa bộ này
        </button>
      )}
      <div className={styles.formFoot}>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className={styles.main} disabled={saving}>
          {saving ? "Đang lưu…" : start ? "Lưu thay đổi" : "Tạo bộ sưu tập"}
        </button>
      </div>
    </form>
  );
}
