import AppShell from "@/components/AppShell";
import HydrationGate from "@/components/HydrationGate";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HydrationGate
      fallback={
        <div className="min-h-screen grid place-items-center text-ink-400 text-sm">
          Loading workspace…
        </div>
      }
    >
      <AppShell>{children}</AppShell>
    </HydrationGate>
  );
}
