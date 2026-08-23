"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

function AuthSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas">
      <div
        className="size-10 animate-spin rounded-full border-2 border-brand/20 border-t-brand"
        aria-label="Loading"
      />
    </div>
  );
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isReady, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isReady, isAuthenticated, router]);

  if (!isReady || !isAuthenticated) {
    return <AuthSpinner />;
  }

  return children;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isReady, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isReady && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isReady, isAuthenticated, router]);

  if (!isReady || isAuthenticated) {
    return <AuthSpinner />;
  }

  return children;
}
