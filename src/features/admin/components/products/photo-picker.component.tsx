"use client";

import { useEffect, useRef } from "react";
import { MAX_PHOTOS } from "@/configs/products";
import type { AdminCall } from "../../lib/use-admin-api";
import { shrinkPhoto } from "../../lib/shrink-photo";
import styles from "./styles.module.css";

export interface Photo {
  key: string;
  src: string; // to show; the address in the store once `url` is there
  url?: string;
  file?: File;
  error?: string;
}

interface PhotoPickerProps {
  photos: Photo[];
  onChange: (change: (photos: Photo[]) => Photo[]) => void;
  call: AdminCall;
  max?: number;
}

export function PhotoPicker({ photos, onChange, call, max = MAX_PHOTOS }: PhotoPickerProps) {
  const previews = useRef<string[]>([]);
  useEffect(() => {
    const made = previews.current;
    return () => made.forEach((src) => URL.revokeObjectURL(src));
  }, []);

  const update = (key: string, change: Partial<Photo>) =>
    onChange((all) => all.map((photo) => (photo.key === key ? { ...photo, ...change } : photo)));

  async function send(key: string, file: File) {
    update(key, { error: undefined });
    let small: Blob;
    try {
      small = await shrinkPhoto(file);
    } catch {
      update(key, { error: "Máy này không đọc được ảnh này", file: undefined });
      return;
    }
    try {
      const body = new FormData();
      body.set("file", small, "anh.jpg");
      const { url } = await call<{ url: string }>("POST", "/images", body);
      update(key, { url, file: undefined });
    } catch (error) {
      update(key, { error: (error as Error).message });
    }
  }

  function add(files: File[]) {
    const added = files.slice(0, max - photos.length).map((file) => {
      const src = URL.createObjectURL(file);
      previews.current.push(src);
      return { key: src, src, file };
    });
    onChange((all) => [...all, ...added]);
    added.forEach(({ key, file }) => void send(key, file));
  }

  return (
    <div>
      <ul className={styles.photos}>
        {photos.map((photo, i) => (
          <li key={photo.key} className={styles.photo}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a file of this device has no address to optimise */}
            <img src={photo.src} alt={`Ảnh ${i + 1}`} />
            {!photo.url && (
              <span className={styles.photoState} role="status">
                {photo.error ?? "Đang tải lên…"}
                {photo.error && photo.file && (
                  <button type="button" onClick={() => send(photo.key, photo.file!)}>
                    Thử lại
                  </button>
                )}
              </span>
            )}
            <span className={styles.photoActions}>
              {i === 0 ? (
                <span>{max > 1 && "Ảnh chính"}</span>
              ) : (
                <button
                  type="button"
                  aria-label={`Đưa ảnh ${i + 1} lên trước`}
                  onClick={() => onChange((all) => all.map((p, n) => (n === i - 1 ? all[i] : n === i ? all[i - 1] : p)))}
                >
                  ← Lên trước
                </button>
              )}
              <button
                type="button"
                aria-label={`Bỏ ảnh ${i + 1}`}
                onClick={() => onChange((all) => all.filter((p) => p.key !== photo.key))}
              >
                Bỏ
              </button>
            </span>
          </li>
        ))}
        {photos.length < max && (
          <li>
            <label className={styles.addPhoto}>
              <input
                type="file"
                accept="image/*"
                multiple={max > 1}
                className="sr-only"
                onChange={(event) => {
                  add([...(event.target.files ?? [])]);
                  event.target.value = "";
                }}
              />
              Chụp hoặc chọn ảnh
            </label>
          </li>
        )}
      </ul>
    </div>
  );
}
