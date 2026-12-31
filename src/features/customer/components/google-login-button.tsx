"use client";

import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { loginWithGoogle } from "@/lib/customer-api";

type GoogleId = {
  initialize: (options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, string>) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export function GoogleLoginButton() {
  const router = useRouter();
  const button = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(
    CLIENT_ID ? "" : "Đăng nhập chưa được cấu hình, vui lòng quay lại sau."
  );

  const login = useCallback(
    async (credential: string) => {
      setPending(true);
      setError("");
      try {
        await loginWithGoogle(credential);
        router.replace("/tai-khoan");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
        setPending(false);
      }
    },
    [router]
  );

  const render = useCallback(() => {
    const google = window.google?.accounts.id;
    if (!google || !button.current || !CLIENT_ID) return;
    google.initialize({ client_id: CLIENT_ID, callback: (r) => void login(r.credential) });
    google.renderButton(button.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "signin_with",
      width: String(Math.min(button.current.offsetWidth, 400)), // Google takes 400 at most
      locale: "vi",
    });
  }, [login]);

  // The script is already there when this page is opened a second time
  useEffect(render, [render]);

  return (
    <div className="space-y-3">
      {CLIENT_ID ? (
        <Script
          src="https://accounts.google.com/gsi/client?hl=vi"
          onReady={render}
          onError={() =>
            setError(
              "Không tải được nút đăng nhập của Google. Kiểm tra mạng hoặc tắt trình chặn quảng cáo, rồi tải lại trang."
            )
          }
        />
      ) : null}
      <div ref={button} className="flex justify-center" role="group" aria-label="Đăng nhập bằng Google" />
      {pending ? (
        <p className="text-center text-sm text-muted-foreground" role="status">
          Đang đăng nhập...
        </p>
      ) : null}
      {error ? (
        <p
          className="bg-destructive/20 border border-destructive/50 rounded-md p-3 text-sm text-destructive-foreground"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
