"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatCode } from "@/lib/product-pricing";
import type { Material, Product } from "@/types/products";
import { emptyDraft, fromProduct, keepUnfinished, readUnfinished, type Unfinished } from "../../lib/product-draft";
import { useAdminApi } from "../../lib/use-admin-api";
import { ProductForm } from "./product-form.component";
import styles from "./styles.module.css";

interface Shop {
  products: Product[];
  collections: { id: string; name: string }[];
  sell: Partial<Record<Material, number>>;
}

export function ProductManager() {
  const { call, signInDialog } = useAdminApi();
  const [shop, setShop] = useState<Shop | null>(null);
  const [open, setOpen] = useState<Unfinished | null>(null);
  const [unfinished, setUnfinished] = useState<Unfinished[]>([]);
  const [message, setMessage] = useState("");
  const [choosing, setChoosing] = useState<string | null>(null); // piece whose sold size is being asked for
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);

  /** `said`: what was just done. It stays true when only the list could not be fetched again. */
  const load = useCallback(
    async (said = "") => {
      setUnfinished(readUnfinished());
      try {
        setShop(await call<Shop>("GET", "/products"));
        if (said) setMessage(said);
      } catch (error) {
        setMessage(said ? `${said}. Chưa tải lại được danh sách, số bên dưới có thể đã cũ.` : (error as Error).message);
      }
    },
    [call]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the answer, not here
    void load();
  }, [load]);

  /** Does something to a piece, says what came of it and shows the pieces as they are now. */
  async function act(work: () => Promise<string>) {
    setBusy(true);
    const said = await work().catch((error: Error) => error.message);
    setMessage(said);
    await load(said);
    setBusy(false);
  }

  const sold = (product: Product, sizeId: string) => {
    setChoosing(null);
    return act(async () => {
      const { quantity } = await call<{ quantity: number }>("POST", `/products/${product.id}/sold`, { sizeId });
      const label = product.sizes.find((size) => size.id === sizeId)?.label;
      return `${product.name}${label ? `, cỡ ${label}` : ""}: ${quantity ? `còn ${quantity}` : "đã hết hàng"}`;
    });
  };

  if (open && shop) {
    return (
      <>
        <ProductForm
          key={open.id ?? "new"}
          start={open}
          collections={shop.collections}
          sell={shop.sell}
          call={call}
          onClose={() => {
            setOpen(null);
            setUnfinished(readUnfinished());
          }}
          onSaved={() => {
            setOpen(null);
            // Busy until the list is fresh: a form opened from the old one would bring the old piece back
            void act(async () => (open.id ? "Đã lưu thay đổi" : "Đã đăng, khách xem được ngay"));
          }}
        />
        {signInDialog}
      </>
    );
  }

  const row = (product: Product) => {
    const inStock = product.sizes.filter((size) => size.quantity > 0);
    return (
      <li key={product.id} className={styles.row}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already small, and only the owner sees it */}
        <img src={product.images[0]} alt="" loading="lazy" />
        <div className={styles.rowText}>
          <strong>{product.name}</strong>
          <span>
            {formatCode(product.code)} ·{" "}
            {product.sizes.map((size) => (size.label ? `cỡ ${size.label}: ${size.quantity}` : `còn ${size.quantity}`)).join(", ")}
          </span>
        </div>
        <div className={styles.rowActions}>
          {!product.hidden && (
            <button
              type="button"
              disabled={busy || !inStock.length}
              aria-label={`Vừa bán một ${product.name}`}
              onClick={() =>
                product.sizes.length > 1 ? setChoosing(choosing === product.id ? null : product.id) : sold(product, inStock[0].id)
              }
            >
              {inStock.length ? "−1" : "Hết"}
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setMessage("");
              // What was left unfinished, as long as the piece has not changed since
              const kept = unfinished.find(({ id, draft }) => id === product.id && draft.updatedAt === product.updatedAt);
              setOpen(kept ?? { id: product.id, draft: fromProduct(product), images: product.images });
            }}
          >
            Sửa
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              act(async () => {
                await call("PATCH", `/products/${product.id}`, { hidden: !product.hidden });
                return product.hidden ? `${product.name} đã hiện lại` : `${product.name} đã ẩn khỏi web`;
              })
            }
          >
            {product.hidden ? "Hiện lại" : "Ẩn"}
          </button>
          {product.hidden && (
            <button type="button" disabled={busy} onClick={() => setDeleting(product)}>
              Xóa hẳn
            </button>
          )}
        </div>
        {choosing === product.id && (
          <div className={styles.sizesSold}>
            <span>Vừa bán cỡ nào?</span>
            {inStock.map((size) => (
              <button key={size.id} type="button" disabled={busy} onClick={() => sold(product, size.id)}>
                {size.label}
              </button>
            ))}
          </div>
        )}
      </li>
    );
  };

  const shown = shop?.products.filter((product) => !product.hidden) ?? [];
  const hidden = shop?.products.filter((product) => product.hidden) ?? [];

  return (
    <div className={styles.manager}>
      <button
        type="button"
        className={styles.main}
        disabled={!shop || busy}
        onClick={() => {
          setMessage("");
          // One new piece at a time: an empty form would write over the one begun
          setOpen(unfinished.find(({ id }) => id === null) ?? { id: null, draft: emptyDraft(), images: [] });
        }}
      >
        Đăng món mới
      </button>
      {shop &&
        unfinished.map((work) => (
          <div key={work.id ?? "new"} className={styles.unfinished}>
            <p>
              {work.id ? "Bạn đang sửa dở" : "Bạn đang nhập dở"} {work.draft.name.trim() || "một món"}.
            </p>
            <button type="button" disabled={busy} onClick={() => setOpen(work)}>
              {work.id ? "Sửa tiếp" : "Nhập tiếp"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!window.confirm("Bỏ phần đang nhập dở này?")) return;
                keepUnfinished(work.id, null);
                setUnfinished(readUnfinished());
              }}
            >
              Bỏ
            </button>
          </div>
        ))}
      <p role="status" className={styles.message}>
        {message}
      </p>
      {!shop && !message && <p>Đang tải…</p>}
      {shop && !shown.length && <p>Chưa có món nào trên web.</p>}
      <ul>{shown.map(row)}</ul>
      {hidden.length > 0 && (
        <details>
          <summary>Đã ẩn ({hidden.length})</summary>
          <ul>{hidden.map(row)}</ul>
        </details>
      )}

      <AlertDialog open={deleting !== null} onOpenChange={(value) => !value && setDeleting(null)}>
        <AlertDialogContent className="text-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa hẳn {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>Ảnh và thông tin món này sẽ mất, không lấy lại được.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Giữ lại</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const product = deleting!;
                void act(async () => {
                  await call("DELETE", `/products/${product.id}`);
                  return `Đã xóa ${product.name}`;
                });
              }}
            >
              Xóa hẳn
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {signInDialog}
    </div>
  );
}
