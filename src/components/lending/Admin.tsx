import { useState } from "react";
import { useApp, type Booking, type Item } from "@/lib/lending-store";
import { StatusBadge } from "@/components/lending/Navbar";
import {
  Check,
  X,
  FileText,
  Plus,
  Pencil,
  Trash2,
  PackageOpen,
  PackageCheck,
  AlertTriangle,
  IdCard,
} from "lucide-react";


export function AdminRequests() {
  const { bookings, items, setBookingStatus } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmApprove, setConfirmApprove] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [checkoutId, setCheckoutId] = useState<string | null>(null);
  const [checkinId, setCheckinId] = useState<string | null>(null);


  const selected = bookings.find((b) => b.id === selectedId);
  const selectedItem = selected ? items.find((i) => i.id === selected.itemId) : null;

  const pending = bookings.filter((b) => b.status === "pending");
  const approved = bookings.filter((b) => b.status === "approved");
  const active = bookings.filter((b) => b.status === "active");

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-2xl mb-1">Verifikasi Permintaan</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Verifikasi surat disposisi, lalu setujui atau tolak permintaan mahasiswa.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Menunggu Verifikasi" value={pending.length} tone="primary" />
        <StatCard label="Siap Diambil" value={approved.length} tone="success" />
        <StatCard label="Sedang Dipinjam" value={active.length} tone="dark" />
      </div>

      <Section title="Menunggu Verifikasi">
        <BookingTable
          rows={pending}
          items={items}
          onOpen={setSelectedId}
          actionCol={(b) => (
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setConfirmApprove(b.id)}
                className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 inline-flex items-center gap-1"
              >
                <Check className="h-3.5 w-3.5" /> Approve
              </button>
              <button
                onClick={() => {
                  setRejectingId(b.id);
                  setRejectReason("");
                }}
                className="px-3 py-1.5 rounded-md border border-destructive/40 text-destructive text-xs font-semibold hover:bg-destructive/10 inline-flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" /> Reject
              </button>
            </div>
          )}
        />
      </Section>

      <Section title="Siap Diambil (Approved)">
        <BookingTable
          rows={approved}
          items={items}
          onOpen={setSelectedId}
          actionCol={(b) => (
            <button
              onClick={() => setCheckoutId(b.id)}
              className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 inline-flex items-center gap-1"
            >
              <PackageOpen className="h-3.5 w-3.5" /> Serahkan Barang
            </button>
          )}
        />
      </Section>

      <Section title="Sedang Dipinjam (Active)">
        <BookingTable
          rows={active}
          items={items}
          onOpen={setSelectedId}
          actionCol={(b) => (
            <button
              onClick={() => setCheckinId(b.id)}
              className="px-3 py-1.5 rounded-md bg-foreground text-background text-xs font-semibold hover:bg-foreground/90 inline-flex items-center gap-1"
            >
              <PackageCheck className="h-3.5 w-3.5" /> Terima Kembali
            </button>
          )}
        />
      </Section>


      <Section title="Riwayat Lainnya">
        <BookingTable
          rows={bookings.filter((b) => ["rejected", "returned"].includes(b.status))}
          items={items}
          onOpen={setSelectedId}
        />
      </Section>

      {selected && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-card rounded-xl w-full max-w-2xl border border-foreground/15">
            <div className="flex items-center justify-between p-5 border-b border-foreground/10">
              <div>
                <h2 className="text-lg font-bold">Detail Permintaan</h2>
                <p className="text-xs text-muted-foreground">ID: {selected.id}</p>
              </div>
              <button onClick={() => setSelectedId(null)} className="p-1 rounded hover:bg-secondary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3 text-sm">
                <Info label="Barang" value={`${selectedItem.emoji} ${selectedItem.name}`} />
                <Info label="Nama" value={selected.fullName} />
                <Info label="NIM" value={selected.nim} />
                <Info label="Jurusan" value={selected.major} />
                <Info label="Tujuan" value={selected.purpose} />
                <Info label="Periode" value={`${selected.startDate} → ${selected.endDate}`} />
                <Info label="Jaminan Fisik" value={selected.guarantee} />

                <div>
                  <div className="text-[11px] text-muted-foreground mb-1">Status</div>
                  <StatusBadge status={selected.status} />
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground mb-2">Surat Disposisi Manual</div>
                <div className="border-2 border-dashed border-foreground/25 rounded-lg aspect-[3/4] flex flex-col items-center justify-center bg-secondary text-center p-4">
                  <FileText className="h-14 w-14 text-primary mb-3" />
                  <div className="text-sm font-semibold">{selected.fileName}</div>
                  <div className="text-[11px] text-muted-foreground mt-1">
                    Preview scan surat disposisi
                  </div>
                  <div className="mt-4 text-[10px] uppercase tracking-widest text-foreground/40">
                    Fakultas · Verified Signature Area
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmApprove && (
        <ConfirmModal
          title="Setujui Permintaan?"
          message="Mahasiswa akan menerima notifikasi bahwa barang siap diambil. Stok tersedia otomatis berkurang."
          confirmLabel="Ya, Approve"
          onCancel={() => setConfirmApprove(null)}
          onConfirm={() => {
            setBookingStatus(confirmApprove, "approved");
            setConfirmApprove(null);
            setSelectedId(null);
          }}
        />
      )}

      {rejectingId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-card rounded-xl w-full max-w-md border border-foreground/15 p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <h3 className="font-bold">Tolak Permintaan</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Masukkan alasan penolakan. Mahasiswa akan melihat pesan ini.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="cth. Surat disposisi tidak jelas / tanda tangan tidak sah"
              className="w-full rounded-md border border-foreground/20 bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setRejectingId(null)}
                className="flex-1 py-2 rounded-md border border-foreground/20 text-sm font-medium hover:bg-secondary"
              >
                Batal
              </button>
              <button
                disabled={!rejectReason.trim()}
                onClick={() => {
                  setBookingStatus(rejectingId, "rejected", rejectReason.trim());
                  setRejectingId(null);
                }}
                className="flex-1 py-2 rounded-md bg-destructive text-destructive-foreground text-sm font-semibold hover:bg-destructive/90 disabled:bg-muted disabled:text-muted-foreground"
              >
                Tolak Permintaan
              </button>
            </div>
          </div>
        </div>
      )}

      {checkoutId && (() => {
        const b = bookings.find((x) => x.id === checkoutId);
        const it = b ? items.find((i) => i.id === b.itemId) : null;
        if (!b || !it) return null;
        return (
          <HandoverModal
            title="Serahkan Barang ke Mahasiswa"
            intent="checkout"
            booking={b}
            item={it}
            onCancel={() => setCheckoutId(null)}
            onConfirm={() => {
              setBookingStatus(b.id, "active");
              setCheckoutId(null);
            }}
          />
        );
      })()}

      {checkinId && (() => {
        const b = bookings.find((x) => x.id === checkinId);
        const it = b ? items.find((i) => i.id === b.itemId) : null;
        if (!b || !it) return null;
        return (
          <HandoverModal
            title="Terima Kembali Barang"
            intent="checkin"
            booking={b}
            item={it}
            onCancel={() => setCheckinId(null)}
            onConfirm={() => {
              setBookingStatus(b.id, "returned");
              setCheckinId(null);
            }}
          />
        );
      })()}
    </div>
  );
}

function HandoverModal({
  title,
  intent,
  booking,
  item,
  onCancel,
  onConfirm,
}: {
  title: string;
  intent: "checkout" | "checkin";
  booking: Booking;
  item: Item;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [checked, setChecked] = useState(false);
  const checkboxLabel =
    intent === "checkout"
      ? `Jaminan fisik ${booking.guarantee} telah diterima dan disimpan oleh Sarpras`
      : `Kembalikan Jaminan Fisik (${booking.guarantee}) ke Mahasiswa`;
  const confirmLabel = intent === "checkout" ? "Serahkan Barang" : "Selesaikan Pengembalian";

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl w-full max-w-md border border-foreground/15">
        <div className="flex items-center justify-between p-5 border-b border-foreground/10">
          <div className="flex items-center gap-2">
            {intent === "checkout" ? (
              <PackageOpen className="h-5 w-5 text-primary" />
            ) : (
              <PackageCheck className="h-5 w-5 text-primary" />
            )}
            <h3 className="font-bold">{title}</h3>
          </div>
          <button onClick={onCancel} className="p-1 rounded hover:bg-secondary">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="rounded-lg border border-foreground/15 bg-secondary/50 p-3 text-sm">
            <div className="flex items-center gap-2 font-semibold">
              <span className="text-lg">{item.emoji}</span>
              {item.name}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {booking.fullName} · {booking.nim}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              Periode: {booking.startDate} → {booking.endDate}
            </div>
          </div>

          <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
            <div className="flex items-center gap-2 text-primary">
              <IdCard className="h-4 w-4" />
              <div className="text-xs font-bold uppercase tracking-wider">
                Jaminan: {booking.guarantee}
              </div>
            </div>
            <label className="mt-3 flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[color:var(--primary)]"
              />
              <span className="text-sm">{checkboxLabel}</span>
            </label>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              onClick={onCancel}
              className="flex-1 py-2 rounded-md border border-foreground/20 text-sm font-medium hover:bg-secondary"
            >
              Batal
            </button>
            <button
              onClick={onConfirm}
              disabled={!checked}
              className="flex-1 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "primary" | "success" | "dark";
}) {
  const toneCls =
    tone === "primary"
      ? "border-primary/30 bg-primary/5"
      : tone === "success"
        ? "border-success/30 bg-success/5"
        : "border-foreground/20 bg-foreground/5";
  const numCls =
    tone === "primary" ? "text-primary" : tone === "success" ? "text-success" : "text-foreground";
  return (
    <div className={`rounded-xl border p-4 ${toneCls}`}>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`text-3xl font-bold mt-1 ${numCls}`}>{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="text-sm font-bold uppercase tracking-wider text-foreground/70 mb-3">{title}</h2>
      {children}
    </div>
  );
}

function BookingTable({
  rows,
  items,
  onOpen,
  actionCol,
}: {
  rows: Booking[];
  items: Item[];
  onOpen: (id: string) => void;
  actionCol?: (b: Booking) => React.ReactNode;
}) {
  return (
    <div className="border border-foreground/15 rounded-xl overflow-hidden bg-card">
      <table className="w-full text-sm">
        <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Mahasiswa</th>
            <th className="px-4 py-3">Barang</th>
            <th className="px-4 py-3">Periode</th>
            <th className="px-4 py-3">Jaminan</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-xs">
                Tidak ada data.
              </td>
            </tr>
          )}
          {rows.map((b) => {
            const item = items.find((i) => i.id === b.itemId);
            return (
              <tr key={b.id} className="border-t border-foreground/10 hover:bg-secondary/50">
                <td className="px-4 py-3">
                  <div className="font-medium">{b.fullName}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {b.nim} · {b.major}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="mr-1">{item?.emoji}</span>
                  {item?.name}
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs">
                  {b.startDate} → {b.endDate}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-secondary border border-foreground/15">
                    <IdCard className="h-3 w-3" /> {b.guarantee}
                  </span>
                </td>
                <td className="px-4 py-3"><StatusBadge status={b.status} /></td>

                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end items-center">
                    <button
                      onClick={() => onOpen(b.id)}
                      className="px-2.5 py-1.5 rounded-md border border-foreground/20 text-xs font-medium hover:bg-secondary inline-flex items-center gap-1"
                    >
                      <FileText className="h-3.5 w-3.5" /> Lihat
                    </button>
                    {actionCol?.(b)}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}

function ConfirmModal({
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl w-full max-w-sm border border-foreground/15 p-5">
        <h3 className="font-bold mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground mb-4">{message}</p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 py-2 rounded-md border border-foreground/20 text-sm font-medium hover:bg-secondary">
            Batal
          </button>
          <button onClick={onConfirm} className="flex-1 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminInventory() {
  const { items, availableStock, addItem, updateItem, deleteItem } = useApp();
  const [editing, setEditing] = useState<Item | "new" | null>(null);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl">Manajemen Inventaris</h1>
          <p className="text-sm text-muted-foreground">
            Kelola stok, kondisi, dan katalog barang fakultas.
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 inline-flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> Tambah Barang
        </button>
      </div>

      <div className="border border-foreground/15 rounded-xl overflow-hidden bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Barang</th>
              <th className="px-4 py-3">Total Stok</th>
              <th className="px-4 py-3">Sedang Dipinjam</th>
              <th className="px-4 py-3">Tersedia</th>
              <th className="px-4 py-3">Kondisi</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const avail = availableStock(it.id);
              const inUse = it.condition === "maintenance" ? 0 : it.totalStock - avail;
              return (
                <tr key={it.id} className="border-t border-foreground/10">
                  <td className="px-4 py-3 font-medium">
                    <span className="mr-2 text-lg">{it.emoji}</span>
                    {it.name}
                  </td>
                  <td className="px-4 py-3">{it.totalStock}</td>
                  <td className="px-4 py-3">{inUse}</td>
                  <td className="px-4 py-3 font-semibold">{avail}</td>
                  <td className="px-4 py-3">
                    <select
                      value={it.condition}
                      onChange={(e) =>
                        updateItem(it.id, { condition: e.target.value as Item["condition"] })
                      }
                      className={`text-xs font-semibold rounded-full px-2.5 py-1 border ${
                        it.condition === "good"
                          ? "bg-success/15 text-success border-success/30"
                          : "bg-destructive/15 text-destructive border-destructive/30"
                      }`}
                    >
                      <option value="good">Good</option>
                      <option value="maintenance">Broken/Maintenance</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setEditing(it)}
                        className="p-1.5 rounded-md border border-foreground/20 hover:bg-secondary"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteItem(it.id)}
                        className="p-1.5 rounded-md border border-destructive/40 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <ItemFormModal
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(data) => {
            if (editing === "new") addItem(data);
            else updateItem(editing.id, data);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function ItemFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: Item | null;
  onClose: () => void;
  onSave: (i: Omit<Item, "id">) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [emoji, setEmoji] = useState(initial?.emoji ?? "📦");
  const [totalStock, setTotalStock] = useState(initial?.totalStock ?? 1);
  const [condition, setCondition] = useState<Item["condition"]>(initial?.condition ?? "good");

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl w-full max-w-md border border-foreground/15">
        <div className="flex items-center justify-between p-5 border-b border-foreground/10">
          <h2 className="text-lg font-bold">{initial ? "Edit Barang" : "Tambah Barang"}</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-secondary">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({ name, emoji, totalStock, condition });
          }}
          className="p-5 space-y-4"
        >
          <div className="grid grid-cols-[80px_1fr] gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Icon</label>
              <input
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                maxLength={2}
                className="w-full text-center text-2xl rounded-md border border-foreground/20 bg-background py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Nama Barang</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-foreground/20 bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Total Stok</label>
              <input
                type="number"
                min={0}
                value={totalStock}
                onChange={(e) => setTotalStock(Number(e.target.value))}
                className="w-full rounded-md border border-foreground/20 bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Kondisi</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as Item["condition"])}
                className="w-full rounded-md border border-foreground/20 bg-background px-3 py-2 text-sm"
              >
                <option value="good">Good</option>
                <option value="maintenance">Broken/Maintenance</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-md border border-foreground/20 text-sm font-medium hover:bg-secondary">
              Batal
            </button>
            <button type="submit" className="flex-1 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
