"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleLoginButton } from "@/features/customer/components/google-login-button";

export default function LoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  // Check if already logged in via cookie
  useEffect(() => {
    const profileCookie = document.cookie
      .split("; ")
      .find((c) => c.startsWith("customer_profile="));
    if (profileCookie) {
      router.replace("/tai-khoan");
    } else {
      setChecking(false);
    }
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-theme">
        <div className="animate-pulse text-primary text-2xl">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-theme px-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="heading text-primary text-5xl sm:text-6xl sm:whitespace-nowrap sm:-mx-12">
            Vàng Bạc Hồng Hằng
          </h1>
          <p className="text-muted-foreground text-sm">
            Đăng nhập để theo dõi danh mục tích lũy vàng bạc
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-card border border-border rounded-lg p-8 space-y-6 shadow-xl shadow-black/30">
          <h2 className="heading text-card-foreground text-center text-4xl">
            Đăng nhập
          </h2>

          <div className="space-y-3">
            <GoogleLoginButton />

            {/* Zalo Button (Coming Soon) */}
            <span
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-md border border-border bg-secondary/30 text-muted-foreground opacity-60 cursor-not-allowed"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.568 8.16c-.18 0-.348.048-.498.144l-5.1 3.46V8.64c0-.264-.216-.48-.48-.48h-.48c-.264 0-.48.216-.48.48v6.72c0 .264.216.48.48.48h.48c.264 0 .48-.216.48-.48v-3.12l5.1 3.456c.15.096.318.144.498.144.384 0 .72-.312.72-.72V8.88c0-.408-.336-.72-.72-.72z" />
              </svg>
              <span className="text-sm font-medium">Zalo (Sắp ra mắt)</span>
            </span>
          </div>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Bằng việc đăng nhập, bạn đồng ý với điều khoản sử dụng
            </p>
          </div>
        </div>

        {/* Back link */}
        <div className="text-center">
          <a
            href="/"
            className="text-sm text-primary/80 hover:text-primary transition-colors underline underline-offset-4"
          >
            ← Quay lại trang chủ
          </a>
        </div>
      </div>
    </div>
  );
}
