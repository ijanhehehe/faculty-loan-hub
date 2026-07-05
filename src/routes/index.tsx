import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppProvider, useApp } from "@/lib/lending-store";
import { Navbar } from "@/components/lending/Navbar";
import { StudentCatalog, MyBookings } from "@/components/lending/Student";
import { AdminRequests, AdminInventory } from "@/components/lending/Admin";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SIPBAR — Sistem Peminjaman Barang Fakultas" },
      {
        name: "description",
        content:
          "Platform peminjaman barang fakultas dengan verifikasi surat disposisi manual — untuk mahasiswa dan admin Sarpras.",
      },
      { property: "og:title", content: "SIPBAR — Sistem Peminjaman Barang Fakultas" },
      {
        property: "og:description",
        content:
          "Katalog barang, unggah surat disposisi, verifikasi admin, dan pelacakan status peminjaman dalam satu sistem.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: () => (
    <AppProvider>
      <Shell />
    </AppProvider>
  ),
});

type View = "catalog" | "my-bookings" | "requests" | "inventory";

function Shell() {
  const { role } = useApp();
  const [view, setView] = useState<View>("catalog");

  const currentView: View =
    role === "student"
      ? view === "catalog" || view === "my-bookings"
        ? view
        : "catalog"
      : view === "requests" || view === "inventory"
        ? view
        : "requests";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar view={currentView} onViewChange={setView} />
      {currentView === "catalog" && <StudentCatalog />}
      {currentView === "my-bookings" && <MyBookings />}
      {currentView === "requests" && <AdminRequests />}
      {currentView === "inventory" && <AdminInventory />}
      <footer className="border-t border-foreground/10 py-6 text-center text-xs text-muted-foreground">
        SIPBAR · Sarpras & Logistik Fakultas · Demo Prototype
      </footer>
    </div>
  );
}
