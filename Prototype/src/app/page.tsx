"use client";

import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { hidratarSesion, useAppStore } from "@/store/app";
import PortalHome from "@/components/techfix/portal-home";
import LoginView from "@/components/techfix/login-view";
import Dashboard from "@/components/techfix/dashboard";
import { Pie } from "@/components/techfix/pie";

export default function Home() {
  const vista = useAppStore((s) => s.vista);

  useEffect(() => {
    void hidratarSesion();
  }, []);

  const enDashboard = vista === "dashboard";

  return (
    <div
      className={
        enDashboard
          ? "flex h-[100dvh] flex-col overflow-hidden bg-background"
          : "flex min-h-screen flex-col bg-white"
      }
    >
      {vista === "portal" && <PortalHome />}
      {vista === "login" && <LoginView />}
      {enDashboard && <Dashboard />}
      {!enDashboard && <Pie />}
      <Toaster richColors position="top-center" closeButton />
    </div>
  );
}
