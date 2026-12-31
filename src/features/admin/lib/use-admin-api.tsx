"use client";

import { useCallback, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { LoginForm } from "../components/login-form";

/**
 * Calls the admin API. When the session has run out, the sign-in opens on top of whatever is on the screen and the same
 * call goes out again afterwards: nothing typed is lost.
 */
export function useAdminApi() {
  const [asking, setAsking] = useState(false);
  const waiting = useRef<((signedIn: boolean) => void)[]>([]);

  const signIn = useCallback(() => {
    setAsking(true);
    return new Promise<boolean>((resolve) => waiting.current.push(resolve));
  }, []);

  const settle = (signedIn: boolean) => {
    setAsking(false);
    waiting.current.splice(0).forEach((resolve) => resolve(signedIn));
  };

  const call = useCallback(
    async <T,>(method: string, path: string, body?: object): Promise<T> => {
      const form = body instanceof FormData;
      const send = () =>
        fetch(`/api/admin${path}`, {
          method,
          headers: body && !form ? { "Content-Type": "application/json" } : undefined,
          body: form ? body : body && JSON.stringify(body),
        }).catch(() => {
          throw new Error("Không có mạng, vui lòng thử lại");
        });
      let res = await send();
      while (res.status === 401) {
        if (!(await signIn())) throw new Error("Cần đăng nhập lại để tiếp tục");
        res = await send();
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Lỗi máy chủ, vui lòng thử lại");
      return data;
    },
    [signIn]
  );

  const signInDialog = (
    <Dialog open={asking} onOpenChange={(open) => !open && settle(false)}>
      <DialogContent className="block w-screen max-w-none sm:max-w-none h-dvh overflow-y-auto rounded-none border-0 p-0">
        <DialogTitle className="sr-only">Đăng nhập lại</DialogTitle>
        <DialogDescription className="sr-only">Phiên đăng nhập đã hết. Phần đang nhập vẫn còn nguyên.</DialogDescription>
        <LoginForm onSuccess={() => settle(true)} />
      </DialogContent>
    </Dialog>
  );

  return { call, signInDialog };
}

export type AdminCall = ReturnType<typeof useAdminApi>["call"];
