import { useState } from "react";
import { useApp } from "@/lib/lending-store";
import { Building2, GraduationCap, ShieldCheck, KeyRound, User, AlertCircle } from "lucide-react";

export function LoginPage() {
  const { login } = useApp();
  const [mode, setMode] = useState<"student" | "admin">("student");
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login({ id, password });
    if (!res.ok) setError(res.error ?? "Login gagal.");
  };

  const fillDemo = (which: "student" | "admin") => {
    setMode(which);
    if (which === "student") {
      setId("22010101");
      setPassword("mahasiswa");
    } else {
      setId("admin_sarpras");
      setPassword("admin");
    }
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground grid lg:grid-cols-2">
      {/* Brand side */}
      <div className="hidden lg:flex flex-col justify-between bg-foreground text-background p-10 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute bottom-0 -left-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="h-11 w-11 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wide">SIPBAR</div>
            <div className="text-[11px] text-background/60">Sistem Peminjaman Barang Fakultas</div>
          </div>
        </div>

        <div className="relative">
          <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary/20 text-primary text-[11px] font-semibold border border-primary/30 mb-4">
            Terintegrasi dengan SIMA
          </div>
          <h1 className="text-4xl font-bold leading-tight">
            Portal Peminjaman<br />
            Sarana & Prasarana<br />
            <span className="text-primary">Fakultas</span>
          </h1>
          <p className="mt-4 text-sm text-background/70 max-w-md">
            Ajukan peminjaman barang secara digital dengan verifikasi surat disposisi manual.
            Login menggunakan akun SIMA (Sistem Informasi Mahasiswa) Anda.
          </p>
        </div>

        <div className="relative text-[11px] text-background/50">
          © 2026 Fakultas · Unit Sarpras & Logistik
        </div>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center p-6 lg:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-md bg-foreground text-background flex items-center justify-center">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">SIPBAR</div>
              <div className="text-[11px] text-muted-foreground">Sistem Peminjaman Barang Fakultas</div>
            </div>
          </div>

          <h2 className="text-2xl font-bold">Masuk ke Akun Anda</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Gunakan kredensial SIMA untuk mengakses sistem.
          </p>

          {/* Role selector */}
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-lg bg-secondary p-1">
            <button
              type="button"
              onClick={() => setMode("student")}
              className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition ${
                mode === "student"
                  ? "bg-background shadow-sm text-primary"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              <GraduationCap className="h-4 w-4" /> Mahasiswa
            </button>
            <button
              type="button"
              onClick={() => setMode("admin")}
              className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition ${
                mode === "admin"
                  ? "bg-background shadow-sm text-primary"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              <ShieldCheck className="h-4 w-4" /> Admin Sarpras
            </button>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                {mode === "student" ? "NIM (Nomor Induk Mahasiswa)" : "NIP / Username"}
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  required
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  placeholder={mode === "student" ? "cth. 22010101" : "cth. admin_sarpras"}
                  className="w-full rounded-md border border-foreground/20 bg-background pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Password</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-foreground/20 bg-background pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-md bg-destructive/10 border border-destructive/30 text-destructive px-3 py-2 text-xs">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition"
            >
              Masuk ke SIPBAR
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 rounded-lg border border-dashed border-foreground/20 bg-secondary/50 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-foreground/60 mb-2">
              Kredensial Demo
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="w-full text-left rounded-md bg-background border border-foreground/10 px-3 py-2 text-xs hover:border-primary/50 transition"
              >
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-3.5 w-3.5 text-primary" />
                  <span className="font-semibold">Login Mahasiswa</span>
                  <span className="text-muted-foreground">(NIM: 22010101)</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("admin")}
                className="w-full text-left rounded-md bg-background border border-foreground/10 px-3 py-2 text-xs hover:border-primary/50 transition"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  <span className="font-semibold">Login Admin</span>
                  <span className="text-muted-foreground">(Username: admin_sarpras)</span>
                </div>
              </button>
            </div>
            <div className="mt-2 text-[10px] text-muted-foreground">
              Klik salah satu untuk mengisi form otomatis. Password apa pun diterima pada mode demo.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
