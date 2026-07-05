import { useApp } from "@/lib/lending-store";
import { Building2, LogOut, GraduationCap, ShieldCheck } from "lucide-react";

export type StudentView = "catalog" | "my-bookings";
export type AdminView = "requests" | "inventory";

export function Navbar({
  variant,
  view,
  onViewChange,
}:
  | { variant: "student"; view: StudentView; onViewChange: (v: StudentView) => void }
  | { variant: "admin"; view: AdminView; onViewChange: (v: AdminView) => void }) {
  const { user, logout } = useApp();
  if (!user) return null;

  const isAdmin = variant === "admin";

  const studentTabs: { id: StudentView; label: string }[] = [
    { id: "catalog", label: "Katalog Barang" },
    { id: "my-bookings", label: "Peminjaman Saya" },
  ];
  const adminTabs: { id: AdminView; label: string }[] = [
    { id: "requests", label: "Verifikasi Permintaan" },
    { id: "inventory", label: "Manajemen Inventaris" },
  ];

  return (
    <header className={`border-b sticky top-0 z-40 ${isAdmin ? "bg-foreground text-background border-foreground" : "bg-background text-foreground border-foreground/10"}`}>
      <div className="mx-auto max-w-7xl px-6 py-3 flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className={`h-10 w-10 rounded-md flex items-center justify-center ${isAdmin ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}>
            <Building2 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold flex items-center gap-2">
              SIPBAR
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${isAdmin ? "bg-primary text-primary-foreground" : "bg-primary/15 text-primary border border-primary/30"}`}>
                {isAdmin ? "ADMIN" : "MAHASISWA"}
              </span>
            </div>
            <div className={`text-[11px] ${isAdmin ? "text-background/60" : "text-muted-foreground"}`}>
              {isAdmin ? "Dashboard Sarpras & Logistik" : "Portal Peminjaman Mahasiswa"}
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1 ml-6">
          {(isAdmin ? adminTabs : studentTabs).map((t) => {
            const active = view === (t.id as string);
            const activeCls = isAdmin
              ? "text-primary font-semibold border-b-2 border-primary rounded-none"
              : "text-primary font-semibold border-b-2 border-primary rounded-none";
            const inactiveCls = isAdmin
              ? "text-background/70 hover:text-background"
              : "text-foreground/70 hover:text-foreground";
            return (
              <button
                key={t.id}
                onClick={() => (onViewChange as (v: string) => void)(t.id)}
                className={`px-3 py-2 text-sm rounded-md transition-colors ${active ? activeCls : inactiveCls}`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${isAdmin ? "bg-primary text-primary-foreground" : "bg-primary/15 text-primary"}`}>
              {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
            </div>
            <div className="leading-tight text-right">
              <div className="text-xs font-semibold">{user.name}</div>
              <div className={`text-[10px] ${isAdmin ? "text-background/60" : "text-muted-foreground"}`}>{user.id}</div>
            </div>
          </div>
          <button
            onClick={logout}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition ${
              isAdmin
                ? "border-background/30 text-background hover:bg-background/10"
                : "border-foreground/20 text-foreground hover:bg-secondary"
            }`}
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        </div>
      </div>

      <div className={`md:hidden border-t px-6 py-2 flex gap-1 overflow-x-auto ${isAdmin ? "border-background/15" : "border-foreground/10"}`}>
        {(isAdmin ? adminTabs : studentTabs).map((t) => {
          const active = view === (t.id as string);
          return (
            <button
              key={t.id}
              onClick={() => (onViewChange as (v: string) => void)(t.id)}
              className={`px-3 py-1.5 text-xs rounded-md whitespace-nowrap ${
                active
                  ? "bg-primary text-primary-foreground"
                  : isAdmin
                    ? "text-background/70 hover:bg-background/10"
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
