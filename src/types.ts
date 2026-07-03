export interface Transaction {
  id: string;
  nominal: number;
  type: "pemasukan" | "pengeluaran";
  category: string;
  source: string;
  notes: string;
  date: string; // Format: YYYY-MM-DD
}

export type WalletType = "Cash" | "Bank" | "e-Wallet" | "Investasi";

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  isPinned: boolean;
  isActive: boolean;
}

export interface Category {
  id: string;
  name: string;
  type: "pemasukan" | "pengeluaran" | "keduanya";
  icon: string; // Emoji atau nama ikon Lucide
  color: string; // Kelas warna background/teks Tailwind (misal: "rose")
}

export interface SettingsState {
  apiKey: string;
  isAiEnabled: boolean;
  theme: "light" | "dark";
  currency: string;
  weeklyBudget: number; // 0 jika tidak diset
  challengeWeekendTarget?: number;
  challengeTransportTarget?: number;
  challengeInvestTarget?: number;
  challengeFoodTarget?: number;
}
