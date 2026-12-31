"use client";

import { useState, useEffect } from "react";
import { LoginForm } from "../../components/login-form";
import { AdminDashboard } from "../../components/admin-dashboard";

export function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => res.json())
      .then((data) => setIsLoggedIn(data.loggedIn === true))
      .catch(() => setIsLoggedIn(false));
  }, []);

  if (isLoggedIn === null) return <div className="bg-theme min-h-screen" />;

  if (!isLoggedIn) {
    return <LoginForm onSuccess={() => setIsLoggedIn(true)} />;
  }

  return <AdminDashboard onLogout={() => setIsLoggedIn(false)} />;
}
