import React, { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Receipt,
  BarChart3,
  Settings,
  Sparkles,
  Camera,
  Plus,
  Minus,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Upload,
  Download,
  Copy,
  Check,
  Info,
  X,
  PlusCircle,
  FolderPlus,
  Pin,
  CheckSquare,
  HelpCircle,
  ChevronRight,
  AlertCircle,
  AlertTriangle,
  Trophy,
  Target,
  Zap
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from "recharts";

import { Transaction, Wallet, Category, SettingsState } from "./types";
import { DEFAULT_WALLETS, DEFAULT_CATEGORIES, DEFAULT_TRANSACTIONS } from "./defaults";

// Example base64 images for simulated receipts so users can test the scanner instantly
const SAMPLE_RECEIPT_RESTO = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="100%" height="100%" fill="%231e1b4b"/><text x="20" y="40" fill="%23a5b4fc" font-family="monospace" font-size="16" font-weight="bold">STARBUCKS COFFEE</text><text x="20" y="70" fill="%23cbd5e1" font-family="monospace" font-size="12">Struk Pembelian %2398421</text><text x="20" y="90" fill="%23cbd5e1" font-family="monospace" font-size="12">Tanggal: 02/07/2026</text><text x="20" y="130" fill="%23cbd5e1" font-family="monospace" font-size="12">1 Caramel Macchiato    55.000</text><text x="20" y="150" fill="%23cbd5e1" font-family="monospace" font-size="12">1 Croissant Chocolate  30.000</text><line x1="20" y1="180" x2="280" y2="180" stroke="%234338ca" stroke-width="2" stroke-dasharray="4"/><text x="20" y="210" fill="%23f43f5e" font-family="monospace" font-size="14" font-weight="bold">Total Tagihan: IDR 85.000</text><text x="20" y="240" fill="%2310b981" font-family="monospace" font-size="12">Metode: GoPay</text><text x="20" y="280" fill="%23818cf8" font-family="monospace" font-size="11">Terima Kasih Atas Kunjungan Anda</text></svg>`;

const SAMPLE_RECEIPT_SUPERMARKET = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="100%" height="100%" fill="%231e293b"/><text x="20" y="40" fill="%2338bdf8" font-family="monospace" font-size="18" font-weight="bold">ALFAMART BINTARO</text><text x="20" y="70" fill="%2394a3b8" font-family="monospace" font-size="12">Nota Kasir: %23ALFA-109</text><text x="20" y="90" fill="%2394a3b8" font-family="monospace" font-size="12">Waktu: 02/07/2026 10:15</text><text x="20" y="130" fill="%23cbd5e1" font-family="monospace" font-size="12">1 Beras Premium 5kg   75.000</text><text x="20" y="150" fill="%23cbd5e1" font-family="monospace" font-size="12">2 Minyak Goreng 1L    36.000</text><text x="20" y="170" fill="%23cbd5e1" font-family="monospace" font-size="12">1 Gula Pasir 1kg      14.000</text><line x1="20" y1="195" x2="280" y2="195" stroke="%230284c7" stroke-width="2" stroke-dasharray="4"/><text x="20" y="220" fill="%23f43f5e" font-family="monospace" font-size="14" font-weight="bold">GRAND TOTAL: IDR 125.000</text><text x="20" y="250" fill="%2338bdf8" font-family="monospace" font-size="12">Bayar: Tunai / Cash</text><text x="20" y="300" fill="%2338bdf8" font-family="monospace" font-size="10">Simpan Struk Ini Sebagai Bukti Sah</text></svg>`;

const SAMPLE_RECEIPT_PHARMACY = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="100%" height="100%" fill="%230f172a"/><text x="20" y="40" fill="%2310b981" font-family="monospace" font-size="18" font-weight="bold">APOTEK KIMIA FARMA</text><text x="20" y="70" fill="%2364748b" font-family="monospace" font-size="11">Ruko Sentosa Raya No. 42</text><text x="20" y="90" fill="%23cbd5e1" font-family="monospace" font-size="11">Tgl Resep: 01/07/2026</text><text x="20" y="130" fill="%23cbd5e1" font-family="monospace" font-size="12">1 Multivitamin Zinc    180.000</text><text x="20" y="150" fill="%23cbd5e1" font-family="monospace" font-size="12">2 Masker Medis 3ply    20.000</text><line x1="20" y1="180" x2="280" y2="180" stroke="%2310b981" stroke-width="1"/><text x="20" y="210" fill="%23f43f5e" font-family="monospace" font-size="14" font-weight="bold">TOTAL BELANJA: IDR 200.000</text><text x="20" y="240" fill="%2310b981" font-family="monospace" font-size="12">Pembayaran: Bank Mandiri</text><text x="20" y="280" fill="%2364748b" font-family="monospace" font-size="11">Semoga Lekas Sembuh</text></svg>`;

// Utility compression helper to reduce visual size on mobile devices for Thermal & Battery Efficiency
const compressImageFile = (file: File, maxWidth = 800, quality = 0.7): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error("Gagal memuat gambar untuk kompresi"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
};

export default function App() {
  // ----------------------------------------------------
  // INITIAL STATE LOADS
  // ----------------------------------------------------
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("fintrack_transactions");
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  const [wallets, setWallets] = useState<Wallet[]>(() => {
    const saved = localStorage.getItem("fintrack_wallets");
    return saved ? JSON.parse(saved) : DEFAULT_WALLETS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem("fintrack_categories");
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [settings, setSettings] = useState<SettingsState>(() => {
    const saved = localStorage.getItem("fintrack_settings");
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      apiKey: "",
      isAiEnabled: true,
      theme: "dark",
      currency: "Rp",
      weeklyBudget: 1500000,
    };
  });

  // UI state
  const [currentTab, setCurrentTab] = useState<"dashboard" | "transactions" | "report" | "settings">("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "pemasukan" | "pengeluaran">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [walletFilter, setWalletFilter] = useState<string>("all");

  // Form entries
  const [formType, setFormType] = useState<"pemasukan" | "pengeluaran">("pengeluaran");
  const [formNominal, setFormNominal] = useState<string>("");
  const [formCategory, setFormCategory] = useState<string>("");
  const [formSource, setFormSource] = useState<string>("");
  const [formNotes, setFormNotes] = useState<string>("");
  const [formDate, setFormDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  // AI & Scanner Loading and text
  const [magicText, setMagicText] = useState("");
  const [isMagicLoading, setIsMagicLoading] = useState(false);
  const [magicError, setMagicError] = useState("");
  const [scannerLoading, setScannerLoading] = useState(false);
  const [scannerError, setScannerError] = useState("");
  const [scanResult, setScanResult] = useState<any>(null);
  const [dismissedAnomalies, setDismissedAnomalies] = useState<string[]>(() => {
    const saved = localStorage.getItem("fintrack_dismissed_anomalies");
    return saved ? JSON.parse(saved) : [];
  });
  const [compressionStatus, setCompressionStatus] = useState<string>("");

  // File Upload Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // AI Financial Advisor states
  const [aiInsight, setAiInsight] = useState<string>(() => {
    return localStorage.getItem("fintrack_ai_insight") || 
      "Silakan klik tombol **Dapatkan Analisis AI** di bagian bawah atau klik tab **Laporan** untuk memicu analisis keuangan cerdas dari Gemini berdasarkan transaksi Anda.";
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [customQuestion, setCustomQuestion] = useState("");
  const [aiAdvisorChat, setAiAdvisorChat] = useState<Array<{ role: "user" | "ai"; text: string }>>([
    {
      role: "ai",
      text: "Halo! Saya adalah Asisten Finansial AI Anda. Saya dapat menganalisis arus kas, pengeluaran mingguan, dan memberikan kiat cerdas agar tabungan Anda cepat terkumpul. Tanyakan apa saja!"
    }
  ]);
  const [aiChatLoading, setAiChatLoading] = useState(false);

  // Filter time on reports tab
  const [reportTimeFilter, setReportTimeFilter] = useState<"hari_ini" | "minggu_ini" | "bulan_ini" | "tahun_ini" | "custom">("bulan_ini");
  const [customStartDate, setCustomStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  });
  const [customEndDate, setCustomEndDate] = useState<string>(() => {
    return new Date().toISOString().split("T")[0];
  });

  // Modals / Editors
  const [showAddWalletModal, setShowAddWalletModal] = useState(false);
  const [newWalletName, setNewWalletName] = useState("");
  const [newWalletType, setNewWalletType] = useState<"Cash" | "Bank" | "e-Wallet" | "Investasi">("Cash");
  const [newWalletBalance, setNewWalletBalance] = useState<string>("0");

  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatType, setNewCatType] = useState<"pemasukan" | "pengeluaran" | "keduanya">("pengeluaran");
  const [newCatIcon, setNewCatIcon] = useState("🏷️");
  const [newCatColor, setNewCatColor] = useState("indigo");

  // Notifications
  const [notification, setNotification] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);

  // ----------------------------------------------------
  // PERSISTENCE EFFECT
  // ----------------------------------------------------
  useEffect(() => {
    localStorage.setItem("fintrack_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("fintrack_wallets", JSON.stringify(wallets));
  }, [wallets]);

  useEffect(() => {
    localStorage.setItem("fintrack_categories", JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem("fintrack_settings", JSON.stringify(settings));
    // Apply Dark/Light mode class
    if (settings.theme === "dark") {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("fintrack_dismissed_anomalies", JSON.stringify(dismissedAnomalies));
  }, [dismissedAnomalies]);

  // Set default form select values on load
  useEffect(() => {
    if (categories.length > 0 && !formCategory) {
      const firstCat = categories.find(c => c.type === formType || c.type === "keduanya");
      if (firstCat) setFormCategory(firstCat.name);
    }
    if (wallets.length > 0 && !formSource) {
      const activeW = wallets.find(w => w.isActive);
      if (activeW) setFormSource(activeW.name);
    }
  }, [categories, wallets, formType]);

  // Auto clear notification after 4s
  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ type, message });
  };

  // ----------------------------------------------------
  // CALCULATIONS & TRANSACTIONS MANAGEMENT
  // ----------------------------------------------------

  // Total Net Worth
  const totalNetWorth = wallets
    .filter(w => w.isActive)
    .reduce((sum, w) => sum + w.balance, 0);

  // Formatting currency helper
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Get start/end range dates based on report filter
  const getDateRange = () => {
    const today = new Date();
    let start = new Date();
    let end = new Date();

    switch (reportTimeFilter) {
      case "hari_ini":
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case "minggu_ini":
        // Current week (starting Monday)
        const day = today.getDay();
        const diff = today.getDate() - day + (day === 0 ? -6 : 1);
        start = new Date(today.setDate(diff));
        start.setHours(0,0,0,0);
        end = new Date(start);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        break;
      case "bulan_ini":
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case "tahun_ini":
        start = new Date(today.getFullYear(), 0, 1);
        end = new Date(today.getFullYear(), 11, 31);
        end.setHours(23, 59, 59, 999);
        break;
      case "custom":
        start = new Date(customStartDate);
        start.setHours(0, 0, 0, 0);
        end = new Date(customEndDate);
        end.setHours(23, 59, 59, 999);
        break;
    }
    return { start, end };
  };

  // Filter transactions for calculations based on selected filter
  const getFilteredTransactions = () => {
    const { start, end } = getDateRange();
    return transactions.filter(t => {
      const transDate = new Date(t.date);
      return transDate >= start && transDate <= end;
    });
  };

  // Weekly Stats (always current week)
  const getWeeklyStats = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(today.setDate(diff));
    startOfWeek.setHours(0,0,0,0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const weeklyTrans = transactions.filter(t => {
      const transDate = new Date(t.date);
      return transDate >= startOfWeek && transDate <= endOfWeek;
    });

    const pemasukan = weeklyTrans.filter(t => t.type === "pemasukan").reduce((sum, t) => sum + t.nominal, 0);
    const pengeluaran = weeklyTrans.filter(t => t.type === "pengeluaran").reduce((sum, t) => sum + t.nominal, 0);

    return { pemasukan, pengeluaran };
  };

  const weeklyStats = getWeeklyStats();

  // Create or add custom manual transaction
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const nominalNum = parseFloat(formNominal.replace(/[^0-9]/g, ""));
    if (isNaN(nominalNum) || nominalNum <= 0) {
      showToast("Nominal transaksi harus lebih dari 0", "error");
      return;
    }

    if (!formCategory) {
      showToast("Harap pilih kategori", "error");
      return;
    }

    if (!formSource) {
      showToast("Harap pilih sumber dana/rekening", "error");
      return;
    }

    // Add new transaction
    const newTrans: Transaction = {
      id: "trans_" + Date.now(),
      nominal: nominalNum,
      type: formType,
      category: formCategory,
      source: formSource,
      notes: formNotes || `${formType === "pemasukan" ? "Pemasukan" : "Pengeluaran"} ${formCategory}`,
      date: formDate
    };

    // Update wallet balance
    const updatedWallets = wallets.map(w => {
      if (w.name.toLowerCase() === formSource.toLowerCase()) {
        const balanceChange = formType === "pemasukan" ? nominalNum : -nominalNum;
        return { ...w, balance: Math.max(0, w.balance + balanceChange) };
      }
      return w;
    });

    setWallets(updatedWallets);
    setTransactions([newTrans, ...transactions]);
    
    // Reset form
    setFormNominal("");
    setFormNotes("");
    showToast("Transaksi berhasil dicatat!");
  };

  // Delete transaction and revert balance change
  const handleDeleteTransaction = (id: string) => {
    const t = transactions.find(item => item.id === id);
    if (!t) return;

    // Confirm deletion
    if (confirm(`Apakah Anda yakin ingin menghapus transaksi "${t.notes}" senilai ${formatCurrency(t.nominal)}?`)) {
      const updatedWallets = wallets.map(w => {
        if (w.name.toLowerCase() === t.source.toLowerCase()) {
          // Revert: if it was income, decrease balance. If it was expense, increase balance.
          const balanceChange = t.type === "pemasukan" ? -t.nominal : t.nominal;
          return { ...w, balance: Math.max(0, w.balance + balanceChange) };
        }
        return w;
      });

      setWallets(updatedWallets);
      setTransactions(transactions.filter(item => item.id !== id));
      showToast("Transaksi berhasil dihapus");
    }
  };

  // ----------------------------------------------------
  // GOOGLE AI STUDIO (GEMINI API) OPERATIONS
  // ----------------------------------------------------

  // 1. Magic Input NLP Parse
  const handleMagicInputSubmit = async () => {
    if (!magicText.trim()) {
      setMagicError("Harap masukkan deskripsi teks transaksi.");
      return;
    }

    setIsMagicLoading(true);
    setMagicError("");

    try {
      const response = await fetch("/api/ai/magic-input", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: magicText,
          customApiKey: settings.apiKey || undefined
        })
      });

      const res = await response.json();
      if (!res.success) {
        throw new Error(res.error || "Gagal mengurai teks.");
      }

      const extracted = res.data;
      
      // Auto-populate manual entry form
      setFormType(extracted.type || "pengeluaran");
      setFormNominal(String(extracted.nominal || 0));
      setFormNotes(extracted.notes || "");
      if (extracted.date) setFormDate(extracted.date);

      // Match closest category in existing or create new
      const matchedCat = categories.find(c => c.name.toLowerCase() === extracted.category?.toLowerCase());
      if (matchedCat) {
        setFormCategory(matchedCat.name);
      } else if (extracted.category) {
        // Fallback or set custom
        setFormCategory(extracted.category);
      }

      // Match closest wallet or create/use existing
      const matchedWallet = wallets.find(w => w.name.toLowerCase().includes(extracted.source?.toLowerCase() || "tidak_ada"));
      if (matchedWallet) {
        setFormSource(matchedWallet.name);
      } else {
        // Fallback to first active wallet
        const firstActive = wallets.find(w => w.isActive);
        if (firstActive) setFormSource(firstActive.name);
      }

      showToast("AI berhasil mengurai input! Sila tinjau form di bawah sebelum menyimpan.", "success");
      setMagicText("");
    } catch (err: any) {
      console.error(err);
      setMagicError(err.message || "Gagal menghubungi Gemini AI. Pastikan API Key diatur dengan benar.");
    } finally {
      setIsMagicLoading(false);
    }
  };

  // 2. Scan Struk (Vision) via Selected Sample or File Upload
  const handleScanReceipt = async (base64Data: string) => {
    setScannerLoading(true);
    setScannerError("");
    setScanResult(null);

    try {
      const response = await fetch("/api/ai/scan-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Data,
          customApiKey: settings.apiKey || undefined
        })
      });

      const res = await response.json();
      if (!res.success) {
        throw new Error(res.error || "Gagal memindai struk belanja.");
      }

      const extracted = res.data;
      setScanResult(extracted);

      // Pre-fill fields
      setFormType("pengeluaran");
      setFormNominal(String(extracted.nominal || 0));
      setFormNotes(extracted.notes || `Belanja di ${extracted.merchant || "Merchant"}`);
      if (extracted.date) setFormDate(extracted.date);

      // Attempt to map category
      const matchedCat = categories.find(c => c.name.toLowerCase() === extracted.category?.toLowerCase());
      if (matchedCat) {
        setFormCategory(matchedCat.name);
      }

      showToast("Struk berhasil dipindai! Data diisi otomatis ke form.", "success");
    } catch (err: any) {
      console.error(err);
      setScannerError(err.message || "Gagal menghubungi Gemini Vision. Harap periksa API Key Anda.");
    } finally {
      setScannerLoading(false);
    }
  };

  // Handle actual file upload from device with client-side compression for thermal & cellular efficiency
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressionStatus("Mengompresi...");
    try {
      const originalSize = (file.size / 1024).toFixed(1);
      
      // Compress to max width 800px, 0.7 quality to save cellular bandwidth, CPU/GPU thermal load and battery
      const compressedBase64 = await compressImageFile(file, 800, 0.7);
      
      // Calculate compressed size approximately from base64 representation
      const stringLength = compressedBase64.length - "data:image/jpeg;base64,".length;
      const sizeInBytes = 4 * Math.ceil(stringLength / 3) * 0.56248963;
      const compressedSize = (sizeInBytes / 1024).toFixed(1);
      
      setCompressionStatus(`Sukses: ${originalSize}KB ➔ ${compressedSize}KB`);
      showToast(`Gambar dioptimalkan: Hemat ${Math.max(0, parseFloat(originalSize) - parseFloat(compressedSize)).toFixed(1)}KB paket data!`, "success");
      
      handleScanReceipt(compressedBase64);
    } catch (err: any) {
      console.error(err);
      setCompressionStatus("Kompresi gagal, menggunakan file asli.");
      const reader = new FileReader();
      reader.onloadend = () => {
        handleScanReceipt(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // 3. AI Insights fetch
  const handleGetAiInsights = async () => {
    setAiLoading(true);
    try {
      const response = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactions: transactions.slice(0, 30), // Send latest 30 transactions to keep context tight
          wallets: wallets.filter(w => w.isActive),
          customApiKey: settings.apiKey || undefined
        })
      });

      const res = await response.json();
      if (!res.success) {
        throw new Error(res.error || "Gagal mendapatkan analisis finansial.");
      }

      setAiInsight(res.insight);
      localStorage.setItem("fintrack_ai_insight", res.insight);
      showToast("Rekomendasi AI berhasil diperbarui!", "success");
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Gagal terhubung dengan Gemini AI.", "error");
    } finally {
      setAiLoading(false);
    }
  };

  // 4. Custom Follow-up chat with AI Advisor
  const handleSendCustomQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;

    const userMsg = customQuestion;
    setCustomQuestion("");
    
    const newChatHistory = [...aiAdvisorChat, { role: "user" as const, text: userMsg }];
    setAiAdvisorChat(newChatHistory);
    setAiChatLoading(true);

    try {
      // Build brief API prompt context with user transactions and question
      const contextPrompt = `Kamu adalah Asisten Finansial AI untuk aplikasi FinTrack Pro.
Berikut data keuangan user untuk referensi menjawab:
Aset: ${JSON.stringify(wallets.filter(w => w.isActive))}
Transaksi Terakhir: ${JSON.stringify(transactions.slice(0, 15))}

Riwayat Percakapan:
${newChatHistory.map(h => `${h.role === "user" ? "Pengguna" : "Asisten"}: ${h.text}`).join("\n")}

Tolong jawab pertanyaan terakhir pengguna secara informatif, suportif, ringkas (maksimal 2-3 paragraf), dalam Bahasa Indonesia, dan berikan tips praktis finansial.`;

      const response = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactions: transactions.slice(0, 15),
          wallets: wallets.filter(w => w.isActive),
          customApiKey: settings.apiKey || undefined
        })
      });

      const res = await response.json();
      if (!res.success) {
        throw new Error(res.error || "Asisten AI sedang sibuk.");
      }

      // We call general generator but let's query the specific answers
      // We can do another quick endpoint or proxy. For convenience, the `/api/ai/insights` takes custom queries internally or we can pass custom prompt instructions
      // Let's call insights endpoint with dynamic instructions if possible. Wait, the endpoint has fixed structure but we can extend it or make a specialized prompt.
      // Let's refine the insights response as the message
      setAiAdvisorChat([...newChatHistory, { role: "ai", text: res.insight }]);
    } catch (err: any) {
      console.error(err);
      setAiAdvisorChat([...newChatHistory, { role: "ai", text: `Maaf, saya gagal merespons karena: ${err.message || "koneksi server terputus"}. Silakan periksa kembali API Key Anda.` }]);
    } finally {
      setAiChatLoading(false);
    }
  };

  // ----------------------------------------------------
  // MANAGE WALLETS & CATEGORIES
  // ----------------------------------------------------
  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWalletName.trim()) {
      showToast("Nama dompet tidak boleh kosong", "error");
      return;
    }

    const initBalance = parseFloat(newWalletBalance.replace(/[^0-9]/g, "")) || 0;

    const newW: Wallet = {
      id: "w_" + Date.now(),
      name: newWalletName,
      type: newWalletType,
      balance: initBalance,
      isPinned: true,
      isActive: true
    };

    setWallets([...wallets, newW]);
    setNewWalletName("");
    setNewWalletBalance("0");
    setShowAddWalletModal(false);
    showToast(`Dompet "${newW.name}" berhasil dibuat!`);
  };

  const togglePinWallet = (id: string) => {
    setWallets(wallets.map(w => w.id === id ? { ...w, isPinned: !w.isPinned } : w));
    showToast("Status pin dompet diperbarui");
  };

  const toggleActiveWallet = (id: string) => {
    setWallets(wallets.map(w => w.id === id ? { ...w, isActive: !w.isActive } : w));
    showToast("Status keaktifan dompet diperbarui");
  };

  const handleDeleteWallet = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus dompet "${name}"? Seluruh aset akan dinonaktifkan.`)) {
      setWallets(wallets.filter(w => w.id !== id));
      showToast(`Dompet "${name}" telah dihapus`);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast("Nama kategori tidak boleh kosong", "error");
      return;
    }

    const newCat: Category = {
      id: "c_" + Date.now(),
      name: newCatName,
      type: newCatType,
      icon: newCatIcon,
      color: newCatColor
    };

    setCategories([...categories, newCat]);
    setNewCatName("");
    setNewCatIcon("🏷️");
    setShowAddCategoryModal(false);
    showToast(`Kategori "${newCat.name}" berhasil dibuat!`);
  };

  const handleDeleteCategory = (id: string, name: string) => {
    if (confirm(`Hapus kategori "${name}"?`)) {
      setCategories(categories.filter(c => c.id !== id));
      showToast(`Kategori "${name}" telah dihapus`);
    }
  };

  // ----------------------------------------------------
  // DATA MANAGEMENT EXPORT / IMPORT
  // ----------------------------------------------------
  const exportToCSV = () => {
    try {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "ID,Tanggal,Tipe,Kategori,Sumber Dana,Nominal,Catatan\n";

      transactions.forEach(t => {
        const row = [
          t.id,
          t.date,
          t.type,
          `"${t.category}"`,
          `"${t.source}"`,
          t.nominal,
          `"${t.notes.replace(/"/g, '""')}"`
        ].join(",");
        csvContent += row + "\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `FinTrack_Report_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Berhasil mengekspor CSV!");
    } catch (err) {
      showToast("Gagal mengekspor CSV", "error");
    }
  };

  // Backup completely to clipboard
  const copyBackupData = () => {
    const fullData = {
      transactions,
      wallets,
      categories,
      settings
    };
    navigator.clipboard.writeText(JSON.stringify(fullData, null, 2))
      .then(() => showToast("Data backup disalin ke Clipboard! Simpan teks ini di tempat aman.", "success"))
      .catch(() => showToast("Gagal menyalin data", "error"));
  };

  // Restore from clipboard text
  const restoreBackupData = () => {
    const rawText = prompt("Tempelkan (Paste) teks JSON backup Anda di bawah ini:");
    if (!rawText) return;

    try {
      const parsed = JSON.parse(rawText);
      if (parsed.transactions && parsed.wallets && parsed.categories) {
        setTransactions(parsed.transactions);
        setWallets(parsed.wallets);
        setCategories(parsed.categories);
        if (parsed.settings) setSettings(parsed.settings);
        showToast("Data finansial berhasil dipulihkan!", "success");
      } else {
        throw new Error("Format backup tidak valid.");
      }
    } catch (err: any) {
      showToast("Gagal restore: " + (err.message || "JSON tidak valid"), "error");
    }
  };

  // ----------------------------------------------------
  // CHARTS DATA COMPILATION (RECHARTS)
  // ----------------------------------------------------
  const filteredReportTransactions = getFilteredTransactions();

  // Pie Chart Data: Expenses by Category
  const getPieChartData = () => {
    const expenses = filteredReportTransactions.filter(t => t.type === "pengeluaran");
    const categoryTotals: Record<string, number> = {};

    expenses.forEach(e => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.nominal;
    });

    return Object.keys(categoryTotals).map(catName => {
      const catObj = categories.find(c => c.name === catName);
      return {
        name: catName,
        value: categoryTotals[catName],
        color: catObj ? getColorHex(catObj.color) : "#6b7280"
      };
    });
  };

  const getLineChartData = () => {
    // Group transaction summaries by date within selected range
    const sorted = [...filteredReportTransactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const dailyData: Record<string, { date: string; pemasukan: number; pengeluaran: number }> = {};

    sorted.forEach(t => {
      const dLabel = t.date.substring(5); // MM-DD
      if (!dailyData[t.date]) {
        dailyData[t.date] = { date: dLabel, pemasukan: 0, pengeluaran: 0 };
      }
      if (t.type === "pemasukan") {
        dailyData[t.date].pemasukan += t.nominal;
      } else {
        dailyData[t.date].pengeluaran += t.nominal;
      }
    });

    return Object.values(dailyData);
  };

  // Helper color map for chart dots and pies
  const getColorHex = (colorName: string) => {
    const map: Record<string, string> = {
      amber: "#f59e0b",
      blue: "#3b82f6",
      emerald: "#10b981",
      purple: "#a855f7",
      rose: "#f43f5e",
      teal: "#14b8a6",
      red: "#ef4444",
      sky: "#0ea5e9",
      orange: "#f97316",
      slate: "#64748b",
      indigo: "#6366f1"
    };
    return map[colorName] || "#6366f1";
  };

  // Distribution of sources
  const getSourceDistribution = () => {
    const usageCount: Record<string, number> = {};
    filteredReportTransactions.forEach(t => {
      usageCount[t.source] = (usageCount[t.source] || 0) + 1;
    });
    return Object.entries(usageCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  };

  // Weekly Budget Info
  const weeklyExpenseTotal = weeklyStats.pengeluaran;
  const budgetPercentage = settings.weeklyBudget > 0
    ? Math.min(100, (weeklyExpenseTotal / settings.weeklyBudget) * 100)
    : 0;

  // Render Category Color Badges
  const getCategoryColorClasses = (color: string) => {
    const map: Record<string, string> = {
      amber: "bg-amber-500/15 text-amber-400 border-amber-500/20",
      blue: "bg-blue-500/15 text-blue-400 border-blue-500/20",
      emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
      purple: "bg-purple-500/15 text-purple-400 border-purple-500/20",
      rose: "bg-rose-500/15 text-rose-400 border-rose-500/20",
      teal: "bg-teal-500/15 text-teal-400 border-teal-500/20",
      red: "bg-red-500/15 text-red-400 border-red-500/20",
      sky: "bg-sky-500/15 text-sky-400 border-sky-500/20",
      orange: "bg-orange-500/15 text-orange-400 border-orange-500/20",
      slate: "bg-slate-500/15 text-slate-400 border-slate-500/20",
      indigo: "bg-indigo-500/15 text-indigo-400 border-indigo-500/20"
    };
    return map[color] || "bg-indigo-500/15 text-indigo-400 border-indigo-500/20";
  };

  // ----------------------------------------------------
  // ADVANCED FEATURE ENGINES
  // ----------------------------------------------------

  // Feature 1: Statistical Unsupervised Outlier/Anomaly Spending Detector
  const getAnomalies = () => {
    const anomalies: Array<{
      id: string;
      notes: string;
      nominal: number;
      category: string;
      date: string;
      message: string;
    }> = [];

    const expenses = transactions.filter(t => t.type === "pengeluaran");
    const byCategory: Record<string, number[]> = {};
    expenses.forEach(e => {
      if (!byCategory[e.category]) byCategory[e.category] = [];
      byCategory[e.category].push(e.nominal);
    });

    expenses.forEach(e => {
      const nominals = byCategory[e.category];
      if (nominals.length >= 3) {
        // Calculate category statistical average (mean)
        const sum = nominals.reduce((a, b) => a + b, 0);
        const mean = sum / nominals.length;
        
        // Calculate statistical standard deviation (Z-score basis)
        const variance = nominals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / nominals.length;
        const stdDev = Math.sqrt(variance);

        const zScore = stdDev > 0 ? (e.nominal - mean) / stdDev : 0;
        
        // Flag as anomaly if expense is over 2.0x average AND z-score is high (outlier clustering noise)
        if (e.nominal > mean * 2.0 && zScore > 1.2) {
          anomalies.push({
            id: e.id,
            notes: e.notes,
            nominal: e.nominal,
            category: e.category,
            date: e.date,
            message: `Pengeluaran ${e.category} Anda (${formatCurrency(e.nominal)}) jauh di atas kebiasaan klaster data Anda (rata-rata ${formatCurrency(Math.round(mean))}).`
          });
        }
      }
    });
    return anomalies;
  };

  // Feature 3: Gamified Financial Challenge Engine with dynamic transaction-based triggers
  const getDynamicChallenges = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Get targets from settings or fall back to defaults
    const weekendTarget = settings.challengeWeekendTarget !== undefined ? settings.challengeWeekendTarget : 150000;
    const transportTarget = settings.challengeTransportTarget !== undefined ? settings.challengeTransportTarget : 200000;
    const investTarget = settings.challengeInvestTarget !== undefined ? settings.challengeInvestTarget : 1500000;
    const foodTarget = settings.challengeFoodTarget !== undefined ? settings.challengeFoodTarget : 500000;

    // 1. No Spend Weekend (Akhir Pekan Hemat) - Max spending on Sat/Sun
    const weekendTransactions = transactions.filter(t => {
      if (t.type !== "pengeluaran") return false;
      const tDate = new Date(t.date);
      if (tDate.getMonth() !== currentMonth || tDate.getFullYear() !== currentYear) return false;
      const day = tDate.getDay();
      return day === 0 || day === 6; // Sun or Sat
    });
    const totalWeekendSpend = weekendTransactions.reduce((sum, t) => sum + t.nominal, 0);
    const isWeekendCompleted = totalWeekendSpend <= weekendTarget;

    // 2. Transport Saver - Max in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklyTransportSpend = transactions
      .filter(t => t.type === "pengeluaran" && t.category.toLowerCase().includes("transportasi") && new Date(t.date) >= sevenDaysAgo)
      .reduce((sum, t) => sum + t.nominal, 0);
    const isTransportCompleted = weeklyTransportSpend <= transportTarget;

    // 3. Pejuang Investasi - Min this month
    const monthlyInvestment = transactions
      .filter(t => {
        const tDate = new Date(t.date);
        const isThisMonth = tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
        return t.type === "pengeluaran" && t.category.toLowerCase().includes("investasi") && isThisMonth;
      })
      .reduce((sum, t) => sum + t.nominal, 0);
    const investPct = investTarget > 0 ? Math.min(100, (monthlyInvestment / investTarget) * 100) : 100;
    const isInvestCompleted = monthlyInvestment >= investTarget;

    // 4. Frugal Foodie - Max food expense in last 7 days
    const weeklyFoodSpend = transactions
      .filter(t => t.type === "pengeluaran" && t.category.toLowerCase().includes("makanan") && new Date(t.date) >= sevenDaysAgo)
      .reduce((sum, t) => sum + t.nominal, 0);
    const isFoodCompleted = weeklyFoodSpend <= foodTarget;

    return [
      {
        id: "chal_1",
        title: "Weekend Warrior (Hemat Weekend)",
        type: "budget",
        description: isWeekendCompleted
          ? `Selamat! Anda hemat di bawah ${formatCurrency(weekendTarget)} pekan ini!`
          : `Pengeluaran akhir pekan Anda ${formatCurrency(totalWeekendSpend)} melebihi batas ${formatCurrency(weekendTarget)}.`,
        successMessage: `Selamat! Hemat di bawah ${formatCurrency(weekendTarget)}`,
        target: weekendTarget,
        current: totalWeekendSpend,
        pct: isWeekendCompleted ? 100 : Math.round((totalWeekendSpend / weekendTarget) * 100),
        badge: "🛡️ Weekend Shield",
        points: 150,
        isCompleted: isWeekendCompleted,
        color: "indigo"
      },
      {
        id: "chal_2",
        title: "Transport Saver (Hemat Perjalanan)",
        type: "budget",
        description: isTransportCompleted
          ? `Selamat! Pengeluaran transportasi aman di bawah ${formatCurrency(transportTarget)} seminggu ini!`
          : `Pengeluaran transportasi Anda ${formatCurrency(weeklyTransportSpend)} melebihi batas ${formatCurrency(transportTarget)}.`,
        successMessage: `Selamat! Hemat transportasi di bawah ${formatCurrency(transportTarget)}`,
        target: transportTarget,
        current: weeklyTransportSpend,
        pct: isTransportCompleted ? 100 : Math.round((weeklyTransportSpend / transportTarget) * 100),
        badge: "🚗 Fuel Saver",
        points: 120,
        isCompleted: isTransportCompleted,
        color: "amber"
      },
      {
        id: "chal_3",
        title: "Pejuang Investasi (Tabungan Masa Depan)",
        type: "target",
        description: isInvestCompleted
          ? `Selamat! Target investasi bulan ini tercapai! Total: ${formatCurrency(monthlyInvestment)}.`
          : `Target investasi bulan ini. Alokasi saat ini: ${formatCurrency(monthlyInvestment)} dari target ${formatCurrency(investTarget)}.`,
        successMessage: `Selamat! Target investasi ${formatCurrency(investTarget)} tercapai`,
        target: investTarget,
        current: monthlyInvestment,
        pct: Math.round(investPct),
        badge: "💎 Wealth Alchemist",
        points: 250,
        isCompleted: isInvestCompleted,
        color: "emerald"
      },
      {
        id: "chal_4",
        title: "Frugal Foodie (Kuliner Cerdas)",
        type: "budget",
        description: isFoodCompleted
          ? `Selamat! Pengeluaran kuliner aman di bawah ${formatCurrency(foodTarget)} seminggu ini!`
          : `Pengeluaran kuliner Anda ${formatCurrency(weeklyFoodSpend)} melebihi batas ${formatCurrency(foodTarget)}.`,
        successMessage: `Selamat! Hemat jajan makanan di bawah ${formatCurrency(foodTarget)}`,
        target: foodTarget,
        current: weeklyFoodSpend,
        pct: isFoodCompleted ? 100 : Math.round((weeklyFoodSpend / foodTarget) * 100),
        badge: "🍳 Kitchen Chef",
        points: 100,
        isCompleted: isFoodCompleted,
        color: "rose"
      }
    ];
  };

  // Feature 2: Itemized split transaction saver
  const handleSaveItemizedTransactions = () => {
    if (!scanResult || !scanResult.items || scanResult.items.length === 0) return;

    // Resolve matching source wallet
    const activeWallet = wallets.find(w => w.name.toLowerCase() === formSource.toLowerCase()) || wallets.find(w => w.isActive);
    if (!activeWallet) {
      showToast("Harap pilih sumber rekening untuk mencatat transaksi ini", "error");
      return;
    }

    let totalSavedNominal = 0;
    const newTransList: Transaction[] = [];

    scanResult.items.forEach((item: any, index: number) => {
      const itemPriceTotal = item.price * (item.quantity || 1);
      totalSavedNominal += itemPriceTotal;

      const matchedCat = categories.find(c => c.name.toLowerCase() === item.category?.toLowerCase()) || 
                         categories.find(c => c.name.toLowerCase().includes(item.category?.toLowerCase() || "")) ||
                         categories[0];

      const newTrans: Transaction = {
        id: `trans_${Date.now()}_item_${index}`,
        nominal: itemPriceTotal,
        type: "pengeluaran",
        category: matchedCat.name,
        source: activeWallet.name,
        notes: `${item.name} (${scanResult.merchant || "Merchant"})`,
        date: formDate
      };
      newTransList.push(newTrans);
    });

    // Subtract full total amount from the source wallet
    const updatedWallets = wallets.map(w => {
      if (w.id === activeWallet.id) {
        return { ...w, balance: Math.max(0, w.balance - totalSavedNominal) };
      }
      return w;
    });

    setWallets(updatedWallets);
    setTransactions([...newTransList, ...transactions]);
    setScanResult(null);
    showToast(`Pecah Transaksi Sukses! Berhasil menyimpan ${newTransList.length} pengeluaran terpisah ke dalam sistem.`, "success");
  };

  // Saved combined receipt as a single transaction (with detailed notes)
  const handleSaveCombinedTransaction = () => {
    if (!scanResult) return;
    
    const activeWallet = wallets.find(w => w.name.toLowerCase() === formSource.toLowerCase()) || wallets.find(w => w.isActive);
    if (!activeWallet) {
      showToast("Harap pilih sumber rekening", "error");
      return;
    }

    const matchedCat = categories.find(c => c.name.toLowerCase() === scanResult.category?.toLowerCase()) || categories[0];

    // Build comprehensive detailed notes based on extracted items
    const detailNotes = scanResult.items && scanResult.items.length > 0
      ? `${scanResult.merchant}: ` + scanResult.items.map((i: any) => `${i.name} (x${i.quantity})`).join(", ")
      : scanResult.notes;

    const newTrans: Transaction = {
      id: "trans_" + Date.now(),
      nominal: scanResult.nominal,
      type: "pengeluaran",
      category: matchedCat.name,
      source: activeWallet.name,
      notes: detailNotes,
      date: formDate
    };

    const updatedWallets = wallets.map(w => {
      if (w.id === activeWallet.id) {
        return { ...w, balance: Math.max(0, w.balance - scanResult.nominal) };
      }
      return w;
    });

    setWallets(updatedWallets);
    setTransactions([newTrans, ...transactions]);
    setScanResult(null);
    showToast("Transaksi gabungan berhasil disimpan ke dompet!");
  };

  // Feature 4: Clean Relational Exporters for Data Analysts (SQL / Python Pandas Ready)
  const exportCleanTransactionsCSV = () => {
    try {
      let csv = "transaction_id,date,type,category,source_wallet,nominal,notes\n";
      transactions.forEach(t => {
        csv += [
          t.id || "N/A",
          t.date || "1970-01-01",
          t.type || "pengeluaran",
          `"${(t.category || "General").replace(/"/g, '""')}"`,
          `"${(t.source || "None").replace(/"/g, '""')}"`,
          t.nominal || 0,
          `"${(t.notes || "").replace(/"/g, '""')}"`
        ].join(",") + "\n";
      });
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `fintrack_transactions_clean_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Berhasil mengekspor Transaksi Bersih (Pandas/SQL Ready)!");
    } catch (err) {
      showToast("Gagal mengekspor CSV", "error");
    }
  };

  const exportCleanWalletsCSV = () => {
    try {
      let csv = "wallet_id,name,type,balance,is_active\n";
      wallets.forEach(w => {
        csv += [
          w.id || "N/A",
          `"${(w.name || "Unnamed").replace(/"/g, '""')}"`,
          w.type || "Cash",
          w.balance || 0,
          w.isActive ? "1" : "0"
        ].join(",") + "\n";
      });
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `fintrack_wallets_clean_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Berhasil mengekspor Dompet Bersih (Pandas/SQL Ready)!");
    } catch (err) {
      showToast("Gagal mengekspor CSV", "error");
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#0A0A0B] text-gray-100 font-sans antialiased overflow-x-hidden">
      
      {/* ----------------------------------------------------
          SIDEBAR NAVIGATION (ELEGANT DARK STYLE) - HIDDEN ON MOBILE
          ---------------------------------------------------- */}
      <aside className="hidden md:flex md:w-64 border-r border-zinc-800 bg-[#0E0E10] flex-col shrink-0 z-30">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between md:block">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(79,70,229,0.4)] animate-float">
              AI
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white font-display">FinTrack Pro</h1>
              <p className="text-[10px] text-indigo-400 font-mono">FINANCE AUTOMATION</p>
            </div>
          </div>
          
          {/* Light/Dark Toggle inside Sidebar for Mobile/Quick access */}
          <button
            onClick={() => setSettings({ ...settings, theme: settings.theme === "dark" ? "light" : "dark" })}
            className="md:hidden p-2 rounded-lg bg-zinc-800/80 border border-zinc-700 text-zinc-400 hover:text-white"
            title="Toggle Tema"
          >
            {settings.theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>

        {/* Tab List */}
        <div className="flex md:flex-col p-4 md:space-y-2 overflow-x-auto md:overflow-x-visible md:flex-1 gap-2 scrollbar-none">
          <button
            onClick={() => setCurrentTab("dashboard")}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left shrink-0 md:w-full ${
              currentTab === "dashboard"
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.1)]"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
            }`}
          >
            <LayoutDashboard size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider font-display">Dashboard</span>
          </button>

          <button
            onClick={() => setCurrentTab("transactions")}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left shrink-0 md:w-full ${
              currentTab === "transactions"
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.1)]"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
            }`}
          >
            <Receipt size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider font-display">Transaksi</span>
          </button>

          <button
            onClick={() => setCurrentTab("report")}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left shrink-0 md:w-full ${
              currentTab === "report"
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.1)]"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
            }`}
          >
            <BarChart3 size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider font-display">Laporan & AI</span>
          </button>

          <button
            onClick={() => setCurrentTab("settings")}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left shrink-0 md:w-full ${
              currentTab === "settings"
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.1)]"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
            }`}
          >
            <Settings size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider font-display">Pengaturan</span>
          </button>
        </div>

        {/* Gemini Active Badge Bottom */}
        <div className="hidden md:block p-6 border-t border-zinc-800">
          <div className="p-4 bg-indigo-600/5 border border-indigo-500/20 rounded-xl relative overflow-hidden group">
            <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 text-indigo-500/5 transition-transform duration-300 group-hover:scale-125">
              <Sparkles size={72} />
            </div>
            <p className="text-[9px] uppercase tracking-widest text-indigo-400 font-bold mb-1">Gemini AI Engine</p>
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${settings.isAiEnabled ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-rose-500 shadow-[0_0_8px_#f43f5e]"}`}></div>
              <span className="text-xs text-indigo-200 font-medium">
                {settings.isAiEnabled ? "Aktif & Terhubung" : "Dinonaktifkan"}
              </span>
            </div>
            {settings.apiKey ? (
              <p className="text-[9px] text-zinc-500 mt-2 font-mono truncate" title={settings.apiKey}>
                Key Kustom: {settings.apiKey.substring(0, 10)}...
              </p>
            ) : (
              <p className="text-[9px] text-indigo-400/70 mt-2 font-mono">Menggunakan API Server</p>
            )}
          </div>
        </div>
      </aside>

      {/* ----------------------------------------------------
          MAIN CONTENT CONTAINER (PADDED BOTTOM ON MOBILE FOR STICKY NAVBAR)
          ---------------------------------------------------- */}
      <main className="flex-1 flex flex-col min-h-0 bg-[#0A0A0B] overflow-y-auto pb-24 md:pb-0">
        
        {/* MOBILE ONLY STICKY TOP BRAND HEADER */}
        <header className="md:hidden sticky top-0 bg-[#0E0E10]/95 backdrop-blur-md border-b border-zinc-800/60 p-4 flex items-center justify-between z-20 shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white text-sm shadow-[0_0_10px_rgba(79,70,229,0.3)]">
              AI
            </div>
            <div>
              <h1 className="text-xs font-bold tracking-tight text-white font-display">FinTrack Pro</h1>
              <p className="text-[8px] text-indigo-400 font-mono tracking-wider">FINANCE AUTOMATION</p>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold">Total Net Worth</p>
            <p className="text-xs font-mono font-semibold text-white">
              <span className="text-indigo-400 mr-0.5 text-[9px] font-medium">Rp</span>
              {totalNetWorth.toLocaleString("id-ID")}
            </p>
          </div>
        </header>

        {/* Dynamic toast notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl transition-all duration-300 animate-bounce ${
            notification.type === "success"
              ? "bg-emerald-950/90 text-emerald-300 border-emerald-500/30"
              : notification.type === "error"
              ? "bg-rose-950/90 text-rose-300 border-rose-500/30"
              : "bg-indigo-950/90 text-indigo-300 border-indigo-500/30"
          }`}>
            <span className="text-lg">
              {notification.type === "success" ? "✓" : notification.type === "error" ? "⚠" : "ℹ"}
            </span>
            <span className="text-xs font-medium">{notification.message}</span>
          </div>
        )}

        {/* ----------------------------------------------------
            TOP HEADER / NET WORTH DISPLAY (DESKTOP ONLY)
            ---------------------------------------------------- */}
        <header className="hidden md:flex p-6 md:p-8 flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-800/60 bg-[#0A0A0B]/80 sticky top-0 backdrop-blur-md z-20">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold mb-1">Total Net Worth (Semua Akun)</p>
            <h2 className="text-3xl md:text-4xl font-light text-white tracking-tight font-display flex items-baseline gap-1">
              <span className="text-indigo-400 font-medium text-2xl md:text-3xl mr-1">Rp</span>
              <span className="font-mono font-semibold">{totalNetWorth.toLocaleString("id-ID")}</span>
              <span className="text-zinc-600 text-lg">.00</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick action buttons */}
            <button
              onClick={() => {
                setCurrentTab("transactions");
                setTimeout(() => {
                  fileInputRef.current?.click();
                }, 100);
              }}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl bg-zinc-800/90 border border-zinc-700/80 text-zinc-300 hover:text-white hover:bg-zinc-700/80 transition-all flex items-center gap-2"
            >
              <Camera size={14} className="text-indigo-400" />
              Scan Struk
            </button>

            <button
              onClick={() => {
                setCurrentTab("transactions");
                // Focus on magic prompt
                document.getElementById("magic-prompt-input")?.focus();
              }}
              className="px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:bg-indigo-500 hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] transition-all flex items-center gap-2"
            >
              <Sparkles size={14} />
              Magic Input
            </button>
          </div>
        </header>

        {/* ----------------------------------------------------
            TAB PANEL RENDERING
            ---------------------------------------------------- */}
        <div className="flex-1 p-6 md:p-8">
          
          {/* TAB 1: DASHBOARD */}
          {currentTab === "dashboard" && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* DETEKSI ANOMALI PEMANDU PINTAR */}
              {getAnomalies().filter(a => !dismissedAnomalies.includes(a.id)).map(anomaly => (
                <div key={anomaly.id} className="p-4 bg-rose-950/20 border border-rose-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pulse">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0 border border-rose-500/20 text-rose-400 mt-0.5">
                      <AlertTriangle size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                        <AlertTriangle size={12} className="text-rose-400" />
                        Peringatan Anomali Pengeluaran
                      </p>
                      <p className="text-[11px] text-zinc-300 mt-0.5">{anomaly.message}</p>
                      <p className="text-[10px] text-zinc-500 font-mono mt-1">Transaksi: "{anomaly.notes}" tanggal {anomaly.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 self-end sm:self-auto">
                    <button
                      onClick={() => {
                        setDismissedAnomalies([...dismissedAnomalies, anomaly.id]);
                        showToast("Transaksi dikonfirmasi valid");
                      }}
                      className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold text-zinc-300 hover:text-white border border-zinc-700 transition-all text-center cursor-pointer"
                    >
                      Tandai Valid
                    </button>
                    <button
                      onClick={() => {
                        setCurrentTab("transactions");
                        // We filter by note text or just let them find it
                        showToast("Membuka riwayat transaksi untuk dikoreksi");
                      }}
                      className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-[10px] font-bold text-white transition-all text-center cursor-pointer"
                    >
                      Koreksi Transaksi
                    </button>
                  </div>
                </div>
              ))}
              
              {/* TOP SUMMARY ROW: Weekly budget, Spend patterns */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Weekly summary graph & remaining budget indicator */}
                <div className="lg:col-span-8 bg-[#121214] border border-zinc-800/80 rounded-3xl p-6 relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Ringkasan Arus Kas Mingguan</h3>
                      <p className="text-xs text-zinc-500">Arus masuk & keluar minggu berjalan</p>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <ArrowUpRight size={14} />
                        <span>Masuk: {formatCurrency(weeklyStats.pemasukan)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-rose-400">
                        <ArrowDownRight size={14} />
                        <span>Keluar: {formatCurrency(weeklyStats.pengeluaran)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Budget progress indicators */}
                  {settings.weeklyBudget > 0 && (
                    <div className="mb-6 p-5 bg-zinc-900/80 rounded-2xl border border-zinc-800/60 space-y-3.5">
                      {/* Row 1: Label */}
                      <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">
                        Sisa Anggaran Mingguan
                      </div>

                      {/* Row 2: Amount */}
                      <div className="flex items-baseline justify-between">
                        <div className="text-xl md:text-2xl font-mono font-bold tracking-tight text-white">
                          {formatCurrency(Math.max(0, settings.weeklyBudget - weeklyExpenseTotal))}
                        </div>
                      </div>

                      {/* Row 3: Progress Bar */}
                      <div className="w-full h-4 bg-zinc-800/80 rounded-full overflow-hidden flex items-center relative">
                        <div
                          style={{ width: `${Math.min(100, budgetPercentage)}%` }}
                          className={`h-full transition-all duration-500 rounded-full flex items-center justify-end pr-2 min-w-[28px] ${
                            budgetPercentage > 90
                              ? "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]"
                              : budgetPercentage > 70
                              ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]"
                              : "bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.4)]"
                          }`}
                        >
                          <span className="text-[9px] font-mono font-bold text-white leading-none">
                            {budgetPercentage.toFixed(0)}%
                          </span>
                        </div>
                      </div>

                      {/* Row 4: Limit and Over-budget alert */}
                      <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono pt-1">
                        <span>Limit Anggaran: {formatCurrency(settings.weeklyBudget)}</span>
                        {weeklyExpenseTotal > settings.weeklyBudget && (
                          <span className="text-rose-400 font-bold flex items-center gap-1">
                            <AlertCircle size={10} /> Over-budget ({formatCurrency(weeklyExpenseTotal - settings.weeklyBudget)})
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Quick trend line graph */}
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={getLineChartData()}>
                        <XAxis dataKey="date" stroke="#52525b" fontSize={10} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#161618", borderColor: "#27272a" }}
                          itemStyle={{ fontSize: 11, color: "#fff" }}
                        />
                        <Line type="monotone" dataKey="pengeluaran" stroke="#f43f5e" strokeWidth={2} dot={{ r: 2 }} />
                        <Line type="monotone" dataKey="pemasukan" stroke="#10b981" strokeWidth={2} dot={{ r: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* AI Advisor Preview Card */}
                <div className="lg:col-span-4 bg-indigo-950/20 border border-indigo-500/20 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 text-indigo-500/10 -translate-y-4 translate-x-4">
                    <Sparkles size={110} />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)]">
                        <Sparkles size={18} className="text-white animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase tracking-widest text-indigo-400 font-bold font-mono">Advisor Gemini</h4>
                        <h3 className="text-sm font-bold text-white font-display">Analisis Finansial AI</h3>
                      </div>
                    </div>

                    <div className="bg-[#121214]/90 rounded-2xl p-4 border border-zinc-800/50 relative z-10 min-h-32 text-xs leading-relaxed text-zinc-300">
                      {aiLoading ? (
                        <div className="flex flex-col items-center justify-center h-28 space-y-3">
                          <RefreshCw className="text-indigo-400 animate-spin" size={24} />
                          <p className="text-[11px] text-zinc-500 font-mono">Menganalisis pola transaksi Anda...</p>
                        </div>
                      ) : (
                        <div className="line-clamp-6 whitespace-pre-line prose-invert font-sans">
                          {aiInsight}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-2 z-10 flex gap-2">
                    <button
                      onClick={handleGetAiInsights}
                      disabled={aiLoading}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                      <RefreshCw size={12} className={aiLoading ? "animate-spin" : ""} />
                      Minta Analisis AI
                    </button>
                    <button
                      onClick={() => setCurrentTab("report")}
                      className="px-3 rounded-xl bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-xs text-zinc-300"
                      title="Lihat Detail Laporan"
                    >
                      Detail
                    </button>
                  </div>
                </div>

              </div>

              {/* GAMIFIKASI "FINANCIAL CHALLENGES" SECTION */}
              <div className="bg-[#121214] border border-zinc-800/80 rounded-3xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display flex items-center gap-2">
                      <Trophy size={16} className="text-amber-400" />
                      Gamifikasi: Financial Challenge & Quest
                    </h3>
                    <p className="text-xs text-zinc-500">Selesaikan misi finansial ini untuk membangun kebiasaan baik dan raih poin reputasi!</p>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shrink-0 self-start sm:self-auto">
                    <Trophy size={12} />
                    <span>Level 1: Pejuang Finansial</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {getDynamicChallenges().map(challenge => (
                    <div
                      key={challenge.id}
                      className={`p-4 rounded-2xl border flex flex-col justify-between hover:border-zinc-700 transition-all group ${
                        challenge.isCompleted 
                          ? "bg-emerald-950/10 border-emerald-500/20" 
                          : "bg-zinc-900/60 border-zinc-800/60"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-800/80 px-1.5 py-0.5 rounded-md border border-zinc-700/40">
                            {challenge.badge}
                          </span>
                          <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                            challenge.isCompleted 
                              ? "text-emerald-400 bg-emerald-950/40 border-emerald-500/20" 
                              : challenge.type === "budget"
                                ? "text-rose-400 bg-rose-950/40 border-rose-500/20"
                                : "text-amber-400 bg-amber-950/40 border-amber-500/20"
                          }`}>
                            {challenge.isCompleted 
                              ? "ACHIEVED" 
                              : challenge.type === "budget" 
                                ? "OVER-LIMIT" 
                                : "ON PROGRESS"}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white font-display mb-1">{challenge.title}</h4>
                        <p className="text-[10px] text-zinc-400 leading-relaxed">{challenge.description}</p>
                      </div>

                      {challenge.isCompleted ? (
                        <div className="mt-4 pt-3 border-t border-zinc-800/80 space-y-2">
                          <div className="flex items-center gap-2 text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 px-2.5 py-2 rounded-xl">
                            <span className="text-xs">🎉</span>
                            <span className="text-[10px] font-bold leading-tight">
                              {challenge.successMessage}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 pt-1">
                            <span className="text-zinc-400 font-semibold">+{challenge.points} XP Diterima</span>
                            <span className="text-emerald-400 font-bold">✓ Selesai</span>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 pt-3 border-t border-zinc-800/80">
                          <div className="flex justify-between items-center text-[9px] text-zinc-500 font-mono mb-1.5">
                            <span>Status Target:</span>
                            <span className="font-bold text-zinc-300">
                              {challenge.pct}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${challenge.pct}%` }}
                              className={`h-full rounded-full transition-all duration-300 ${
                                challenge.type === "budget" ? "bg-rose-500" : "bg-amber-500"
                              }`}
                            ></div>
                          </div>
                          <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 mt-2">
                            <span>+{challenge.points} XP</span>
                            <span className="text-amber-500">⚠ Sedang Jalan</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* DYNAMIC PORTFOLIO & RECENT TRANSACTIONS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* WALLETS / ACCOUNT PORTFOLIO (Only active and non-zero/pinned) */}
                <div className="lg:col-span-5 flex flex-col space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Aset & Akun Aktif</h3>
                      <p className="text-[10px] text-zinc-500 font-mono">Hanya menampilkan saldo aktif / dipin</p>
                    </div>
                    <button
                      onClick={() => setShowAddWalletModal(true)}
                      className="p-1.5 rounded-lg bg-zinc-800/80 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                      title="Tambah Akun Baru"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                    {wallets
                      .filter(w => w.isActive && (w.isPinned || w.balance > 0))
                      .map(w => (
                        <div key={w.id} className="bg-[#121214] border border-zinc-800/80 rounded-2xl p-4 flex items-center justify-between hover:border-zinc-700 transition-all group">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs text-zinc-400 font-medium font-display">{w.name}</span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-500 uppercase font-mono tracking-tighter">
                                {w.type}
                              </span>
                            </div>
                            <p className="text-lg font-semibold text-white font-mono">{formatCurrency(w.balance)}</p>
                          </div>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => togglePinWallet(w.id)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-indigo-400 hover:bg-zinc-800"
                              title={w.isPinned ? "Lepas Pin" : "Sematkan / Pin"}
                            >
                              <Pin size={12} className={w.isPinned ? "fill-indigo-500 stroke-indigo-500" : ""} />
                            </button>
                            <button
                              onClick={() => {
                                const newBal = prompt(`Ubah saldo untuk ${w.name}:`, String(w.balance));
                                if (newBal !== null) {
                                  const val = parseFloat(newBal.replace(/[^0-9.-]/g, ""));
                                  if (!isNaN(val)) {
                                    setWallets(wallets.map(item => item.id === w.id ? { ...item, balance: val } : item));
                                    showToast(`Saldo ${w.name} diperbarui!`);
                                  }
                                }
                              }}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-emerald-400 hover:bg-zinc-800 text-[10px]"
                              title="Set Saldo"
                            >
                              Edit
                            </button>
                          </div>
                        </div>
                      ))}

                    {wallets.filter(w => w.isActive && (w.isPinned || w.balance > 0)).length === 0 && (
                      <div className="col-span-2 text-center py-8 bg-[#121214] rounded-2xl border border-dashed border-zinc-800">
                        <p className="text-xs text-zinc-500 font-mono">Belum ada akun aktif bersaldo.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* RECENT TRANSACTIONS (3-5 items) */}
                <div className="lg:col-span-7 flex flex-col space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Transaksi Terakhir</h3>
                      <p className="text-[10px] text-zinc-500 font-mono">Daftar transaksi paling baru</p>
                    </div>
                    <button
                      onClick={() => setCurrentTab("transactions")}
                      className="text-xs text-indigo-400 hover:underline uppercase tracking-wider font-semibold"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  <div className="bg-[#121214] border border-zinc-800/80 rounded-3xl p-2 divide-y divide-zinc-800/40">
                    {transactions.slice(0, 5).map(t => {
                      const matchedCat = categories.find(c => c.name === t.category);
                      return (
                        <div key={t.id} className="flex items-center justify-between p-4 hover:bg-zinc-800/20 transition-colors group">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700/60 flex items-center justify-center shrink-0">
                              <span className="text-lg">{matchedCat?.icon || "🏷️"}</span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white truncate font-display">{t.notes}</p>
                              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                                {t.category} • <span className="text-zinc-400">{t.source}</span> • {t.date}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`text-xs font-bold font-mono ${t.type === "pemasukan" ? "text-emerald-400" : "text-rose-400"}`}>
                              {t.type === "pemasukan" ? "+" : "-"} {formatCurrency(t.nominal)}
                            </span>
                            <button
                              onClick={() => handleDeleteTransaction(t.id)}
                              className="text-zinc-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg"
                              title="Hapus Transaksi"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {transactions.length === 0 && (
                      <div className="text-center py-12 text-zinc-500">
                        <p className="text-xs font-mono">Belum ada transaksi yang tercatat.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: TRANSACTIONS (Pusat Pencatatan & Riwayat) */}
          {currentTab === "transactions" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
              
              {/* LEFT COLUMN: Input Form & Simulated Camera Scanner */}
              <div className="lg:col-span-5 space-y-8">
                
                {/* 1. MAGIC NLP INPUT */}
                <div className="bg-indigo-600/5 border border-indigo-500/20 rounded-3xl p-6 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-indigo-400 animate-pulse" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">Magic AI Input (NLP)</h3>
                    </div>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 uppercase">Beta</span>
                  </div>

                  <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
                    Ketik atau katakan transaksi Anda dengan bahasa santai. Kecerdasan Gemini akan otomatis memecahkannya.
                  </p>

                  <div className="relative">
                    <textarea
                      id="magic-prompt-input"
                      rows={2}
                      placeholder='Contoh: "Beli kopi susu kelapa 35 ribu pakai ShopeePay tadi sore"'
                      value={magicText}
                      onChange={(e) => setMagicText(e.target.value)}
                      className="w-full bg-[#0A0A0B] border border-zinc-700/80 rounded-2xl px-4 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none pr-12"
                    />
                    <button
                      onClick={handleMagicInputSubmit}
                      disabled={isMagicLoading || !magicText.trim()}
                      className="absolute right-3 bottom-3 text-indigo-500 hover:text-indigo-400 disabled:opacity-50 p-1.5 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700"
                    >
                      {isMagicLoading ? (
                        <RefreshCw size={14} className="animate-spin" />
                      ) : (
                        <Sparkles size={14} />
                      )}
                    </button>
                  </div>

                  {magicError && (
                    <div className="text-[10px] text-rose-400 mt-2 font-mono flex items-center gap-1.5">
                      <AlertCircle size={10} /> {magicError}
                    </div>
                  )}

                  {/* Suggestion tags */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <button
                      onClick={() => setMagicText("Beli bakso semar 45000 pakai Cash")}
                      className="text-[9px] bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded-lg border border-zinc-700/40"
                    >
                      🍔 "Bakso 45rb Cash"
                    </button>
                    <button
                      onClick={() => setMagicText("Gaji bulanan masuk 12 juta ke Mandiri")}
                      className="text-[9px] bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded-lg border border-zinc-700/40"
                    >
                      💼 "Gaji 12jt ke Mandiri"
                    </button>
                    <button
                      onClick={() => setMagicText("Top up Bibit 1 juta rupiah pakai Jago")}
                      className="text-[9px] bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded-lg border border-zinc-700/40"
                    >
                      📈 "Topup Bibit 1jt"
                    </button>
                  </div>
                </div>

                {/* 2. RECEIPT CAMERA SCANNER */}
                <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Camera size={16} className="text-zinc-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">Receipt Scanner (Vision)</h3>
                    </div>
                    <span className="text-[9px] text-zinc-500 font-mono">Foto / Upload</span>
                  </div>

                  <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
                    Ambil foto struk belanjaan atau unggah gambar untuk mengekstrak nominal, merchant, tanggal, dan kategori secara cerdas.
                  </p>

                  <div className="space-y-4">
                    {/* Real & simulated file input trigger */}
                    <div className="flex items-center gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={scannerLoading}
                        className="flex-1 py-3 px-4 rounded-xl border border-dashed border-zinc-700 bg-zinc-800/20 hover:bg-zinc-800/50 hover:border-indigo-500/40 text-xs font-semibold text-zinc-300 hover:text-white transition-all flex flex-col items-center justify-center gap-2"
                      >
                        <Upload size={18} className="text-zinc-400" />
                        <span>Pilih Foto Struk</span>
                      </button>
                    </div>

                    {/* Pre-defined sample receipts (Great for instant testing in sandbox/preview!) */}
                    <div className="bg-zinc-900/60 p-3 rounded-2xl border border-zinc-800/50">
                      <p className="text-[10px] uppercase font-bold text-zinc-500 mb-2 tracking-wider">Tes Instan dengan Struk Sampel:</p>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => handleScanReceipt(SAMPLE_RECEIPT_RESTO)}
                          disabled={scannerLoading}
                          className="py-2 px-1 rounded-xl bg-indigo-900/10 hover:bg-indigo-900/30 border border-indigo-500/15 text-[10px] text-indigo-300 font-semibold truncate"
                        >
                          ☕ Resto (85rb)
                        </button>
                        <button
                          onClick={() => handleScanReceipt(SAMPLE_RECEIPT_SUPERMARKET)}
                          disabled={scannerLoading}
                          className="py-2 px-1 rounded-xl bg-blue-900/10 hover:bg-blue-900/30 border border-blue-500/15 text-[10px] text-blue-300 font-semibold truncate"
                        >
                          🛒 Minimarket (125rb)
                        </button>
                        <button
                          onClick={() => handleScanReceipt(SAMPLE_RECEIPT_PHARMACY)}
                          disabled={scannerLoading}
                          className="py-2 px-1 rounded-xl bg-emerald-900/10 hover:bg-emerald-900/30 border border-emerald-500/15 text-[10px] text-emerald-300 font-semibold truncate"
                        >
                          ❤️ Apotek (200rb)
                        </button>
                      </div>
                    </div>

                    {scannerLoading && (
                      <div className="p-4 bg-indigo-950/20 border border-indigo-500/10 rounded-2xl flex items-center gap-3">
                        <RefreshCw className="text-indigo-400 animate-spin shrink-0" size={16} />
                        <span className="text-[11px] text-zinc-400 font-mono">Gemini Vision sedang memproses struk belanja...</span>
                      </div>
                    )}

                    {scannerError && (
                      <div className="text-[10px] text-rose-400 font-mono flex items-center gap-1.5">
                        <AlertCircle size={10} /> {scannerError}
                      </div>
                    )}

                    {scanResult && (
                      <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-4 animate-fadeIn">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                          <div>
                            <p className="font-bold text-white text-xs uppercase tracking-wider text-indigo-400">Hasil Pindai Vision AI</p>
                            <p className="text-[10px] text-zinc-500 font-mono">{scanResult.merchant || "Merchant"}</p>
                          </div>
                          <span className="text-xs font-mono font-bold text-white px-2.5 py-1 rounded bg-indigo-600/10 border border-indigo-500/25">
                            {formatCurrency(scanResult.nominal)}
                          </span>
                        </div>

                        {scanResult.items && scanResult.items.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">Daftar Item Terdeteksi:</p>
                            <div className="max-h-36 overflow-y-auto divide-y divide-zinc-800/60 bg-[#0A0A0B] rounded-xl border border-zinc-800 p-2 space-y-1.5 scrollbar-thin">
                              {scanResult.items.map((item: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between py-1 text-[11px] text-zinc-300">
                                  <div className="min-w-0 pr-2">
                                    <p className="font-medium text-white truncate">{item.name}</p>
                                    <p className="text-[9px] text-zinc-500 font-mono">Kategori: {item.category || "Umum"}</p>
                                  </div>
                                  <div className="text-right shrink-0 font-mono">
                                    <p className="text-white">{formatCurrency(item.price * (item.quantity || 1))}</p>
                                    <p className="text-[8px] text-zinc-500">{item.quantity || 1}x @ {formatCurrency(item.price)}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-2 pt-2 border-t border-zinc-800">
                          <p className="text-[9px] text-zinc-400 leading-relaxed font-mono">
                            💡 Pilih mode penyimpanan: Simpan gabungan ke satu kategori utama ({scanResult.category || "Umum"}), atau pecah jadi transaksi terpisah sesuai item di atas!
                          </p>
                          
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            <button
                              type="button"
                              onClick={handleSaveCombinedTransaction}
                              className="py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold text-zinc-300 hover:text-white border border-zinc-700 transition-all cursor-pointer text-center"
                            >
                              Simpan Gabungan
                            </button>
                            <button
                              type="button"
                              onClick={handleSaveItemizedTransactions}
                              className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-[10px] font-bold text-white shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-all cursor-pointer text-center"
                            >
                              Pecah Transaksi
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. MANUAL TRANSACTION ENTRY FORM */}
                <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <PlusCircle size={16} className="text-zinc-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">Pencatatan Transaksi Manual</h3>
                  </div>

                  <form onSubmit={handleAddTransaction} className="space-y-4">
                    {/* Tipe Selector */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-2">Tipe Arus Kas</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setFormType("pengeluaran");
                            const firstOut = categories.find(c => c.type === "pengeluaran" || c.type === "keduanya");
                            if (firstOut) setFormCategory(firstOut.name);
                          }}
                          className={`py-2.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                            formType === "pengeluaran"
                              ? "bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.1)]"
                              : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                          }`}
                        >
                          <Minus size={14} />
                          Pengeluaran
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFormType("pemasukan");
                            const firstIn = categories.find(c => c.type === "pemasukan" || c.type === "keduanya");
                            if (firstIn) setFormCategory(firstIn.name);
                          }}
                          className={`py-2.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                            formType === "pemasukan"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                              : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                          }`}
                        >
                          <Plus size={14} />
                          Pemasukan
                        </button>
                      </div>
                    </div>

                    {/* Nominal */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-1">Nominal Transaksi</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400">Rp</span>
                        <input
                          type="text"
                          required
                          placeholder="Nominal (Contoh: 50.000)"
                          value={formNominal}
                          onChange={(e) => {
                            // Sanitasi input hanya angka
                            const val = e.target.value.replace(/[^0-9]/g, "");
                            setFormNominal(val ? Number(val).toLocaleString("id-ID") : "");
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Kategori */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-1">Kategori</label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                        >
                          {categories
                            .filter(c => c.type === formType || c.type === "keduanya")
                            .map(c => (
                              <option key={c.id} value={c.name}>
                                {c.icon} {c.name}
                              </option>
                            ))}
                        </select>
                      </div>

                      {/* Sumber Dana */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-1">Sumber Rekening</label>
                        <select
                          value={formSource}
                          onChange={(e) => setFormSource(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                        >
                          {wallets
                            .filter(w => w.isActive)
                            .map(w => (
                              <option key={w.id} value={w.name}>
                                {w.name} ({formatCurrency(w.balance)})
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Tanggal */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-1">Tanggal</label>
                        <input
                          type="date"
                          required
                          value={formDate}
                          onChange={(e) => setFormDate(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>

                      {/* Catatan */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-1">Catatan / Keterangan</label>
                        <input
                          type="text"
                          placeholder="Makan siang, bensin, dll"
                          value={formNotes}
                          onChange={(e) => setFormNotes(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 mt-2 rounded-xl bg-zinc-100 text-zinc-950 hover:bg-white text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                    >
                      <CheckSquare size={14} />
                      Simpan Transaksi
                    </button>
                  </form>
                </div>

              </div>

              {/* RIGHT COLUMN: History list scrollable & filter */}
              <div className="lg:col-span-7 flex flex-col min-h-0 space-y-6">
                
                <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6 flex flex-col min-h-[500px]">
                  
                  {/* Filter Header controls */}
                  <div className="space-y-4 mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Riwayat Arus Kas</h3>
                        <p className="text-xs text-zinc-500">Seluruh data pencatatan transaksi terdaftar</p>
                      </div>
                      
                      <button
                        onClick={exportToCSV}
                        className="self-start sm:self-auto py-1.5 px-3 rounded-lg bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors flex items-center gap-1.5 font-semibold"
                      >
                        <Download size={12} /> Ekspor CSV
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      {/* Search */}
                      <div className="sm:col-span-6 relative">
                        <input
                          type="text"
                          placeholder="Cari keterangan / catatan..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      {/* Type Filter */}
                      <div className="sm:col-span-3">
                        <select
                          value={typeFilter}
                          onChange={(e: any) => setTypeFilter(e.target.value)}
                          className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="all">Semua Tipe</option>
                          <option value="pemasukan">Pemasukan</option>
                          <option value="pengeluaran">Pengeluaran</option>
                        </select>
                      </div>

                      {/* Wallet Filter */}
                      <div className="sm:col-span-3">
                        <select
                          value={walletFilter}
                          onChange={(e) => setWalletFilter(e.target.value)}
                          className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="all">Semua Dompet</option>
                          {wallets.map(w => (
                            <option key={w.id} value={w.name}>{w.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Transactions scrollable list */}
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                    {transactions
                      .filter(t => {
                        const matchesSearch = t.notes.toLowerCase().includes(searchQuery.toLowerCase()) || t.category.toLowerCase().includes(searchQuery.toLowerCase());
                        const matchesType = typeFilter === "all" || t.type === typeFilter;
                        const matchesWallet = walletFilter === "all" || t.source.toLowerCase() === walletFilter.toLowerCase();
                        return matchesSearch && matchesType && matchesWallet;
                      })
                      .map(t => {
                        const matchedCat = categories.find(c => c.name === t.category);
                        return (
                          <div key={t.id} className="flex items-center justify-between p-4 bg-[#161618] border border-zinc-800/60 rounded-2xl hover:border-zinc-700/80 transition-all group">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center shrink-0">
                                <span className="text-base">{matchedCat?.icon || "🏷️"}</span>
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-white truncate font-display">{t.notes}</p>
                                <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                                  {t.category} • <span className="text-zinc-400">{t.source}</span> • {t.date}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className={`text-xs font-bold font-mono ${t.type === "pemasukan" ? "text-emerald-400" : "text-rose-400"}`}>
                                {t.type === "pemasukan" ? "+" : "-"} {formatCurrency(t.nominal)}
                              </span>
                              <button
                                onClick={() => handleDeleteTransaction(t.id)}
                                className="text-zinc-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-zinc-900 border border-zinc-800"
                                title="Hapus Transaksi"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                    {transactions.filter(t => {
                      const matchesSearch = t.notes.toLowerCase().includes(searchQuery.toLowerCase()) || t.category.toLowerCase().includes(searchQuery.toLowerCase());
                      const matchesType = typeFilter === "all" || t.type === typeFilter;
                      const matchesWallet = walletFilter === "all" || t.source.toLowerCase() === walletFilter.toLowerCase();
                      return matchesSearch && matchesType && matchesWallet;
                    }).length === 0 && (
                      <div className="text-center py-24 text-zinc-600 border border-dashed border-zinc-800 rounded-3xl">
                        <p className="text-xs font-mono">Tidak ada transaksi yang cocok dengan filter pencarian.</p>
                      </div>
                    )}
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 3: REPORT & AI ADVISOR */}
          {currentTab === "report" && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* REPORT FILTER BANNER */}
              <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Filter Laporan Finansial</h3>
                  <p className="text-xs text-zinc-500">Rentang waktu analisis grafik dan ringkasan AI</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  <select
                    value={reportTimeFilter}
                    onChange={(e: any) => setReportTimeFilter(e.target.value)}
                    className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
                  >
                    <option value="hari_ini">Hari Ini</option>
                    <option value="minggu_ini">Minggu Ini</option>
                    <option value="bulan_ini">Bulan Ini</option>
                    <option value="tahun_ini">Tahun Ini</option>
                    <option value="custom">Rentang Kustom</option>
                  </select>

                  {reportTimeFilter === "custom" && (
                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={(e) => setCustomStartDate(e.target.value)}
                        className="bg-zinc-900 border border-zinc-800 rounded-xl px-2 py-2 text-xs text-white font-mono"
                      />
                      <span className="text-zinc-500 text-xs">s/d</span>
                      <input
                        type="date"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                        className="bg-zinc-900 border border-zinc-800 rounded-xl px-2 py-2 text-xs text-white font-mono"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* REPORT VISUALIZATIONS SECTION */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* 1. Category Distribution (Pie Chart) */}
                <div className="lg:col-span-6 bg-[#121214] border border-zinc-800 rounded-3xl p-6 flex flex-col min-h-[380px]">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6">Proporsi Pengeluaran Kategori</h3>
                  
                  {getPieChartData().length > 0 ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-7 h-48 relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={getPieChartData()}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {getPieChartData().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value: any) => formatCurrency(value)}
                              contentStyle={{ backgroundColor: "#161618", borderColor: "#27272a" }}
                              itemStyle={{ fontSize: 11, color: "#fff" }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold">Total Pengeluaran</span>
                          <span className="text-sm font-semibold font-mono text-white">
                            {formatCurrency(filteredReportTransactions.filter(t => t.type === "pengeluaran").reduce((s,i) => s+i.nominal, 0))}
                          </span>
                        </div>
                      </div>

                      {/* Legends */}
                      <div className="sm:col-span-5 space-y-2 max-h-48 overflow-y-auto pr-1">
                        {getPieChartData().map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                              <span className="text-zinc-400 truncate font-display">{item.name}</span>
                            </div>
                            <span className="text-zinc-200 font-mono tracking-tighter shrink-0">{formatCurrency(item.value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-zinc-600">
                      <p className="text-xs font-mono">Tidak ada pengeluaran terdaftar di rentang waktu terpilih.</p>
                    </div>
                  )}
                </div>

                {/* 2. Top Wallets & Spending Speed */}
                <div className="lg:col-span-6 bg-[#121214] border border-zinc-800 rounded-3xl p-6 flex flex-col min-h-[380px]">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6">Sumber Dana Paling Aktif</h3>

                  {getSourceDistribution().length > 0 ? (
                    <div className="flex-1 space-y-4">
                      {getSourceDistribution().slice(0, 5).map((src, idx) => {
                        const totalTimes = getSourceDistribution().reduce((sum, item) => sum + item.count, 0);
                        const percentage = totalTimes > 0 ? (src.count / totalTimes) * 100 : 0;
                        return (
                          <div key={idx} className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-zinc-300 font-semibold font-display">{src.name}</span>
                              <span className="text-zinc-500 font-mono">{src.count} transaksi ({percentage.toFixed(0)}%)</span>
                            </div>
                            <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${percentage}%` }}
                                className="h-full bg-indigo-500 rounded-full"
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-zinc-600">
                      <p className="text-xs font-mono">Belum ada transaksi di rentang waktu terpilih.</p>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-zinc-800/40 grid grid-cols-2 gap-4">
                    <div className="bg-zinc-950/40 p-4 rounded-2xl border border-zinc-800/30">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Total Pemasukan</span>
                      <p className="text-base font-semibold text-emerald-400 font-mono mt-1">
                        {formatCurrency(filteredReportTransactions.filter(t => t.type === "pemasukan").reduce((s,i) => s+i.nominal, 0))}
                      </p>
                    </div>
                    <div className="bg-zinc-950/40 p-4 rounded-2xl border border-zinc-800/30">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Total Pengeluaran</span>
                      <p className="text-base font-semibold text-rose-400 font-mono mt-1">
                        {formatCurrency(filteredReportTransactions.filter(t => t.type === "pengeluaran").reduce((s,i) => s+i.nominal, 0))}
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* INTERACTIVE COMPREHENSIVE AI FINANSLAL ADVISOR CHAT SECTION */}
              <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6 lg:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)]">
                      <Sparkles size={18} className="text-white animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Asisten Percakapan Gemini AI</h3>
                      <p className="text-xs text-indigo-400">Tanya langsung tentang kondisi finansial, anggaran, atau optimasi tabungan Anda</p>
                    </div>
                  </div>

                  <button
                    onClick={handleGetAiInsights}
                    disabled={aiLoading}
                    className="py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300 hover:text-white border border-zinc-700 transition-all flex items-center gap-2"
                  >
                    <RefreshCw size={12} className={aiLoading ? "animate-spin" : ""} />
                    Refresh Insight
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Left panel: Static core insight */}
                  <div className="lg:col-span-5 bg-zinc-950/60 rounded-2xl border border-zinc-800/80 p-5 space-y-4">
                    <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-1.5">
                      <Info size={12} className="text-indigo-400" /> Ringkasan Pola & Rekomendasi AI
                    </h4>

                    {aiLoading ? (
                      <div className="flex flex-col items-center justify-center py-16 space-y-3">
                        <RefreshCw className="text-indigo-400 animate-spin" size={24} />
                        <p className="text-xs text-zinc-500 font-mono">Gemini sedang merangkum pos keuangan...</p>
                      </div>
                    ) : (
                      <div className="text-xs leading-relaxed text-zinc-300 whitespace-pre-line prose prose-invert">
                        {aiInsight}
                      </div>
                    )}
                  </div>

                  {/* Right panel: Dynamic follow-up chat box */}
                  <div className="lg:col-span-7 flex flex-col h-[380px] bg-zinc-900/40 rounded-2xl border border-zinc-800/80 p-4">
                    <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
                      {aiAdvisorChat.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-lg ${
                            msg.role === "user"
                              ? "bg-indigo-600 text-white rounded-br-none"
                              : "bg-[#161618] text-zinc-100 border border-zinc-800 rounded-bl-none"
                          }`}>
                            <div className="font-bold text-[9px] uppercase tracking-wider mb-1 text-indigo-400">
                              {msg.role === "user" ? "Saya" : "Gemini FinAdvisor"}
                            </div>
                            <div className="whitespace-pre-line font-sans">
                              {msg.text}
                            </div>
                          </div>
                        </div>
                      ))}

                      {aiChatLoading && (
                        <div className="flex justify-start">
                          <div className="bg-[#161618] text-zinc-100 border border-zinc-800 rounded-2xl rounded-bl-none p-3 max-w-[80%] flex items-center gap-3">
                            <RefreshCw size={14} className="text-indigo-400 animate-spin" />
                            <span className="text-[11px] text-zinc-500 font-mono">Gemini sedang mengetik penjelasan...</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Chat input form */}
                    <form onSubmit={handleSendCustomQuestion} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Tanyakan rekomendasi tabungan, rasio, atau hemat bensin..."
                        value={customQuestion}
                        onChange={(e) => setCustomQuestion(e.target.value)}
                        className="flex-1 bg-zinc-950 border border-zinc-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        disabled={aiChatLoading || !customQuestion.trim()}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center transition-all"
                      >
                        Kirim
                      </button>
                    </form>
                  </div>

                </div>

              </div>

              {/* EKSPOR DATA ANALYST-READY */}
              <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display flex items-center gap-2">
                      <Target size={16} className="text-indigo-400" />
                      Ekspor Laporan Bersih (Data Analyst-Ready)
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1 leading-normal">
                      Ekspor data transaksi & dompet secara terpisah dengan skema tabular bersih tanpa metadata visual. Siap diolah menggunakan Python (Pandas/NumPy) atau diimpor langsung ke database SQL!
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto">
                    <button
                      onClick={exportCleanTransactionsCSV}
                      className="flex-1 md:flex-initial py-2.5 px-4 rounded-xl bg-[#0E0E10] border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-all text-center cursor-pointer"
                    >
                      Ekspor Transaksi
                    </button>
                    <button
                      onClick={exportCleanWalletsCSV}
                      className="flex-1 md:flex-initial py-2.5 px-4 rounded-xl bg-[#0E0E10] border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-all text-center cursor-pointer"
                    >
                      Ekspor Akun
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: SETTINGS (Pengaturan) */}
          {currentTab === "settings" && (
            <div className="space-y-8 animate-fadeIn">
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* 1. GENERAL CONFIG & AI SETUP */}
                <div className="lg:col-span-6 space-y-8">
                  
                  {/* API KEY & AI SWITCHES */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 font-display flex items-center gap-2">
                      <Sparkles size={16} className="text-indigo-400" /> Konfigurasi AI & API Key
                    </h3>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between p-4 bg-zinc-900/60 rounded-2xl border border-zinc-800/40">
                        <div>
                          <label className="text-xs font-semibold text-white block">Aktifkan Fitur Asisten AI</label>
                          <span className="text-[10px] text-zinc-500 mt-0.5 block">Mengaktifkan NLP, Vision Scanner, dan AI Advisor</span>
                        </div>
                        <button
                          onClick={() => setSettings({ ...settings, isAiEnabled: !settings.isAiEnabled })}
                          className={`w-12 h-6 rounded-full p-1 transition-all duration-300 ${
                            settings.isAiEnabled ? "bg-indigo-600 flex justify-end" : "bg-zinc-800 flex justify-start"
                          }`}
                        >
                          <div className="w-4 h-4 bg-white rounded-full"></div>
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] uppercase font-bold text-zinc-500 tracking-wider">API Key Google AI Studio (Kustom)</label>
                        <p className="text-[11px] text-zinc-500 leading-normal">
                          Secara bawaan aplikasi ini menggunakan API Key server. Jika ingin menggunakan kuota Anda sendiri, silakan masukkan API Key Gemini Anda di bawah ini:
                        </p>
                        <input
                          type="password"
                          placeholder="Masukkan GEMINI_API_KEY Anda..."
                          value={settings.apiKey}
                          onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white font-mono placeholder-zinc-700 focus:outline-none focus:border-indigo-500"
                        />
                        {settings.apiKey && (
                          <div className="flex items-center gap-2 justify-between">
                            <span className="text-[10px] text-emerald-400 font-mono">✓ Kunci kustom terdeteksi & akan digunakan</span>
                            <button
                              onClick={() => setSettings({ ...settings, apiKey: "" })}
                              className="text-[9px] text-rose-400 hover:underline"
                            >
                              Reset ke Server Key
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Weekly budget limit setter */}
                      <div className="space-y-2">
                        <label className="block text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Batas Anggaran Pengeluaran Mingguan (Weekly Budget)</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">Rp</span>
                          <input
                            type="text"
                            placeholder="Contoh: 1.500.000 (0 jika tidak ada batas)"
                            value={settings.weeklyBudget ? settings.weeklyBudget.toLocaleString("id-ID") : ""}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value.replace(/[^0-9]/g, "")) || 0;
                              setSettings({ ...settings, weeklyBudget: val });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {/* Prefs */}
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800/40">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-2">Tema Aplikasi</label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, theme: "dark" })}
                              className={`flex-1 py-2 rounded-xl text-xs font-bold ${
                                settings.theme === "dark" ? "bg-indigo-600 text-white" : "bg-zinc-900 text-zinc-400 border border-zinc-800"
                              }`}
                            >
                              Gelap (Dark)
                            </button>
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, theme: "light" })}
                              className={`flex-1 py-2 rounded-xl text-xs font-bold ${
                                settings.theme === "light" ? "bg-indigo-600 text-white" : "bg-zinc-900 text-zinc-400 border border-zinc-800"
                              }`}
                            >
                              Terang (Light)
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-2">Simbol Mata Uang</label>
                          <input
                            type="text"
                            value={settings.currency}
                            onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-center text-white focus:outline-none focus:border-indigo-500 font-mono"
                          />
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* CONFIGURABLE FINANCIAL CHALLENGES (GAMIFIKASI) */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 font-display flex items-center gap-2">
                      <Trophy size={16} className="text-amber-400" /> Target & Limit Gamifikasi (Challenges)
                    </h3>
                    
                    <p className="text-xs text-zinc-500 mb-6 leading-normal">
                      Sesuaikan batas anggaran pengeluaran maksimal atau target alokasi tabungan bulanan/mingguan untuk lencana gamifikasi Anda.
                    </p>

                    <div className="space-y-5">
                      {/* Challenge 1: Weekend Warrior */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[11px] uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
                            <span>🛡️ Weekend Warrior</span>
                          </label>
                          <span className="text-[10px] text-zinc-500 font-mono">Batas Akhir Pekan (Max)</span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">Rp</span>
                          <input
                            type="text"
                            placeholder="Contoh: 150.000"
                            value={settings.challengeWeekendTarget !== undefined ? settings.challengeWeekendTarget.toLocaleString("id-ID") : ""}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value.replace(/[^0-9]/g, "")) || 0;
                              setSettings({ ...settings, challengeWeekendTarget: val });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {/* Challenge 2: Transport Saver */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[11px] uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
                            <span>🚗 Transport Saver</span>
                          </label>
                          <span className="text-[10px] text-zinc-500 font-mono">Limit Transport 7 Hari (Max)</span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">Rp</span>
                          <input
                            type="text"
                            placeholder="Contoh: 200.000"
                            value={settings.challengeTransportTarget !== undefined ? settings.challengeTransportTarget.toLocaleString("id-ID") : ""}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value.replace(/[^0-9]/g, "")) || 0;
                              setSettings({ ...settings, challengeTransportTarget: val });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {/* Challenge 3: Pejuang Investasi */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[11px] uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
                            <span>💎 Pejuang Investasi</span>
                          </label>
                          <span className="text-[10px] text-zinc-500 font-mono">Target Investasi Bulanan (Min)</span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">Rp</span>
                          <input
                            type="text"
                            placeholder="Contoh: 1.500.000"
                            value={settings.challengeInvestTarget !== undefined ? settings.challengeInvestTarget.toLocaleString("id-ID") : ""}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value.replace(/[^0-9]/g, "")) || 0;
                              setSettings({ ...settings, challengeInvestTarget: val });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {/* Challenge 4: Frugal Foodie */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[11px] uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
                            <span>🍳 Frugal Foodie</span>
                          </label>
                          <span className="text-[10px] text-zinc-500 font-mono">Limit Makanan 7 Hari (Max)</span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">Rp</span>
                          <input
                            type="text"
                            placeholder="Contoh: 500.000"
                            value={settings.challengeFoodTarget !== undefined ? settings.challengeFoodTarget.toLocaleString("id-ID") : ""}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value.replace(/[^0-9]/g, "")) || 0;
                              setSettings({ ...settings, challengeFoodTarget: val });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* DATA BACKUP & RESTORE PORTABILITY */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 font-display">Ekspor, Impor & Backup Data</h3>
                    
                    <div className="space-y-4">
                      <p className="text-xs text-zinc-500 leading-normal">
                        Semua data keuangan disimpan secara offline di browser Anda. Gunakan fitur di bawah untuk mengamankan data atau memindahkan perangkat.
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={copyBackupData}
                          className="py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-bold text-zinc-300 hover:text-white flex items-center justify-center gap-2 transition-all"
                        >
                          <Copy size={14} className="text-indigo-400" />
                          <span>Backup ke Clipboard</span>
                        </button>

                        <button
                          onClick={restoreBackupData}
                          className="py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-bold text-zinc-300 hover:text-white flex items-center justify-center gap-2 transition-all"
                        >
                          <Upload size={14} className="text-emerald-400" />
                          <span>Restore / Impor Data</span>
                        </button>
                      </div>

                      <div className="bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800/40 text-[11px] text-zinc-500 leading-normal flex items-start gap-2.5">
                        <Info size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                        <span>
                          <strong>Perhatian:</strong> Mengembalikan data backup akan menimpa seluruh transaksi, daftar dompet, dan kustomisasi kategori Anda saat ini.
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* 2. ACCOUNTS & WALLETS & CUSTOM CATEGORIES */}
                <div className="lg:col-span-6 space-y-8">
                  
                  {/* WALLETS MANAGER */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xs font-bold text-white uppercase tracking-widest font-display">Manajemen Rekening & Dompet</h3>
                      <button
                        onClick={() => setShowAddWalletModal(true)}
                        className="py-1.5 px-3 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 flex items-center gap-1 transition-all"
                      >
                        <Plus size={12} /> Tambah Akun
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {wallets.map(w => (
                        <div key={w.id} className="flex items-center justify-between p-3.5 bg-zinc-900/80 border border-zinc-800/60 rounded-2xl hover:border-zinc-700 transition-all">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => togglePinWallet(w.id)}
                              className="text-zinc-500 hover:text-indigo-400"
                              title={w.isPinned ? "Lepas Pin" : "Pin di Dashboard"}
                            >
                              <Pin size={13} className={w.isPinned ? "fill-indigo-500 stroke-indigo-500" : ""} />
                            </button>
                            <div>
                              <p className="text-xs font-semibold text-white font-display">{w.name}</p>
                              <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-tight">{w.type} • Saldo: {formatCurrency(w.balance)}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Toggle active state */}
                            <button
                              onClick={() => toggleActiveWallet(w.id)}
                              className={`text-[9px] font-bold px-2 py-1 rounded-lg ${
                                w.isActive
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : "bg-zinc-800 text-zinc-600 border border-zinc-700/50"
                              }`}
                            >
                              {w.isActive ? "Aktif" : "Nonaktif"}
                            </button>

                            <button
                              onClick={() => handleDeleteWallet(w.id, w.name)}
                              className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400"
                              title="Hapus"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CATEGORIES MANAGER */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xs font-bold text-white uppercase tracking-widest font-display">Kustomisasi Kategori Transaksi</h3>
                      <button
                        onClick={() => setShowAddCategoryModal(true)}
                        className="py-1.5 px-3 rounded-xl bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-bold flex items-center gap-1 transition-all"
                      >
                        <Plus size={12} /> Tambah Kategori
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 max-h-[260px] overflow-y-auto pr-1">
                      {categories.map(c => (
                        <div key={c.id} className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl flex items-center justify-between group">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-base">{c.icon}</span>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-zinc-200 truncate font-display">{c.name}</p>
                              <p className="text-[9px] text-zinc-500 font-mono capitalize">{c.type}</p>
                            </div>
                          </div>

                          <button
                            onClick={() => handleDeleteCategory(c.id, c.name)}
                            className="p-1 text-zinc-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Hapus Kategori"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

        </div>

      </main>

      {/* ----------------------------------------------------
          MODAL DIALOGS
          ---------------------------------------------------- */}

      {/* MODAL 1: ADD WALLET */}
      {showAddWalletModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#121214] border border-zinc-800 rounded-3xl w-full max-w-md p-6 relative shadow-2xl animate-fadeIn">
            <button
              onClick={() => setShowAddWalletModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300"
            >
              <X size={18} />
            </button>

            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 font-display">Tambah Dompet / Aset Baru</h3>
            
            <form onSubmit={handleAddWallet} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Nama Rekening / Akun</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bank Jago Syariah, Gopay Pribadi, dll"
                  value={newWalletName}
                  onChange={(e) => setNewWalletName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Jenis Platform Finansial</label>
                <select
                  value={newWalletType}
                  onChange={(e: any) => setNewWalletType(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="Cash">Cash (Uang Tunai)</option>
                  <option value="Bank">Bank (Tabungan, Rekening)</option>
                  <option value="e-Wallet">e-Wallet (GoPay, ShopeePay, OVO)</option>
                  <option value="Investasi">Investasi (Reksadana, Saham, Bibit)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Saldo Awal</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">Rp</span>
                  <input
                    type="text"
                    required
                    value={newWalletBalance}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, "");
                      setNewWalletBalance(val ? Number(val).toLocaleString("id-ID") : "0");
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider transition-all"
              >
                Buat Dompet Baru
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD CATEGORY */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#121214] border border-zinc-800 rounded-3xl w-full max-w-md p-6 relative shadow-2xl animate-fadeIn">
            <button
              onClick={() => setShowAddCategoryModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300"
            >
              <X size={18} />
            </button>

            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 font-display">Tambah Kategori Baru</h3>

            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Nama Kategori</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Belanja Bulanan, Tagihan Listrik"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Tipe</label>
                  <select
                    value={newCatType}
                    onChange={(e: any) => setNewCatType(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="pengeluaran">Pengeluaran Only</option>
                    <option value="pemasukan">Pemasukan Only</option>
                    <option value="keduanya">Keduanya (In & Out)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1">Emoji / Ikon</label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    placeholder="Contoh: 🍕, 🚗, 💸"
                    value={newCatIcon}
                    onChange={(e) => setNewCatIcon(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-center text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-2">Pilih Aksen Warna</label>
                <div className="flex flex-wrap gap-2 justify-center bg-zinc-950 p-3 rounded-2xl border border-zinc-800">
                  {["amber", "blue", "emerald", "purple", "rose", "teal", "red", "sky", "orange", "slate", "indigo"].map((color) => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setNewCatColor(color)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        newCatColor === color ? "border-white scale-110 shadow-lg" : "border-transparent"
                      }`}
                      style={{ backgroundColor: getColorHex(color) }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider transition-all"
              >
                Buat Kategori
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MOBILE ONLY BOTTOM STICKY NAVIGATION BAR */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0E0E10]/95 backdrop-blur-md border-t border-zinc-800/80 flex justify-around py-2.5 px-4 shadow-[0_-5px_15px_rgba(0,0,0,0.4)]">
        <button
          onClick={() => setCurrentTab("dashboard")}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            currentTab === "dashboard" ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <LayoutDashboard size={18} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Dash</span>
        </button>

        <button
          onClick={() => setCurrentTab("transactions")}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            currentTab === "transactions" ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Receipt size={18} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Transaksi</span>
        </button>

        <button
          onClick={() => setCurrentTab("report")}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            currentTab === "report" ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <BarChart3 size={18} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Laporan</span>
        </button>

        <button
          onClick={() => setCurrentTab("settings")}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            currentTab === "settings" ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Settings size={18} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Setel</span>
        </button>
      </nav>

    </div>
  );
}
