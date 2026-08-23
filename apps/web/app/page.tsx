"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const router = useRouter();
  const { isReady, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isReady) return;
    router.replace(isAuthenticated ? "/dashboard" : "/login");
  }, [isReady, isAuthenticated, router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas">
      <div
        className="size-10 animate-spin rounded-full border-2 border-brand/20 border-t-brand"
        aria-label="Loading"
      />
    </div>
  );
}
