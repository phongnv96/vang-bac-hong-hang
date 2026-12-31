"use client";

import { useState, useEffect } from "react";
import { LoginForm } from "../../components/login-form";
import { AdminDashboard } from "../../components/admin-dashboard";
import { CollectionManager } from "../../components/collections";
import { ProductManager } from "../../components/products";
import styles from "./styles.module.css";

const TABS = { gia: "Giá", "san-pham": "Sản phẩm", "bo-suu-tap": "Bộ sưu tập" };
type Tab = keyof typeof TABS;

export function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("gia");

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => res.json())
      .then((data) => {
        const asked = new URLSearchParams(window.location.search).get("muc");
        if (asked && Object.hasOwn(TABS, asked)) setTab(asked as Tab);
        setIsLoggedIn(data.loggedIn === true);
      })
      .catch(() => setIsLoggedIn(false));
  }, []);

  if (isLoggedIn === null) return <div className="bg-theme min-h-screen" />;

  if (!isLoggedIn) {
    return <LoginForm onSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="bg-theme min-h-screen">
      <nav className={styles.tabs} aria-label="Quản lý">
        {(Object.entries(TABS) as [Tab, string][]).map(([key, name]) => (
          <button
            key={key}
            type="button"
            aria-current={tab === key ? "page" : undefined}
            onClick={() => {
              setTab(key);
              window.history.replaceState(null, "", key === "gia" ? "/admin" : `/admin?muc=${key}`);
            }}
          >
            {name}
          </button>
        ))}
      </nav>
      {/* Only hidden, or prices typed and not saved yet would be gone after a look at the pieces */}
      <div hidden={tab !== "gia"}>
        <AdminDashboard onLogout={() => setIsLoggedIn(false)} />
      </div>
      {tab === "san-pham" && <ProductManager />}
      {tab === "bo-suu-tap" && <CollectionManager />}
    </div>
  );
}
