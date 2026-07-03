import { Wallet, Category, Transaction } from "./types";

export const DEFAULT_WALLETS: Wallet[] = [
  { id: "w1", name: "Cash", type: "Cash", balance: 250000, isPinned: true, isActive: true },
  { id: "w2", name: "Bank Mandiri", type: "Bank", balance: 12500000, isPinned: true, isActive: true },
  { id: "w3", name: "Bank Jago", type: "Bank", balance: 3400000, isPinned: true, isActive: true },
  { id: "w4", name: "GoPay", type: "e-Wallet", balance: 450000, isPinned: true, isActive: true },
  { id: "w5", name: "ShopeePay", type: "e-Wallet", balance: 150000, isPinned: true, isActive: true },
  { id: "w6", name: "Bibit", type: "Investasi", balance: 8000000, isPinned: true, isActive: true },
  { id: "w7", name: "Bank BNI", type: "Bank", balance: 0, isPinned: false, isActive: true },
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "c1", name: "Makanan & Minuman", type: "pengeluaran", icon: "🍔", color: "amber" },
  { id: "c2", name: "Transportasi", type: "pengeluaran", icon: "🚗", color: "blue" },
  { id: "c3", name: "Gaji", type: "pemasukan", icon: "💼", color: "emerald" },
  { id: "c4", name: "Belanja", type: "pengeluaran", icon: "🛍️", color: "purple" },
  { id: "c5", name: "Hiburan", type: "pengeluaran", icon: "🎮", color: "rose" },
  { id: "c6", name: "Investasi", type: "keduanya", icon: "📈", color: "teal" },
  { id: "c7", name: "Kesehatan", type: "pengeluaran", icon: "❤️", color: "red" },
  { id: "c8", name: "Pendidikan", type: "pengeluaran", icon: "🎓", color: "sky" },
  { id: "c9", name: "Tagihan", type: "pengeluaran", icon: "📄", color: "orange" },
  { id: "c10", name: "Lainnya", type: "keduanya", icon: "🏷️", color: "slate" },
];

// Seed transactions relative to 2026-07-02
export const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: "t1",
    nominal: 15000000,
    type: "pemasukan",
    category: "Gaji",
    source: "Bank Mandiri",
    notes: "Gaji Utama Bulanan",
    date: "2026-06-28",
  },
  {
    id: "t2",
    nominal: 35000,
    type: "pengeluaran",
    category: "Makanan & Minuman",
    source: "GoPay",
    notes: "Es Kopi Susu Aren Gula Merah",
    date: "2026-06-29",
  },
  {
    id: "t3",
    nominal: 1500000,
    type: "pengeluaran",
    category: "Investasi",
    source: "Bank Mandiri",
    notes: "Reksadana Obligasi Bibit",
    date: "2026-06-30",
  },
  {
    id: "t4",
    nominal: 45000,
    type: "pengeluaran",
    category: "Makanan & Minuman",
    source: "Cash",
    notes: "Nasi Padang Ayam Pop + Teh Es",
    date: "2026-07-01",
  },
  {
    id: "t5",
    nominal: 650000,
    type: "pengeluaran",
    category: "Belanja",
    source: "ShopeePay",
    notes: "Belanja Bulanan Supermarket",
    date: "2026-07-02",
  },
  {
    id: "t6",
    nominal: 18000,
    type: "pengeluaran",
    category: "Transportasi",
    source: "GoPay",
    notes: "Ojek Online ke Kantor",
    date: "2026-07-02",
  },
];
