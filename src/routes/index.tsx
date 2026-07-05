import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppProvider, useApp } from "@/lib/lending-store";
import { Navbar, type StudentView, type AdminView } from "@/components/lending/Navbar";
import { StudentCatalog, MyBookings } from "@/components/lending/Student";
import { AdminRequests, AdminInventory } from "@/components/lending/Admin";
import { LoginPage } from "@/components/lending/Login";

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

function Shell() {
  const { user } = useApp();
  if (!user) return <LoginPage />;
  return user.role === "student" ? <StudentDashboard /> : <AdminDashboard />;
}

function StudentDashboard() {
  const [view, setView] = useState<StudentView>("catalog");
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar variant="student" view={view} onViewChange={setView} />
      {view === "catalog" ? <StudentCatalog /> : <MyBookings />}
      <footer className="border-t border-foreground/10 py-6 text-center text-xs text-muted-foreground">
        SIPBAR · Portal Mahasiswa · Terintegrasi dengan SIMA
      </footer>
    </div>
  );
}

function AdminDashboard() {
  const [view, setView] = useState<AdminView>("requests");
  return (
    <div className="min-h-screen bg-secondary/40 text-foreground">
      <Navbar variant="admin" view={view} onViewChange={setView} />
      {view === "requests" ? <AdminRequests /> : <AdminInventory />}
      <footer className="border-t border-foreground/10 py-6 text-center text-xs text-muted-foreground">
        SIPBAR · Dashboard Sarpras & Logistik Fakultas
      </footer>
    </div>
  );
}
