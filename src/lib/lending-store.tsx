import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export type Role = "student" | "admin";

export type ItemCondition = "good" | "maintenance";
export interface Item {
  id: string;
  name: string;
  emoji: string;
  totalStock: number;
  condition: ItemCondition;
}

export type BookingStatus = "pending" | "approved" | "active" | "rejected" | "returned";
export type GuaranteeType = "KTM" | "KTP" | "SIM";
export type LedgerAction =
  | "GENESIS"
  | "BOOKING_CREATED"
  | "BOOKING_APPROVED"
  | "ITEM_HANDED_OVER"
  | "BOOKING_REJECTED"
  | "ITEM_RETURNED";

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
  txHash?: string;
  blockIndex?: number;
}

export interface LedgerBlock {
  index: number;
  timestamp: string;
  action: LedgerAction;
  bookingId: string;
  itemName: string;
  actorId: string;
  actorName: string;
  payloadSummary: string;
  previousHash: string;
  hash: string;
}

export interface ChainVerification {
  isValid: boolean;
  brokenBlockIndex?: number;
}

export interface AuthUser {
  role: Role;
  id: string;
  name: string;
  major?: string;
}

interface AppState {
  user: AuthUser | null;
  login: (opts: { id: string; password: string }) => { ok: boolean; error?: string };
  logout: () => void;
  items: Item[];
  bookings: Booking[];
  ledger: LedgerBlock[];
  addItem: (i: Omit<Item, "id">) => void;
  updateItem: (id: string, patch: Partial<Item>) => void;
  deleteItem: (id: string) => void;
  addBooking: (b: Omit<Booking, "id" | "status" | "createdAt" | "txHash" | "blockIndex">) => Promise<void>;
  setBookingStatus: (id: string, status: BookingStatus, reason?: string) => Promise<void>;
  availableStock: (itemId: string) => number;
  resetDemoData: () => Promise<void>;
  tamperDemoBooking: () => void;
}

const Ctx = createContext<AppState | null>(null);
const STORAGE_KEY = "sima-faculty-loan-hub:data:v1";
const ZERO_HASH = `0x${"0".repeat(64)}`;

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

function bookingSummary(booking: Booking) {
  const { txHash: _txHash, blockIndex: _blockIndex, ...snapshot } = booking;
  return JSON.stringify(snapshot);
}

async function digestBlock(fields: Omit<LedgerBlock, "hash">) {
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(fields)),
  );
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `0x${hex}`;
}

async function createBlock(
  index: number,
  previousHash: string,
  action: LedgerAction,
  booking: Booking | null,
  itemName: string,
  actorId: string,
  actorName: string,
): Promise<LedgerBlock> {
  const fields: Omit<LedgerBlock, "hash"> = {
    index,
    timestamp: new Date().toISOString(),
    action,
    bookingId: booking?.id ?? "GENESIS",
    itemName,
    actorId,
    actorName,
    payloadSummary: booking ? bookingSummary(booking) : "Genesis block — SIPBAR campus lending ledger initialized.",
    previousHash,
  };
  return { ...fields, hash: await digestBlock(fields) };
}

async function createSeedLedger(seedBookings: Booking[], seedItems: Item[]) {
  const itemNameFor = (booking: Booking) =>
    seedItems.find((item) => item.id === booking.itemId)?.name ?? "Barang tidak diketahui";
  const genesis = await createBlock(0, ZERO_HASH, "GENESIS", null, "SIPBAR", "system", "SIPBAR Ledger");
  const ledger: LedgerBlock[] = [genesis];
  const bookings: Booking[] = [];

  for (const original of seedBookings) {
    const { txHash: _txHash, blockIndex: _blockIndex, ...bookingBase } = original;
    const targetStatus = original.status;
    let current: Booking = { ...bookingBase, status: "pending" };
    const studentActor = { id: original.nim, name: original.fullName };
    const adminActor = { id: ADMIN_ACCOUNT.id, name: ADMIN_ACCOUNT.name };

    const record = async (action: LedgerAction, status: BookingStatus, actor: { id: string; name: string }) => {
      current = { ...current, status };
      const previousHash = ledger[ledger.length - 1]?.hash ?? ZERO_HASH;
      const block = await createBlock(
        ledger.length,
        previousHash,
        action,
        current,
        itemNameFor(current),
        actor.id,
        actor.name,
      );
      ledger.push(block);
      current = { ...current, txHash: block.hash, blockIndex: block.index };
    };

    await record("BOOKING_CREATED", "pending", studentActor);
    if (targetStatus === "approved" || targetStatus === "active" || targetStatus === "returned") {
      await record("BOOKING_APPROVED", "approved", adminActor);
    } else if (targetStatus === "rejected") {
      await record("BOOKING_REJECTED", "rejected", adminActor);
    }
    if (targetStatus === "active" || targetStatus === "returned") {
      await record("ITEM_HANDED_OVER", "active", adminActor);
    }
    if (targetStatus === "returned") {
      await record("ITEM_RETURNED", "returned", adminActor);
    }
    bookings.push(current);
  }

  return { bookings, ledger };
}

export async function verifyChain(ledger: LedgerBlock[], bookings: Booking[] = []): Promise<ChainVerification> {
  if (ledger.length === 0) return { isValid: false, brokenBlockIndex: 0 };

  let expectedPreviousHash = ZERO_HASH;
  const latestByBooking = new Map<string, LedgerBlock>();

  for (let position = 0; position < ledger.length; position += 1) {
    const block = ledger[position];
    if (!block) return { isValid: false, brokenBlockIndex: position };
    if (
      block.index !== position ||
      block.previousHash !== expectedPreviousHash ||
      (position === 0 && block.action !== "GENESIS")
    ) {
      return { isValid: false, brokenBlockIndex: position };
    }

    const { hash, ...fields } = block;
    const expectedHash = await digestBlock(fields);
    if (hash !== expectedHash) return { isValid: false, brokenBlockIndex: position };
    expectedPreviousHash = hash;
    if (block.action !== "GENESIS") latestByBooking.set(block.bookingId, block);
  }

  for (const booking of bookings) {
    const latest = latestByBooking.get(booking.id);
    if (
      !latest ||
      booking.txHash !== latest.hash ||
      booking.blockIndex !== latest.index ||
      latest.payloadSummary !== bookingSummary(booking)
    ) {
      return { isValid: false, brokenBlockIndex: latest?.index ?? 0 };
    }
  }

  return { isValid: true };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [items, setItems] = useState<Item[]>(initialItems);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [ledger, setLedger] = useState<LedgerBlock[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const userRef = useRef<AuthUser | null>(null);
  const itemsRef = useRef(initialItems);
  const bookingsRef = useRef(initialBookings);
  const ledgerRef = useRef<LedgerBlock[]>([]);
  const readyRef = useRef<Promise<void>>(Promise.resolve());
  const mutationQueueRef = useRef<Promise<void>>(Promise.resolve());
  const bookingSequenceRef = useRef(0);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      let nextItems = initialItems;
      let nextBookings = initialBookings;
      let nextLedger: LedgerBlock[] = [];

      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<{
            items: Item[];
            bookings: Booking[];
            ledger: LedgerBlock[];
          }>;
          if (Array.isArray(parsed.items)) nextItems = parsed.items;
          if (Array.isArray(parsed.bookings)) nextBookings = parsed.bookings;
          if (Array.isArray(parsed.ledger)) nextLedger = parsed.ledger;
        }
      } catch {
        nextItems = initialItems;
        nextBookings = initialBookings;
        nextLedger = [];
      }

      if (nextLedger.length === 0) {
        const seeded = await createSeedLedger(nextBookings, nextItems);
        nextBookings = seeded.bookings;
        nextLedger = seeded.ledger;
      }

      if (!active) return;
      itemsRef.current = nextItems;
      bookingsRef.current = nextBookings;
      ledgerRef.current = nextLedger;
      setItems(nextItems);
      setBookings(nextBookings);
      setLedger(nextLedger);
      setStorageReady(true);
    };

    readyRef.current = hydrate().catch(() => {
      if (active) setStorageReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, bookings, ledger }));
    } catch {
      // The app remains usable when browser storage is unavailable or full.
    }
  }, [items, bookings, ledger, storageReady]);

  const enqueueMutation = (operation: () => Promise<void>) => {
    const queued = mutationQueueRef.current.then(operation);
    mutationQueueRef.current = queued.catch(() => undefined);
    return queued;
  };

  const login: AppState["login"] = ({ id, password }) => {
    const trimmed = id.trim();
    if (trimmed === STUDENT_ACCOUNT.id) {
      if (password.length === 0) return { ok: false, error: "Password wajib diisi." };
      const nextUser: AuthUser = {
        role: "student",
        id: STUDENT_ACCOUNT.id,
        name: STUDENT_ACCOUNT.name,
        major: STUDENT_ACCOUNT.major,
      };
      userRef.current = nextUser;
      setUser(nextUser);
      return { ok: true };
    }
    if (trimmed === ADMIN_ACCOUNT.id) {
      if (password.length === 0) return { ok: false, error: "Password wajib diisi." };
      const nextUser: AuthUser = { role: "admin", id: ADMIN_ACCOUNT.id, name: ADMIN_ACCOUNT.name };
      userRef.current = nextUser;
      setUser(nextUser);
      return { ok: true };
    }
    return { ok: false, error: "NIM/Username tidak dikenali oleh SIMA." };
  };

  const logout = () => {
    userRef.current = null;
    setUser(null);
  };

  const addItem: AppState["addItem"] = (item) => {
    const next = [...itemsRef.current, { ...item, id: `i${Date.now()}` }];
    itemsRef.current = next;
    setItems(next);
  };
  const updateItem: AppState["updateItem"] = (id, patch) => {
    const next = itemsRef.current.map((item) => (item.id === id ? { ...item, ...patch } : item));
    itemsRef.current = next;
    setItems(next);
  };
  const deleteItem: AppState["deleteItem"] = (id) => {
    const next = itemsRef.current.filter((item) => item.id !== id);
    itemsRef.current = next;
    setItems(next);
  };

  const appendBookingEvent = async (booking: Booking, action: LedgerAction, actor: AuthUser | null) => {
    const lastBlock = ledgerRef.current[ledgerRef.current.length - 1];
    const itemName = itemsRef.current.find((item) => item.id === booking.itemId)?.name ?? "Barang tidak diketahui";
    const block = await createBlock(
      ledgerRef.current.length,
      lastBlock?.hash ?? ZERO_HASH,
      action,
      booking,
      itemName,
      actor?.id ?? "system",
      actor?.name ?? "SIPBAR System",
    );
    const committedBooking = { ...booking, txHash: block.hash, blockIndex: block.index };
    const nextBookings = [
      committedBooking,
      ...bookingsRef.current.filter((existing) => existing.id !== booking.id),
    ];
    const nextLedger = [...ledgerRef.current, block];
    bookingsRef.current = nextBookings;
    ledgerRef.current = nextLedger;
    setBookings(nextBookings);
    setLedger(nextLedger);
  };

  const addBooking: AppState["addBooking"] = async (booking) => {
    await readyRef.current;
    await enqueueMutation(async () => {
      bookingSequenceRef.current += 1;
      const created: Booking = {
        ...booking,
        id: `b${Date.now()}-${bookingSequenceRef.current}`,
        status: "pending",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      await appendBookingEvent(created, "BOOKING_CREATED", userRef.current);
    });
  };

  const setBookingStatus: AppState["setBookingStatus"] = async (id, status, reason) => {
    await readyRef.current;
    await enqueueMutation(async () => {
      const current = bookingsRef.current.find((booking) => booking.id === id);
      if (!current) return;
      const updated: Booking = {
        ...current,
        status,
        ...(reason === undefined ? {} : { rejectReason: reason }),
      };
      const action: LedgerAction =
        status === "approved"
          ? "BOOKING_APPROVED"
          : status === "active"
            ? "ITEM_HANDED_OVER"
            : status === "rejected"
              ? "BOOKING_REJECTED"
              : status === "returned"
                ? "ITEM_RETURNED"
                : "BOOKING_CREATED";
      await appendBookingEvent(updated, action, userRef.current);
    });
  };

  const resetDemoData: AppState["resetDemoData"] = async () => {
    await readyRef.current;
    await enqueueMutation(async () => {
      const seeded = await createSeedLedger(initialBookings, initialItems);
      itemsRef.current = initialItems;
      bookingsRef.current = seeded.bookings;
      ledgerRef.current = seeded.ledger;
      setItems(initialItems);
      setBookings(seeded.bookings);
      setLedger(seeded.ledger);
    });
  };

  const tamperDemoBooking: AppState["tamperDemoBooking"] = () => {
    const first = bookingsRef.current[0];
    if (!first) return;
    const marker = " [DATA DIMANIPULASI]";
    const purpose = first.purpose.endsWith(marker) ? first.purpose.slice(0, -marker.length) : `${first.purpose}${marker}`;
    const nextBookings = bookingsRef.current.map((booking) =>
      booking.id === first.id ? { ...booking, purpose } : booking,
    );
    bookingsRef.current = nextBookings;
    setBookings(nextBookings);
  };

  const availableStock = (itemId: string) => {
    const item = items.find((entry) => entry.id === itemId);
    if (!item || item.condition === "maintenance") return 0;
    const used = bookings.filter(
      (booking) => booking.itemId === itemId && (booking.status === "approved" || booking.status === "active"),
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
        ledger,
        addItem,
        updateItem,
        deleteItem,
        addBooking,
        setBookingStatus,
        availableStock,
        resetDemoData,
        tamperDemoBooking,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useApp must be used within AppProvider");
  return value;
}