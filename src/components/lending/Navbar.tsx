import { useApp, type Role } from "@/lib/lending-store";
import { GraduationCap, ShieldCheck, Building2 } from "lucide-react";

export function Navbar({
  view,
  onViewChange,
}: {
  view: "catalog" | "my-bookings" | "requests" | "inventory";
  onViewChange: (v: "catalog" | "my-bookings" | "requests" | "inventory") => void;
}) {
  const { role, setRole } = useApp();

  const studentTabs = [
    { id: "catalog", label: "Katalog Barang" },
    { id: "my-bookings", label: "Peminjaman Saya" },
  ] as const;
  const adminTabs = [
    { id: "requests", label: "Verifikasi Permintaan" },
    { id: "inventory", label: "Manajemen Inventaris" },
  ] as const;

  const tabs = role === "student" ? studentTabs : adminTabs;

  const changeRole = (r: Role) => {
    setRole(r);
    onViewChange(r === "student" ? "catalog" : "requests");
  };

  return (
    <header className="border-b border-foreground/10 bg-background sticky top-0 z-40">
      <div className="mx-auto max-w-7xl px-6 py-3 flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-foreground text-background flex items-center justify-center">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold">SIPBAR</div>
            <div className="text-[11px] text-muted-foreground">
              Sistem Peminjaman Barang Fakultas
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1 ml-6">
          {tabs.map((t) => {
            const active = view === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onViewChange(t.id)}
                className={`px-3 py-2 text-sm rounded-md transition-colors ${
                  active
                    ? "text-primary font-semibold border-b-2 border-primary rounded-none"
                    : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 rounded-md border border-foreground/15 p-1">
          <button
            onClick={() => changeRole("student")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded-md transition ${
              role === "student"
                ? "bg-primary text-primary-foreground"
                : "text-foreground/70 hover:bg-secondary"
            }`}
          >
            <GraduationCap className="h-4 w-4" /> Student View
          </button>
          <button
            onClick={() => changeRole("admin")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded-md transition ${
              role === "admin"
                ? "bg-primary text-primary-foreground"
                : "text-foreground/70 hover:bg-secondary"
            }`}
          >
            <ShieldCheck className="h-4 w-4" /> Admin View
          </button>
        </div>
      </div>

      <div className="md:hidden border-t border-foreground/10 px-6 py-2 flex gap-1 overflow-x-auto">
        {tabs.map((t) => {
          const active = view === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onViewChange(t.id)}
              className={`px-3 py-1.5 text-xs rounded-md whitespace-nowrap ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/70 hover:bg-secondary"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { cls: string; label: string }> = {
    pending: {
      cls: "bg-primary/15 text-primary border border-primary/30",
      label: "Pending Verification",
    },
    approved: {
      cls: "bg-success/15 text-success border border-success/30",
      label: "Approved (Ready to Pick Up)",
    },
    active: {
      cls: "bg-foreground text-background",
      label: "Active (Item with User)",
    },
    rejected: {
      cls: "bg-destructive/15 text-destructive border border-destructive/40",
      label: "Rejected",
    },
    returned: {
      cls: "bg-muted text-foreground/70 border border-foreground/15",
      label: "Returned",
    },
  };
  const s = map[status] ?? map.pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.cls}`}>
      {s.label}
    </span>
  );
}
