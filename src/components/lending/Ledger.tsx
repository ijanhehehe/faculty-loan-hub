import { useEffect, useState } from "react";
import {
  Activity,
  ArrowDown,
  Blocks,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useApp, verifyChain as verifyLedgerChain, type ChainVerification, type LedgerBlock } from "@/lib/lending-store";

const actionLabels: Record<LedgerBlock["action"], string> = {
  GENESIS: "Genesis Block",
  BOOKING_CREATED: "Permintaan Dibuat",
  BOOKING_APPROVED: "Permintaan Disetujui",
  ITEM_HANDED_OVER: "Barang Diserahkan",
  BOOKING_REJECTED: "Permintaan Ditolak",
  ITEM_RETURNED: "Barang Dikembalikan",
};

function shortenHash(hash: string) {
  return `${hash.slice(0, 12)}…${hash.slice(-8)}`;
}

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? timestamp : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "medium" });
}

export function LedgerExplorer({ showAdminControls = false }: { showAdminControls?: boolean }) {
  const { user, ledger, bookings, tamperDemoBooking, resetDemoData } = useApp();
  const [integrity, setIntegrity] = useState<ChainVerification | null>(null);
  const [query, setQuery] = useState("");
  const [searchResult, setSearchResult] = useState<{ block: LedgerBlock; valid: boolean } | { error: string } | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void verifyLedgerChain(ledger, bookings).then((result) => {
      if (active) setIntegrity(result);
    }).catch(() => {
      if (active) setIntegrity({ isValid: false, brokenBlockIndex: 0 });
    });
    return () => {
      active = false;
    };
  }, [ledger, bookings]);

  const copyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedHash(hash);
      window.setTimeout(() => setCopiedHash(null), 1800);
    } catch {
      setCopiedHash(null);
    }
  };

  const verifyInput = () => {
    const value = query.trim().toLowerCase();
    if (!value) {
      setSearchResult({ error: "Masukkan Tx Hash atau Booking ID." });
      return;
    }
    const byHash = ledger.find((block) => block.hash.toLowerCase() === value);
    const booking = bookings.find((entry) => entry.id.toLowerCase() === value);
    const byBooking = booking
      ? [...ledger].reverse().find((block) => block.bookingId === booking.id)
      : undefined;
    const block = byHash ?? byBooking;
    if (!block) {
      setSearchResult({ error: "Transaksi tidak ditemukan di ledger." });
      return;
    }
    setSearchResult({ block, valid: integrity?.isValid === true });
  };

  const onAdminTest = () => {
    if (integrity?.isValid) tamperDemoBooking();
    else void resetDemoData();
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-primary mb-2">
            <Blocks className="h-5 w-5" />
            <span className="text-xs font-bold uppercase">SIPBAR · Audit Ledger</span>
          </div>
          <h1 className="text-2xl font-bold">Blockchain Explorer</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Jejak transaksi peminjaman, tersambung melalui hash SHA-256.
          </p>
        </div>
        {showAdminControls && user?.role === "admin" && (
          <button
            type="button"
            onClick={onAdminTest}
            disabled={!integrity}
            className="inline-flex items-center gap-2 border border-foreground/20 px-3 py-2 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
          >
            <Activity className="h-4 w-4" />
            {integrity?.isValid ? "Simulasi Manipulasi Data (Test Integrity)" : "Pulihkan Data Demo"}
          </button>
        )}
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8" aria-label="Ringkasan jaringan">
        <div className="border border-foreground/15 bg-card p-4">
          <div className="text-xs text-muted-foreground">Total Blocks</div>
          <div className="mt-1 text-2xl font-bold">{ledger.length}</div>
        </div>
        <div className="border border-foreground/15 bg-card p-4">
          <div className="text-xs text-muted-foreground">Status Integritas Rantai</div>
          <div className={`mt-2 inline-flex items-center gap-1.5 text-xs font-bold ${integrity?.isValid ? "text-success" : integrity ? "text-destructive" : "text-muted-foreground"}`}>
            {integrity?.isValid ? <CheckCircle2 className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
            {integrity?.isValid ? "Chain Verified & Immutable" : integrity ? "Tampering Detected" : "Memverifikasi…"}
          </div>
          {!integrity?.isValid && integrity?.brokenBlockIndex !== undefined && (
            <div className="mt-1 text-[11px] text-destructive">Gangguan terdeteksi pada blok #{integrity.brokenBlockIndex}</div>
          )}
        </div>
        <div className="border border-foreground/15 bg-card p-4">
          <div className="text-xs text-muted-foreground">Algoritma Konsensus</div>
          <div className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
            <span>SHA-256 Proof-of-Authority Campus Ledger</span>
          </div>
        </div>
      </section>

      <section className="mb-8 border-y border-foreground/15 py-5">
        <div className="flex items-center gap-2 mb-3">
          <Search className="h-4 w-4 text-primary" />
          <h2 className="font-bold">Hash Verifier</h2>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") verifyInput();
            }}
            placeholder="Tempel Tx Hash atau Booking ID"
            className="min-w-0 flex-1 border border-foreground/20 bg-background px-3 py-2 text-sm"
            aria-label="Tx Hash atau Booking ID"
          />
          <button onClick={verifyInput} className="inline-flex items-center justify-center gap-2 bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <Search className="h-4 w-4" /> Verifikasi
          </button>
        </div>
        {searchResult && (
          <div className={`mt-3 border p-3 text-sm ${"error" in searchResult || !searchResult.valid ? "border-destructive/30 bg-destructive/5 text-destructive" : "border-success/30 bg-success/5 text-success"}`}>
            {"error" in searchResult ? searchResult.error : searchResult.valid ? (
              <span><b>Transaksi terverifikasi.</b> Blok #{searchResult.block.index} · {searchResult.block.bookingId} · {actionLabels[searchResult.block.action]}</span>
            ) : (
              <span><b>Transaksi ditemukan, tetapi rantai tidak utuh.</b> Blok #{searchResult.block.index} · {searchResult.block.bookingId}</span>
            )}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-baseline justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold">Riwayat Blok</h2>
          <span className="text-xs text-muted-foreground">Tersimpan di browser ini · demo, bukan jaringan blockchain publik</span>
        </div>
        <div className="space-y-0">
          {ledger.map((block, position) => (
            <div key={`${block.index}-${block.hash}`} className="grid grid-cols-[24px_minmax(0,1fr)] gap-3">
              <div className="flex flex-col items-center">
                <div className={`mt-4 h-3 w-3 rounded-full border-2 ${block.action === "GENESIS" ? "border-primary bg-primary" : "border-foreground/40 bg-background"}`} />
                {position < ledger.length - 1 && <div className="w-px flex-1 bg-foreground/20" />}
              </div>
              <article className="mb-3 min-w-0 border border-foreground/15 bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold">Block #{block.index}</span>
                      <span className="border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{actionLabels[block.action]}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{formatTime(block.timestamp)}</div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="font-semibold">{block.actorName}</div>
                    <div className="text-muted-foreground">{block.actorId}</div>
                  </div>
                </div>
                {block.action !== "GENESIS" && (
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    <span><span className="text-muted-foreground">Booking:</span> <b>{block.bookingId}</b></span>
                    <span><span className="text-muted-foreground">Barang:</span> <b>{block.itemName}</b></span>
                  </div>
                )}
                <p className="mt-3 break-words text-xs leading-relaxed text-muted-foreground">{block.payloadSummary}</p>
                <div className="mt-4 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_20px_minmax(0,1fr)] gap-2 items-center">
                  <HashValue label="Previous Hash" hash={block.previousHash} />
                  <ArrowDown className="hidden lg:block h-4 w-4 justify-self-center text-muted-foreground" />
                  <HashValue label="Current Hash · SHA-256" hash={block.hash} onCopy={() => void copyHash(block.hash)} copied={copiedHash === block.hash} />
                </div>
              </article>
            </div>
          ))}
          {ledger.length === 0 && <div className="border border-dashed border-foreground/20 p-8 text-center text-sm text-muted-foreground">Ledger sedang disiapkan.</div>}
        </div>
      </section>
    </main>
  );
}

function HashValue({ label, hash, onCopy, copied }: { label: string; hash: string; onCopy?: () => void; copied?: boolean }) {
  return (
    <div className="min-w-0 border border-foreground/10 bg-secondary/60 px-3 py-2">
      <div className="mb-1 text-[10px] font-semibold uppercase text-muted-foreground">{label}</div>
      <div className="flex min-w-0 items-center gap-2">
        <code className="min-w-0 flex-1 truncate text-[11px]" title={hash}>{shortenHash(hash)}</code>
        {onCopy && (
          <button type="button" onClick={onCopy} className="shrink-0 p-1 text-muted-foreground hover:text-foreground" title="Salin hash lengkap" aria-label="Salin hash lengkap">
            {copied ? <ClipboardCheck className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}