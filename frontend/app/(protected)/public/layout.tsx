"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/app//lib/auth-store";


export default function ProtectedLayout({ children }: { children: ReactNode }) {
  
  const router = useRouter();
  const pathname = usePathname();

  const status = useAuthStore((s) => s.status);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const refresh = useAuthStore((s) => s.refresh);

  // Kick refresh exactly once after mount/SSR
  useEffect(() => {
    if (status === "idle") {
      refresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // If definitely unauthenticated, navigate to /login (don’t try if already there)
  useEffect(() => {
    if (status === "unauthenticated" && pathname !== "/login") {
      const qs = new URLSearchParams({ redirect: pathname });
      router.replace(`/login?${qs.toString()}`);
    }
  }, [status, router, pathname]);

  if (status === "idle" || status === "loading") {
    return <div style={{ padding: 24 }}>
      {/* <CenterScreenLoader /> */}
     
    </div>;
  }

  // If not authed, we already triggered a redirect; render nothing so navigation can complete
  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}


