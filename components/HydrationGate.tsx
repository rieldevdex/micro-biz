"use client";

import { useStore } from "@/lib/store";

/**
 * Renders children only after the Zustand store has hydrated from localStorage.
 * Prevents hydration mismatches between SSR (no localStorage) and client.
 *
 * Reads `hydrated` flag set by zustand-persist's `onRehydrateStorage` callback.
 * On the server, `hydrated` is always false → fallback renders.
 * On the client's first render, it's also false until persist completes →
 * still renders fallback → no SSR/CSR markup mismatch.
 */
export default function HydrationGate({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const hydrated = useStore((s) => s.hydrated);
  if (!hydrated) return <>{fallback ?? null}</>;
  return <>{children}</>;
}
