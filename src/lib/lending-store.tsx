import { createContext, useContext, useState, type ReactNode } from "react";

export type Role = "student" | "admin";

export type ItemCondition = "good" | "maintenance";
export interface Item {
  id: string;
  name: string;
  emoji: string;
  totalStock: number;
  condition: ItemCondition;
}

export type BookingStatus =
  | "pending"
  | "approved"
  | "active"
  | "rejected"
  | "returned";

export type GuaranteeType = "KTM" | "KTP" | "SIM";

export interface Booking {
  id: string;
  itemId: string;
  fullName: string;
  nim: string;
  major: string;
  purpose: string;
  startDate: string;
  endDate: string;
  fileName: string;
  guarantee: GuaranteeType;
  status: BookingStatus;
  rejectReason?: string;
  createdAt: string;
}

export interface AuthUser {
  role: Role;
  id: string; // NIM or NIP
  name: string;
  major?: string; // student only
}

interface AppState {
  user: AuthUser | null;
  login: (opts: { id: string; password: string }) => { ok: boolean; error?: string };
  logout: () => void;
  items: Item[];
  bookings: Booking[];
  addItem: (i: Omit<Item, "id">) => void;
  updateItem: (id: string, patch: Partial<Item>) => void;
  deleteItem: (id: string) => void;
  addBooking: (b: Omit<Booking, "id" | "status" | "createdAt">) => void;
  setBookingStatus: (id: string, status: BookingStatus, reason?: string) => void;
  availableStock: (itemId: string) => number;
}

const Ctx = createContext<AppState | null>(null);

const initialItems: Item[] = [
  { id: "i1", name: "Projector Epson", emoji: "📽️", totalStock: 5, condition: "good" },
  { id: "i2", name: "Sound System JBL", emoji: "🔊", totalStock: 3, condition: "good" },
  { id: "i3", name: "Wireless Microphone", emoji: "🎤", totalStock: 8, condition: "good" },
  { id: "i4", name: "Laptop Lenovo ThinkPad", emoji: "💻", totalStock: 4, condition: "good" },
  { id: "i5", name: "Tripod Kamera", emoji: "📷", totalStock: 2, condition: "maintenance" },
  { id: "i6", name: "Extension Roll Kabel", emoji: "🔌", totalStock: 10, condition: "good" },
];

const initialBookings: Booking[] = [
  {
    id: "b1",
    itemId: "i1",
    fullName: "Andi Pratama",
    nim: "22010101",
    major: "Teknik Informatika",
    purpose: "Presentasi seminar proposal skripsi",
    startDate: "2026-07-06",
    endDate: "2026-07-07",
    fileName: "disposisi_andi.jpg",
    guarantee: "KTM",
    status: "pending",
    createdAt: "2026-07-05",
  },
  {
    id: "b2",
    itemId: "i3",
    fullName: "Andi Pratama",
    nim: "22010101",
    major: "Teknik Informatika",
    purpose: "Acara HIMA",
    startDate: "2026-06-28",
    endDate: "2026-06-29",
    fileName: "disposisi_hima.pdf",
    guarantee: "KTP",
    status: "returned",
    createdAt: "2026-06-27",
  },
];

const STUDENT_ACCOUNT = {
  id: "22010101",
  password: "mahasiswa",
  name: "Andi Pratama",
  major: "Teknik Informatika",
};
const ADMIN_ACCOUNT = {
  id: "admin_sarpras",
  password: "admin",
  name: "Bpk. Suryanto, S.Kom.",
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [items, setItems] = useState<Item[]>(initialItems);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  const login: AppState["login"] = ({ id, password }) => {
    const trimmed = id.trim();
    if (trimmed === STUDENT_ACCOUNT.id) {
      if (password !== STUDENT_ACCOUNT.password && password.length === 0) {
        return { ok: false, error: "Password wajib diisi." };
      }
      setUser({
        role: "student",
        id: STUDENT_ACCOUNT.id,
        name: STUDENT_ACCOUNT.name,
        major: STUDENT_ACCOUNT.major,
      });
      return { ok: true };
    }
    if (trimmed === ADMIN_ACCOUNT.id) {
      if (password.length === 0) {
        return { ok: false, error: "Password wajib diisi." };
      }
      setUser({ role: "admin", id: ADMIN_ACCOUNT.id, name: ADMIN_ACCOUNT.name });
      return { ok: true };
    }
    return { ok: false, error: "NIM/Username tidak dikenali oleh SIMA." };
  };

  const logout = () => setUser(null);

  const addItem: AppState["addItem"] = (i) =>
    setItems((prev) => [...prev, { ...i, id: `i${Date.now()}` }]);
  const updateItem: AppState["updateItem"] = (id, patch) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const deleteItem: AppState["deleteItem"] = (id) =>
    setItems((prev) => prev.filter((it) => it.id !== id));

  const addBooking: AppState["addBooking"] = (b) =>
    setBookings((prev) => [
      {
        ...b,
        id: `b${Date.now()}`,
        status: "pending",
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);

  const setBookingStatus: AppState["setBookingStatus"] = (id, status, reason) =>
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status, rejectReason: reason ?? b.rejectReason } : b)),
    );

  const availableStock = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return 0;
    if (item.condition === "maintenance") return 0;
    const used = bookings.filter(
      (b) => b.itemId === itemId && (b.status === "approved" || b.status === "active"),
    ).length;
    return Math.max(0, item.totalStock - used);
  };

  return (
    <Ctx.Provider
      value={{
        user,
        login,
        logout,
        items,
        bookings,
        addItem,
        updateItem,
        deleteItem,
        addBooking,
        setBookingStatus,
        availableStock,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used within AppProvider");
  return v;
}
