import { useState } from "react";
import { useApp, type GuaranteeType, type Booking, type Item } from "@/lib/lending-store";
import { StatusBadge } from "@/components/lending/Navbar";
import {
  Upload,
  X,
  Calendar,
  PackageCheck,
  AlertCircle,
  Ticket,
  MapPin,
  FileCheck2,
  IdCard,
  CheckCircle2,
} from "lucide-react";

export function StudentCatalog() {
  const { items, availableStock, addBooking, user } = useApp();
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const openItem = openItemId ? items.find((i) => i.id === openItemId) : null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl">Katalog Barang</h1>
        <p className="text-sm text-muted-foreground">
          Pilih barang yang ingin dipinjam. Pastikan Anda telah memiliki Surat Disposisi manual yang
          sudah ditandatangani.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => {
          const avail = availableStock(item.id);
          const fully = avail === 0;
          const maint = item.condition === "maintenance";
          return (
            <div
              key={item.id}
              className="rounded-xl border border-foreground/15 bg-card overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-secondary flex items-center justify-center text-7xl">
                {item.emoji}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold">{item.name}</h3>
                  {maint ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-destructive/15 text-destructive border border-destructive/30 whitespace-nowrap">
                      Maintenance
                    </span>
                  ) : fully ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-foreground text-background whitespace-nowrap">
                      Fully Booked
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-success/15 text-success border border-success/30 whitespace-nowrap">
                      Available
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs text-muted-foreground flex items-center gap-3">
                  <span>Total Stok: <b className="text-foreground">{item.totalStock}</b></span>
                  <span>Tersedia: <b className="text-foreground">{avail}</b></span>
                </div>
                <button
                  disabled={fully || maint}
                  onClick={() => setOpenItemId(item.id)}
                  className="mt-4 w-full bg-primary text-primary-foreground text-sm font-semibold py-2.5 rounded-md hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition"
                >
                  {maint ? "Tidak Tersedia" : fully ? "Habis" : "Pinjam"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {openItem && user && (
        <BookingModal
          item={openItem}
          defaultName={user.name}
          defaultMajor={user.major ?? ""}
          onClose={() => setOpenItemId(null)}
          onSubmit={(data) => {
            addBooking({ ...data, itemId: openItem.id, nim: user.id });
            setOpenItemId(null);
            setToast("Permintaan peminjaman terkirim. Menunggu verifikasi admin.");
            setTimeout(() => setToast(null), 3500);
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 bg-foreground text-background px-4 py-3 rounded-md shadow-lg flex items-center gap-2 text-sm">
          <PackageCheck className="h-4 w-4 text-primary" />
          {toast}
        </div>
      )}
    </div>
  );
}

function BookingModal({
  item,
  defaultName,
  defaultMajor,
  onClose,
  onSubmit,
}: {
  item: { id: string; name: string };
  defaultName: string;
  defaultMajor: string;
  onClose: () => void;
  onSubmit: (data: {
    fullName: string;
    major: string;
    purpose: string;
    startDate: string;
    endDate: string;
    fileName: string;
    guarantee: GuaranteeType;
  }) => void;
}) {
  const [fullName, setFullName] = useState(defaultName);
  const [major, setMajor] = useState(defaultMajor);
  const [purpose, setPurpose] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [fileName, setFileName] = useState("");
  const [guarantee, setGuarantee] = useState<GuaranteeType | "">("");

  const canSubmit = fullName && major && purpose && startDate && endDate && fileName && guarantee;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card rounded-xl w-full max-w-lg border border-foreground/15 my-8">
        <div className="flex items-center justify-between p-5 border-b border-foreground/10">
          <div>
            <h2 className="text-lg font-bold">Form Peminjaman</h2>
            <p className="text-xs text-muted-foreground">{item.name}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-secondary">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSubmit) return;
            onSubmit({
              fullName,
              major,
              purpose,
              startDate,
              endDate,
              fileName,
              guarantee: guarantee as GuaranteeType,
            });
          }}
          className="p-5 space-y-4"
        >
          <Field label="Nama Lengkap">
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} placeholder="cth. Andi Pratama" />
          </Field>
          <Field label="Jurusan">
            <input required value={major} onChange={(e) => setMajor(e.target.value)} className={inputCls} placeholder="cth. Teknik Informatika" />
          </Field>
          <Field label="Tujuan Peminjaman">
            <textarea required value={purpose} onChange={(e) => setPurpose(e.target.value)} rows={2} className={inputCls} placeholder="cth. Seminar proposal skripsi" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tanggal Mulai">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input required type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={`${inputCls} pl-9`} />
              </div>
            </Field>
            <Field label="Tanggal Selesai">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input required type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={`${inputCls} pl-9`} />
              </div>
            </Field>
          </div>

          <Field label="Jaminan yang Ditinggalkan">
            <div className="relative">
              <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <select
                required
                value={guarantee}
                onChange={(e) => setGuarantee(e.target.value as GuaranteeType)}
                className={`${inputCls} pl-9 appearance-none`}
              >
                <option value="" disabled>Pilih jenis kartu identitas…</option>
                <option value="KTM">KTM (Kartu Tanda Mahasiswa)</option>
                <option value="KTP">KTP</option>
                <option value="SIM">SIM</option>
              </select>
            </div>
            <div className="mt-1.5 text-[11px] text-muted-foreground">
              Kartu fisik akan ditahan oleh Sarpras selama masa peminjaman.
            </div>
          </Field>

          <Field label="Upload Foto/Scan Surat Disposisi Manual">
            <label className="flex items-center gap-3 border-2 border-dashed border-foreground/25 rounded-md px-4 py-4 cursor-pointer hover:bg-secondary transition">
              <Upload className="h-5 w-5 text-primary" />
              <div className="text-xs">
                {fileName ? (
                  <span className="font-semibold text-foreground">{fileName}</span>
                ) : (
                  <>
                    <span className="font-semibold">Klik untuk unggah</span>{" "}
                    <span className="text-muted-foreground">PNG, JPG, atau PDF</span>
                  </>
                )}
              </div>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
              />
            </label>
            <div className="mt-2 flex items-start gap-2 text-[11px] text-muted-foreground">
              <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              Wajib melampirkan surat disposisi asli yang sudah ditandatangani pejabat fakultas.
            </div>
          </Field>

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-md border border-foreground/20 text-sm font-medium hover:bg-secondary">
              Batal
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground"
            >
              Kirim Permintaan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-foreground/20 bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-foreground/80 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

export function MyBookings() {
  const { bookings, items, user } = useApp();
  const [ticketId, setTicketId] = useState<string | null>(null);
  const mine = bookings.filter((b) => b.nim === user?.id);
  const ticket = ticketId ? mine.find((b) => b.id === ticketId) : null;
  const ticketItem = ticket ? items.find((i) => i.id === ticket.itemId) : null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-2xl mb-1">Peminjaman Saya</h1>
      <p className="text-sm text-muted-foreground mb-6">Riwayat semua permintaan peminjaman Anda.</p>

      <div className="border border-foreground/15 rounded-xl overflow-hidden bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Barang</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Jaminan</th>
              <th className="px-4 py-3">Surat</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {mine.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  Belum ada peminjaman.
                </td>
              </tr>
            )}
            {mine.map((b) => {
              const item = items.find((i) => i.id === b.itemId);
              return (
                <tr key={b.id} className="border-t border-foreground/10">
                  <td className="px-4 py-3 font-medium">
                    <span className="mr-2">{item?.emoji}</span>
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
                  <td className="px-4 py-3 text-xs text-foreground/70">{b.fileName}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1 items-start">
                      <StatusBadge status={b.status} />
                      {b.status === "rejected" && b.rejectReason && (
                        <span className="text-[11px] text-destructive">Alasan: {b.rejectReason}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {b.status === "approved" && (
                      <button
                        onClick={() => setTicketId(b.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90"
                      >
                        <Ticket className="h-3.5 w-3.5" /> Lihat Tiket Pengambilan
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {ticket && ticketItem && (
        <PickupTicketModal booking={ticket} item={ticketItem} onClose={() => setTicketId(null)} />
      )}
    </div>
  );
}

function PickupTicketModal({
  booking,
  item,
  onClose,
}: {
  booking: Booking;
  item: Item;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-card rounded-xl border border-foreground/15 overflow-hidden my-8">
        {/* Ticket header */}
        <div className="bg-primary text-primary-foreground p-5 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="h-5 w-5" />
              <div className="text-xs font-bold uppercase tracking-wider">Tiket Pengambilan</div>
            </div>
            <button onClick={onClose} className="p-1 rounded hover:bg-primary-foreground/10">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-3 text-2xl font-bold leading-tight">{item.name}</div>
          <div className="mt-1 text-xs opacity-90">Booking ID · {booking.id.toUpperCase()}</div>
          <div className="mt-3 inline-flex items-center gap-1.5 bg-background text-primary px-2.5 py-1 rounded-full text-[11px] font-bold">
            <CheckCircle2 className="h-3.5 w-3.5" /> APPROVED — READY TO PICK UP
          </div>
        </div>

        {/* Perforated separator */}
        <div className="relative h-4 bg-card">
          <div className="absolute inset-0 flex justify-between px-1">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-background my-1" />
            ))}
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Pickup schedule */}
          <div className="rounded-lg border border-foreground/15 p-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Jadwal Pengambilan
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <div>
                <div className="text-sm font-bold">{booking.startDate}</div>
                <div className="text-[11px] text-muted-foreground">
                  Jam operasional: 08.00 – 15.00 WIB
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              Loket Sarpras · Gedung Dekanat Lantai 1
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">
              Periode pinjam: {booking.startDate} → {booking.endDate}
            </div>
          </div>

          {/* Checklist */}
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-primary mb-2">
              Wajib Dibawa
            </div>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <FileCheck2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>
                  <b>Surat Disposisi asli</b> yang sudah ditandatangani pejabat fakultas
                  <span className="text-muted-foreground"> ({booking.fileName})</span>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <IdCard className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>
                  Kartu <b>{booking.guarantee}</b> fisik sebagai jaminan (akan disimpan oleh Sarpras)
                </span>
              </li>
            </ul>
          </div>

          <div className="text-[11px] text-muted-foreground flex items-start gap-2">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            Tunjukkan tiket ini kepada petugas Sarpras saat pengambilan. Kartu jaminan akan
            dikembalikan setelah barang dikembalikan dalam kondisi baik.
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-md bg-foreground text-background text-sm font-semibold hover:bg-foreground/90"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
