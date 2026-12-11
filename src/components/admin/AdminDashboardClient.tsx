"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Cake,
  ShoppingBag,
  Images,
  Star,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  MessageCircle,
  Upload,
  Check,
  X,
  ExternalLink,
  Loader2,
  Mail,
} from "lucide-react";
import type {
  Category,
  GalleryItem,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  Review,
  SiteSettingsMap,
} from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { formatINR, slugify } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface ContactInquiry {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  is_resolved: boolean;
  created_at: string;
}

interface AdminDashboardClientProps {
  adminEmail: string;
  initialCategories: Category[];
  initialProducts: Product[];
  initialOrders: Order[];
  initialGallery: GalleryItem[];
  initialReviews: Review[];
  initialInquiries: ContactInquiry[];
  initialSettings: SiteSettingsMap;
}

type AdminTab =
  | "overview"
  | "orders"
  | "products"
  | "gallery"
  | "reviews"
  | "inquiries"
  | "settings";

const ORDER_STATUSES: OrderStatus[] = [
  "Pending Confirmation",
  "Confirmed",
  "Preparing",
  "Ready",
  "Out for Delivery",
  "Completed",
  "Cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  "Unpaid",
  "Payment Pending",
  "Paid",
  "Refunded",
];

const GALLERY_CATEGORIES = [
  "Birthday Cakes",
  "Custom Cakes",
  "Cupcakes",
  "Brownies",
  "Desserts",
  "Cake Decoration Videos",
];

export function AdminDashboardClient({
  adminEmail,
  initialCategories,
  initialProducts,
  initialOrders,
  initialGallery,
  initialReviews,
  initialInquiries,
  initialSettings,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(initialInquiries);
  const [settings, setSettings] = useState<SiteSettingsMap>(initialSettings);

  // Order detail modal state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderNotes, setOrderNotes] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodSlug, setProdSlug] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodCatId, setProdCatId] = useState("");
  const [prodPrice, setProdPrice] = useState("500");
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [prodSizes, setProdSizes] = useState<
    Array<{ label: string; price_delta: number }>
  >([{ label: "0.5 kg", price_delta: 0 }]);
  const [prodFlavours, setProdFlavours] = useState<
    Array<{ name: string; price_delta: number }>
  >([{ name: "Classic Vanilla", price_delta: 0 }]);
  const [allowEggless, setAllowEggless] = useState(true);
  const [egglessDelta, setEgglessDelta] = useState("50");
  const [allowMessage, setAllowMessage] = useState(true);
  const [prodAvailable, setProdAvailable] = useState(true);
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodActive, setProdActive] = useState(true);
  const [prodSortOrder, setProdSortOrder] = useState("1");
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploading, setUploading] = useState(false);

  // New Category
  const [newCategoryName, setNewCategoryName] = useState("");

  // Gallery Upload Form
  const [galCaption, setGalCaption] = useState("");
  const [galCategory, setGalCategory] = useState(GALLERY_CATEGORIES[0]);
  const [galMediaType, setGalMediaType] = useState<"image" | "video">("image");
  const [galSortOrder, setGalSortOrder] = useState("1");
  const [galUrl, setGalUrl] = useState("");
  const [editingGalId, setEditingGalId] = useState<string | null>(null);
  const [editGalCaption, setEditGalCaption] = useState("");
  const [editGalCategory, setEditGalCategory] = useState(GALLERY_CATEGORIES[0]);
  const [editGalSortOrder, setEditGalSortOrder] = useState("1");

  // Settings saving
  const [savingSettings, setSavingSettings] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.assign("/admin");
  };

  const uploadFile = async (file: File, bucket: string): Promise<string> => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", bucket);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      return data.url as string;
    } finally {
      setUploading(false);
    }
  };

  // ============================================================================
  // METRICS & CHARTS
  // ============================================================================
  const metrics = useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.is_active && p.is_available).length;
    const soldOutProducts = products.filter((p) => !p.is_available).length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(
      (o) => o.order_status === "Pending Confirmation"
    ).length;
    const confirmedOrders = orders.filter(
      (o) => o.order_status === "Confirmed"
    ).length;
    const completedOrders = orders.filter(
      (o) => o.order_status === "Completed"
    ).length;
    const totalRevenue = orders
      .filter((o) => o.order_status !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    // Weekly Orders (last 7 days)
    const weeklyData: Array<{ label: string; count: number; revenue: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      const dayLabel = d.toLocaleDateString("en-IN", { weekday: "short" });
      const dayOrders = orders.filter((o) => o.created_at.startsWith(key));
      weeklyData.push({
        label: dayLabel,
        count: dayOrders.length,
        revenue: dayOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
      });
    }

    // Monthly Orders (last 6 months)
    const monthlyData: Array<{ label: string; count: number; revenue: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-IN", { month: "short" });
      const mOrders = orders.filter((o) => o.created_at.startsWith(ym));
      monthlyData.push({
        label,
        count: mOrders.length,
        revenue: mOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
      });
    }

    // Popular Products
    const popMap = new Map<string, number>();
    for (const o of orders) {
      if (o.order_status === "Cancelled") continue;
      for (const item of o.order_items || []) {
        popMap.set(
          item.product_name,
          (popMap.get(item.product_name) || 0) + item.quantity
        );
      }
    }
    const popularProducts = Array.from(popMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      totalProducts,
      activeProducts,
      soldOutProducts,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      completedOrders,
      totalRevenue,
      weeklyData,
      monthlyData,
      popularProducts,
    };
  }, [products, orders]);

  // ============================================================================
  // ORDER HANDLERS
  // ============================================================================
  const updateOrder = async (
    orderId: string,
    payload: {
      order_status?: OrderStatus;
      payment_status?: PaymentStatus;
      internal_notes?: string;
    }
  ) => {
    setSavingOrder(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(data.order);
      }
      showToast("Order updated!");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not update order",
        "error"
      );
    } finally {
      setSavingOrder(false);
    }
  };

  // ============================================================================
  // PRODUCT HANDLERS
  // ============================================================================
  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdName("");
    setProdSlug("");
    setProdDesc("");
    setProdCatId(categories[0]?.id || "");
    setProdPrice("650");
    setProdImages([]);
    setProdSizes([
      { label: "0.5 kg", price_delta: 0 },
      { label: "1 kg", price_delta: 550 },
    ]);
    setProdFlavours([{ name: "Classic Vanilla", price_delta: 0 }]);
    setAllowEggless(true);
    setEgglessDelta("50");
    setAllowMessage(true);
    setProdAvailable(true);
    setProdFeatured(false);
    setProdActive(true);
    setProdSortOrder("1");
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdSlug(p.slug);
    setProdDesc(p.description);
    setProdCatId(p.category_id || "");
    setProdPrice(String(p.base_price));
    setProdImages(p.images || []);
    setProdSizes(p.sizes?.length ? p.sizes : [{ label: "Standard", price_delta: 0 }]);
    setProdFlavours(
      p.flavours?.length ? p.flavours : [{ name: "Classic", price_delta: 0 }]
    );
    setAllowEggless(p.customization_options?.allow_eggless ?? true);
    setEgglessDelta(String(p.customization_options?.eggless_price_delta ?? 50));
    setAllowMessage(p.customization_options?.allow_custom_message ?? true);
    setProdAvailable(p.is_available);
    setProdFeatured(p.is_featured);
    setProdActive(p.is_active);
    setProdSortOrder(String(p.sort_order ?? 1));
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        ...(editingProduct ? { id: editingProduct.id } : {}),
        name: prodName.trim(),
        slug: prodSlug.trim() || slugify(prodName),
        description: prodDesc.trim(),
        category_id: prodCatId || null,
        base_price: Number(prodPrice || 0),
        images: prodImages,
        sizes: prodSizes.filter((s) => s.label.trim()),
        flavours: prodFlavours.filter((f) => f.name.trim()),
        customization_options: {
          allow_eggless: allowEggless,
          eggless_price_delta: Number(egglessDelta || 0),
          allow_custom_message: allowMessage,
          max_message_length: 60,
        },
        is_available: prodAvailable,
        is_featured: prodFeatured,
        is_active: prodActive,
        sort_order: Number(prodSortOrder || 0),
      };

      const res = await fetch("/api/admin/products", {
        method: editingProduct ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product");

      if (editingProduct) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? data.product : p))
        );
        showToast("Product updated!");
      } else {
        setProducts((prev) => [data.product, ...prev]);
        showToast("Product created!");
      }
      setProductModalOpen(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save product",
        "error"
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Permanently delete this product and its uploaded images?"))
      return;
    const res = await fetch(`/api/admin/products?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product deleted.");
    } else {
      showToast("Could not delete product.", "error");
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName.trim() }),
    });
    const data = await res.json();
    if (res.ok) {
      setCategories((prev) => [...prev, data.category]);
      setNewCategoryName("");
      showToast("Category added!");
    } else {
      showToast(data.error || "Could not add category", "error");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast("Category deleted.");
    }
  };

  // ============================================================================
  // GALLERY HANDLERS
  // ============================================================================
  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galUrl.trim()) {
      showToast("Please upload or paste a media URL first.", "error");
      return;
    }
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image_url: galUrl.trim(),
        media_type: galMediaType,
        caption: galCaption.trim(),
        category: galCategory,
        sort_order: Number(galSortOrder || 0),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setGallery((prev) => [data.item, ...prev]);
      setGalUrl("");
      setGalCaption("");
      setGalSortOrder("1");
      showToast("Added to gallery!");
    } else {
      showToast(data.error || "Failed to add gallery item", "error");
    }
  };

  const handleUpdateGalleryItem = async (id: string) => {
    const res = await fetch("/api/admin/gallery", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        caption: editGalCaption.trim(),
        category: editGalCategory,
        sort_order: Number(editGalSortOrder || 0),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setGallery((prev) => prev.map((g) => (g.id === id ? data.item : g)));
      setEditingGalId(null);
      showToast("Gallery item updated!");
    } else {
      showToast(data.error || "Could not update gallery item", "error");
    }
  };

  const handleDeleteGallery = async (id: string) => {
    const res = await fetch(`/api/admin/gallery?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setGallery((prev) => prev.filter((g) => g.id !== id));
      showToast("Gallery item removed.");
    }
  };

  // ============================================================================
  // REVIEW HANDLERS
  // ============================================================================
  const handleReviewApproval = async (id: string, is_approved: boolean) => {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_approved }),
    });
    const data = await res.json();
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r.id === id ? data.review : r)));
      showToast(is_approved ? "Review approved!" : "Review hidden.");
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      showToast("Review deleted.");
    }
  };

  // ============================================================================
  // INQUIRY HANDLERS
  // ============================================================================
  const handleToggleInquiry = async (id: string, is_resolved: boolean) => {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_resolved }),
    });
    const data = await res.json();
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === id ? data.inquiry : inq))
      );
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    const res = await fetch(`/api/admin/inquiries?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
    }
  };

  // ============================================================================
  // SETTINGS HANDLER
  // ============================================================================
  const saveSettingSection = async <K extends keyof SiteSettingsMap>(
    key: K,
    value: SiteSettingsMap[K]
  ) => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setting_key: key, setting_value: value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save settings");
      showToast(`Saved ${key} settings!`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save settings",
        "error"
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> =
    [
      {
        id: "overview",
        label: "Overview",
        icon: <LayoutDashboard className="w-4 h-4" />,
      },
      {
        id: "orders",
        label: `Orders (${orders.length})`,
        icon: <ShoppingBag className="w-4 h-4" />,
      },
      {
        id: "products",
        label: `Products (${products.length})`,
        icon: <Cake className="w-4 h-4" />,
      },
      {
        id: "gallery",
        label: "Gallery",
        icon: <Images className="w-4 h-4" />,
      },
      {
        id: "reviews",
        label: "Reviews",
        icon: <Star className="w-4 h-4" />,
      },
      {
        id: "inquiries",
        label: `Inquiries (${inquiries.length})`,
        icon: <Mail className="w-4 h-4" />,
      },
      {
        id: "settings",
        label: "Site Content",
        icon: <Settings className="w-4 h-4" />,
      },
    ];

  return (
    <div className="min-h-screen bg-[#FFF7EB] text-[#5C352A] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#F7C8D8] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#D9A08C]">
            <Image
              src="/images/logo.png"
              alt="Logo"
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>
          <div>
            <h1 className="font-serif font-bold text-lg text-[#5C352A] leading-tight">
              The Cakeist Hestia — Owner Admin
            </h1>
            <p className="text-xs text-[#5C352A]/65">{adminEmail}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCE8EF] text-xs font-semibold text-[#5C352A] hover:bg-[#F7C8D8]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5C352A] text-[#FFF7EB] text-xs font-semibold hover:bg-[#46271e]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white/60 border-b border-[#F7C8D8] px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto">
        {navItems.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? "bg-[#5C352A] text-[#FFF7EB] shadow"
                : "bg-white text-[#5C352A] border border-[#F7C8D8] hover:bg-[#FCE8EF]"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* ================= OVERVIEW TAB ================= */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* 8 KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Products", value: metrics.totalProducts },
                { label: "Active Products", value: metrics.activeProducts },
                { label: "Sold Out", value: metrics.soldOutProducts },
                { label: "Total Orders", value: metrics.totalOrders },
                { label: "Pending Orders", value: metrics.pendingOrders },
                { label: "Confirmed Orders", value: metrics.confirmedOrders },
                { label: "Completed Orders", value: metrics.completedOrders },
                {
                  label: "Total Revenue",
                  value: formatINR(metrics.totalRevenue),
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white p-5 border border-[#F7C8D8] shadow-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5C352A]/60">
                    {stat.label}
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl font-bold text-[#5C352A] mt-1">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Weekly Orders */}
              <div className="rounded-3xl bg-white p-6 border border-[#F7C8D8] shadow-sm">
                <h3 className="font-serif font-bold text-lg mb-4">
                  Weekly Orders (Last 7 Days)
                </h3>
                <div className="h-44 flex items-end justify-between gap-2 pt-4">
                  {metrics.weeklyData.map((d, idx) => {
                    const maxCount = Math.max(
                      1,
                      ...metrics.weeklyData.map((x) => x.count)
                    );
                    const pct = Math.round((d.count / maxCount) * 100);
                    return (
                      <div
                        key={idx}
                        className="flex-1 flex flex-col items-center gap-1.5"
                      >
                        <span className="text-[11px] font-bold text-[#5C352A]">
                          {d.count}
                        </span>
                        <div className="w-full h-28 bg-[#FCE8EF]/60 rounded-t-xl flex items-end overflow-hidden">
                          <div
                            style={{ height: `${Math.max(pct, 6)}%` }}
                            className="w-full bg-gradient-to-t from-[#5C352A] to-[#D9A08C] rounded-t-xl transition-all"
                          />
                        </div>
                        <span className="text-[11px] text-[#5C352A]/70">
                          {d.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Monthly Orders & Revenue */}
              <div className="rounded-3xl bg-white p-6 border border-[#F7C8D8] shadow-sm">
                <h3 className="font-serif font-bold text-lg mb-4">
                  Monthly Revenue Overview
                </h3>
                <div className="h-44 flex items-end justify-between gap-2 pt-4">
                  {metrics.monthlyData.map((d, idx) => {
                    const maxRev = Math.max(
                      1,
                      ...metrics.monthlyData.map((x) => x.revenue)
                    );
                    const pct = Math.round((d.revenue / maxRev) * 100);
                    return (
                      <div
                        key={idx}
                        className="flex-1 flex flex-col items-center gap-1.5"
                      >
                        <span className="text-[10px] font-bold text-[#5C352A]">
                          {d.revenue > 0 ? `₹${d.revenue}` : "0"}
                        </span>
                        <div className="w-full h-28 bg-[#FCE8EF]/60 rounded-t-xl flex items-end overflow-hidden">
                          <div
                            style={{ height: `${Math.max(pct, 6)}%` }}
                            className="w-full bg-gradient-to-t from-[#D9A08C] to-[#F7C8D8] rounded-t-xl transition-all"
                          />
                        </div>
                        <span className="text-[11px] text-[#5C352A]/70">
                          {d.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Most Popular Products */}
              <div className="rounded-3xl bg-white p-6 border border-[#F7C8D8] shadow-sm">
                <h3 className="font-serif font-bold text-lg mb-4">
                  Most Popular Products
                </h3>
                {metrics.popularProducts.length === 0 ? (
                  <p className="text-sm text-[#5C352A]/65">
                    Orders will appear here once customers place requests.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {metrics.popularProducts.map(([name, qty]) => (
                      <div key={name} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="truncate pr-2">{name}</span>
                          <span>{qty} sold</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#FCE8EF] overflow-hidden">
                          <div
                            style={{
                              width: `${Math.min(
                                100,
                                (qty / metrics.popularProducts[0][1]) * 100
                              )}%`,
                            }}
                            className="h-full bg-[#5C352A] rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= ORDERS TAB ================= */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold">Customer Orders</h2>
            <div className="rounded-3xl bg-white border border-[#F7C8D8] shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FCE8EF]/70 text-xs uppercase text-[#5C352A]/75">
                  <tr>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Delivery Date</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FCE8EF]">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-[#5C352A]/60">
                        No orders yet.
                      </td>
                    </tr>
                  ) : (
                    orders.map((o) => {
                      const cleanPhone = o.customer_phone.replace(/\D/g, "");
                      const waPhone = cleanPhone.startsWith("91")
                        ? cleanPhone
                        : `91${cleanPhone}`;
                      return (
                        <tr key={o.id} className="hover:bg-[#FFF7EB]/60">
                          <td className="p-4 font-bold whitespace-nowrap">
                            {o.order_number}
                          </td>
                          <td className="p-4">
                            <p className="font-semibold">{o.customer_name}</p>
                            <p className="text-xs text-[#5C352A]/65">
                              {o.customer_phone}
                            </p>
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            <p>{o.delivery_date}</p>
                            <p className="text-xs text-[#5C352A]/65">
                              {o.delivery_time}
                            </p>
                          </td>
                          <td className="p-4 text-xs">
                            {(o.order_items || []).map((it) => (
                              <div key={it.id}>
                                {it.quantity}x {it.product_name}
                              </div>
                            ))}
                          </td>
                          <td className="p-4 font-bold whitespace-nowrap">
                            {formatINR(Number(o.total_amount))}
                          </td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FCE8EF]">
                              {o.payment_status}
                            </span>
                          </td>
                          <td className="p-4">
                            <select
                              value={o.order_status}
                              onChange={(e) =>
                                updateOrder(o.id, {
                                  order_status: e.target.value as OrderStatus,
                                })
                              }
                              className="px-2.5 py-1.5 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-xs font-semibold"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4 whitespace-nowrap flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrder(o);
                                setOrderNotes(o.internal_notes || "");
                              }}
                              className="px-3 py-1.5 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
                            >
                              Manage
                            </button>
                            <a
                              href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                                `Hello ${o.customer_name}! Regarding your The Cakeist Hestia order ${o.order_number}: `
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-full bg-emerald-600 text-white"
                              title="WhatsApp Customer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= PRODUCTS & CATEGORIES TAB ================= */}
        {activeTab === "products" && (
          <div className="space-y-8">
            {/* Categories Bar */}
            <div className="rounded-3xl bg-white p-6 border border-[#F7C8D8] shadow-sm space-y-4">
              <h3 className="font-serif text-lg font-bold">Categories</h3>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FCE8EF] text-xs font-semibold"
                  >
                    {c.name}
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(c.id)}
                      className="text-rose-600 hover:text-rose-800"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <form onSubmit={handleAddCategory} className="flex gap-2 max-w-sm">
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category name..."
                  className="flex-1 px-4 py-2 rounded-full bg-[#FFF7EB] border border-[#F7C8D8] text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Products List */}
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold">Menu Products</h2>
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5C352A] text-[#FFF7EB] text-sm font-semibold shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Cake</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="rounded-3xl bg-white border border-[#F7C8D8] overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="relative h-44 bg-[#FCE8EF]">
                    <Image
                      src={p.images?.[0] || "/images/logo.png"}
                      alt={p.name}
                      fill
                      sizes="360px"
                      className="object-cover"
                    />
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        p.is_available
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {p.is_available ? "Available" : "Sold Out"}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h4 className="font-serif font-bold text-lg">{p.name}</h4>
                      <p className="text-xs text-[#5C352A]/70">
                        {p.category?.name || "Uncategorized"} •{" "}
                        {formatINR(Number(p.base_price))}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#FCE8EF]">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FCE8EF] text-xs font-semibold"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="inline-flex items-center gap-1 text-xs text-rose-600 font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= GALLERY TAB ================= */}
        {activeTab === "gallery" && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddGalleryItem}
              className="rounded-3xl bg-white p-6 border border-[#F7C8D8] shadow-sm space-y-4"
            >
              <h3 className="font-serif text-xl font-bold">
                Add Photo or Decoration Video to Gallery
              </h3>
              <p className="text-xs text-[#5C352A]/70">
                Videos are automatically converted to web-optimized{" "}
                <strong>.webm</strong> for fast, lag-free playback. Lower
                Display Order (1, 2, 3...) appears first on the homepage!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#5C352A]/65 mb-1">
                    Category
                  </label>
                  <select
                    value={galCategory}
                    onChange={(e) => setGalCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#5C352A]/65 mb-1">
                    Media Type
                  </label>
                  <select
                    value={galMediaType}
                    onChange={(e) =>
                      setGalMediaType(e.target.value as "image" | "video")
                    }
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video (Auto WebM)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#5C352A]/65 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={galSortOrder}
                    onChange={(e) => setGalSortOrder(e.target.value)}
                    placeholder="1"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#5C352A]/65 mb-1">
                    Caption
                  </label>
                  <input
                    value={galCaption}
                    onChange={(e) => setGalCaption(e.target.value)}
                    placeholder="Caption..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#FCE8EF] text-sm font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>
                    {uploading
                      ? "Uploading & Converting..."
                      : "Upload Photo / Video"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (f.type.startsWith("video/")) {
                        setGalMediaType("video");
                        setGalCategory("Cake Decoration Videos");
                      } else {
                        setGalMediaType("image");
                      }
                      const url = await uploadFile(f, "gallery-media");
                      setGalUrl(url);
                      showToast(
                        f.type.startsWith("video/")
                          ? "Video converted to WebM & uploaded!"
                          : "Photo uploaded!"
                      );
                    }}
                  />
                </label>
                <input
                  value={galUrl}
                  onChange={(e) => setGalUrl(e.target.value)}
                  placeholder="Or paste media URL..."
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#5C352A] text-white text-sm font-semibold"
                >
                  Add to Gallery
                </button>
              </div>
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#F7C8D8] overflow-hidden shadow-sm"
                >
                  <div className="relative aspect-square bg-[#FCE8EF]">
                    {item.media_type === "video" ? (
                      <video
                        src={item.image_url}
                        controls
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image
                        src={item.image_url}
                        alt={item.caption || item.category}
                        fill
                        sizes="280px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="p-3 space-y-2">
                    {editingGalId === item.id ? (
                      <div className="space-y-2">
                        <input
                          value={editGalCaption}
                          onChange={(e) => setEditGalCaption(e.target.value)}
                          placeholder="Caption..."
                          className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-xs"
                        />
                        <div className="flex gap-1.5">
                          <select
                            value={editGalCategory}
                            onChange={(e) => setEditGalCategory(e.target.value)}
                            className="flex-1 px-2 py-1 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-[11px]"
                          >
                            {GALLERY_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            value={editGalSortOrder}
                            onChange={(e) => setEditGalSortOrder(e.target.value)}
                            className="w-14 px-2 py-1 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-[11px]"
                            title="Display Order"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingGalId(null)}
                            className="text-xs text-[#5C352A]/70"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateGalleryItem(item.id)}
                            className="px-3 py-1 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {item.caption || item.category}
                          </p>
                          <p className="text-[11px] text-[#5C352A]/60">
                            {item.category} • #{item.sort_order}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGalId(item.id);
                              setEditGalCaption(item.caption || "");
                              setEditGalCategory(item.category);
                              setEditGalSortOrder(String(item.sort_order ?? 0));
                            }}
                            className="text-[#D9A08C] hover:text-[#5C352A] p-1"
                            title="Edit item"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteGallery(item.id)}
                            className="text-rose-600 p-1"
                            title="Delete item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= REVIEWS TAB ================= */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold">
              Customer Reviews Moderation
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl bg-white p-5 border border-[#F7C8D8] flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="font-serif font-bold">{rev.customer_name}</p>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          rev.is_approved
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {rev.is_approved ? "Approved" : "Pending"}
                      </span>
                    </div>
                    <p className="text-xs text-[#D9A08C] my-1">
                      {"★".repeat(rev.rating)}
                    </p>
                    <p className="text-sm text-[#5C352A]/80">{rev.review_text}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[#FCE8EF]">
                    {!rev.is_approved ? (
                      <button
                        type="button"
                        onClick={() => handleReviewApproval(rev.id, true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleReviewApproval(rev.id, false)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500 text-white text-xs font-semibold"
                      >
                        Hide
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= INQUIRIES TAB ================= */}
        {activeTab === "inquiries" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold">
              Custom Cake Inquiries ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <div className="rounded-3xl bg-white p-8 border border-[#F7C8D8] text-center text-sm text-[#5C352A]/65">
                No customer inquiries yet. Messages sent from the Contact form
                will appear here.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inquiries.map((inq) => {
                  const cleanPhone = inq.phone.replace(/\D/g, "");
                  const waPhone = cleanPhone.startsWith("91")
                    ? cleanPhone
                    : `91${cleanPhone}`;
                  return (
                    <div
                      key={inq.id}
                      className="rounded-2xl bg-white p-5 border border-[#F7C8D8] flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-serif font-bold text-base">
                            {inq.name}
                          </p>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              inq.is_resolved
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {inq.is_resolved ? "Resolved" : "New"}
                          </span>
                        </div>
                        <p className="text-xs text-[#5C352A]/70">
                          Phone: {inq.phone}
                          {inq.email ? ` • ${inq.email}` : ""}
                        </p>
                        <p className="text-sm text-[#5C352A]/90 bg-[#FFF7EB] p-3 rounded-xl border border-[#FCE8EF]">
                          {inq.message}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#FCE8EF]">
                        <a
                          href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                            `Hello ${inq.name}! Thank you for contacting The Cakeist Hestia regarding: "${inq.message}"`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleInquiry(inq.id, !inq.is_resolved)
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FCE8EF] text-[#5C352A] text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {inq.is_resolved ? "Reopen" : "Mark Resolved"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= SITE CONTENT & SETTINGS TAB ================= */}
        {activeTab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hero Settings */}
            <div className="rounded-3xl bg-white p-6 border border-[#F7C8D8] space-y-4">
              <h3 className="font-serif text-xl font-bold">Hero Section</h3>
              <input
                value={settings.hero.heading}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, heading: e.target.value },
                  })
                }
                placeholder="Main Heading"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
              />
              <textarea
                rows={2}
                value={settings.hero.subtitle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, subtitle: e.target.value },
                  })
                }
                placeholder="Hero Subtitle"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
              />
              <button
                type="button"
                disabled={savingSettings}
                onClick={() => saveSettingSection("hero", settings.hero)}
                className="px-5 py-2.5 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
              >
                Save Hero Settings
              </button>
            </div>

            {/* About Section */}
            <div className="rounded-3xl bg-white p-6 border border-[#F7C8D8] space-y-4">
              <h3 className="font-serif text-xl font-bold">About The Baker</h3>
              <input
                value={settings.about.heading}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    about: { ...settings.about, heading: e.target.value },
                  })
                }
                placeholder="About Heading"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
              />
              <textarea
                rows={4}
                value={settings.about.story}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    about: { ...settings.about, story: e.target.value },
                  })
                }
                placeholder="Baker Story"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
              />
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FCE8EF] text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Baker Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadFile(f, "site-assets");
                      setSettings({
                        ...settings,
                        about: { ...settings.about, baker_image_url: url },
                      });
                      showToast("Baker photo uploaded! Click Save to apply.");
                    }}
                  />
                </label>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettingSection("about", settings.about)}
                  className="px-5 py-2.5 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
                >
                  Save About Section
                </button>
              </div>
            </div>

            {/* Contact & Social */}
            <div className="rounded-3xl bg-white p-6 border border-[#F7C8D8] space-y-4">
              <h3 className="font-serif text-xl font-bold">
                Bakery Address (Google Maps) &amp; Social Links
              </h3>
              <div>
                <label className="block text-xs font-bold uppercase text-[#5C352A]/70 mb-1">
                  Full Bakery Address (Opens Google Maps on tap)
                </label>
                <textarea
                  rows={2}
                  value={settings.contact.location}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contact: {
                        ...settings.contact,
                        location: e.target.value,
                      },
                    })
                  }
                  placeholder="186, Maruthupandiyar Nagar 7th Street..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
                />
              </div>
              <input
                value={settings.contact.whatsapp_number}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      whatsapp_number: e.target.value,
                    },
                  })
                }
                placeholder="WhatsApp Number"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
              />
              <input
                value={settings.contact.instagram_url}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      instagram_url: e.target.value,
                    },
                  })
                }
                placeholder="Instagram URL"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
              />
              <input
                value={settings.contact.youtube_url}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      youtube_url: e.target.value,
                    },
                  })
                }
                placeholder="YouTube URL"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
              />
              <button
                type="button"
                disabled={savingSettings}
                onClick={() => saveSettingSection("contact", settings.contact)}
                className="px-5 py-2.5 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
              >
                Save Contact Links
              </button>
            </div>

            {/* Business & Delivery */}
            <div className="rounded-3xl bg-white p-6 border border-[#F7C8D8] space-y-4">
              <h3 className="font-serif text-xl font-bold">
                Delivery &amp; Availability
              </h3>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={settings.business.is_accepting_orders}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      business: {
                        ...settings.business,
                        is_accepting_orders: e.target.checked,
                      },
                    })
                  }
                  className="accent-[#5C352A]"
                />
                Currently Accepting Orders
              </label>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold">
                    Delivery Charge (₹)
                  </label>
                  <input
                    type="number"
                    value={settings.business.delivery_charge}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        business: {
                          ...settings.business,
                          delivery_charge: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">
                    Min Order Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={settings.business.minimum_order_amount}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        business: {
                          ...settings.business,
                          minimum_order_amount: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-sm"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={savingSettings}
                onClick={() => saveSettingSection("business", settings.business)}
                className="px-5 py-2.5 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
              >
                Save Delivery Settings
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ================= ORDER DETAIL MODAL ================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-[#FFF7EB] rounded-3xl max-w-xl w-full p-6 border border-[#F7C8D8] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">
                Order {selectedOrder.order_number}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-full hover:bg-[#FCE8EF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-white p-4 border border-[#F7C8D8] text-sm space-y-1">
              <p>
                <strong>Customer:</strong> {selectedOrder.customer_name} (
                {selectedOrder.customer_phone})
              </p>
              <p>
                <strong>Fulfillment:</strong> {selectedOrder.fulfillment_type} —{" "}
                {selectedOrder.delivery_address}
              </p>
              <p>
                <strong>Slot:</strong> {selectedOrder.delivery_date} |{" "}
                {selectedOrder.delivery_time}
              </p>
              {selectedOrder.special_instructions && (
                <p>
                  <strong>Instructions:</strong>{" "}
                  {selectedOrder.special_instructions}
                </p>
              )}
            </div>

            {/* Custom Cake Reference Photos & Voice Note (if attached) */}
            {(selectedOrder.order_items || []).map((item) => {
              const cust = (item.customization || {}) as {
                reference_images?: string[];
                voice_note_url?: string | null;
                custom_message?: string;
                is_eggless?: boolean;
              };
              const imgs = Array.isArray(cust.reference_images)
                ? cust.reference_images
                : [];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white p-4 border border-[#F7C8D8] text-xs space-y-2"
                >
                  <p className="font-bold text-sm text-[#5C352A]">
                    {item.quantity}x {item.product_name} ({item.size},{" "}
                    {item.flavour})
                  </p>
                  {cust.custom_message && (
                    <p className="text-[#5C352A]/85">
                      <strong>Customer Message / Suggestion:</strong>{" "}
                      {cust.custom_message}
                    </p>
                  )}
                  {imgs.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="font-bold uppercase text-[11px] text-[#5C352A]/70">
                        Reference Cake Photos
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {imgs.map((url, idx) => (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#F7C8D8] block"
                          >
                            <Image
                              src={url}
                              alt={`Ref ${idx + 1}`}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  {cust.voice_note_url && (
                    <div className="space-y-1">
                      <p className="font-bold uppercase text-[11px] text-[#5C352A]/70">
                        Customer Voice Note
                      </p>
                      <audio
                        controls
                        src={cust.voice_note_url}
                        className="w-full h-9"
                      />
                    </div>
                  )}
                </div>
              );
            })}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold">Order Status</label>
                <select
                  value={selectedOrder.order_status}
                  onChange={(e) =>
                    updateOrder(selectedOrder.id, {
                      order_status: e.target.value as OrderStatus,
                    })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white border border-[#F7C8D8] text-xs font-semibold"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold">Payment Status</label>
                <select
                  value={selectedOrder.payment_status}
                  onChange={(e) =>
                    updateOrder(selectedOrder.id, {
                      payment_status: e.target.value as PaymentStatus,
                    })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white border border-[#F7C8D8] text-xs font-semibold"
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold">Internal Owner Notes</label>
              <textarea
                rows={3}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Baking prep notes, delivery driver info..."
                className="w-full mt-1 px-3 py-2 rounded-xl bg-white border border-[#F7C8D8] text-xs"
              />
              <button
                type="button"
                disabled={savingOrder}
                onClick={() =>
                  updateOrder(selectedOrder.id, { internal_notes: orderNotes })
                }
                className="mt-2 px-4 py-2 rounded-full bg-[#5C352A] text-white text-xs font-semibold"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= PRODUCT MODAL ================= */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-[#FFF7EB] rounded-3xl max-w-2xl w-full p-6 border border-[#F7C8D8] shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl font-bold">
                {editingProduct ? "Edit Cake" : "Add New Cake"}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#FCE8EF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={prodName}
                  onChange={(e) => {
                    setProdName(e.target.value);
                    if (!editingProduct) setProdSlug(slugify(e.target.value));
                  }}
                  placeholder="Product Name *"
                  className="px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm"
                />
                <input
                  value={prodSlug}
                  onChange={(e) => setProdSlug(e.target.value)}
                  placeholder="URL Slug"
                  className="px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#5C352A]/70 mb-1">
                    Category
                  </label>
                  <select
                    value={prodCatId}
                    onChange={(e) => setProdCatId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#5C352A]/70 mb-1">
                    Base Price (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="Base Price (₹)"
                    className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#5C352A]/70 mb-1">
                    Display Order (1 = First)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={prodSortOrder}
                    onChange={(e) => setProdSortOrder(e.target.value)}
                    placeholder="1"
                    className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm"
                  />
                </div>
              </div>

              {/* Sizes & Extra Rates */}
              <div className="rounded-2xl bg-white p-3.5 border border-[#F7C8D8] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase">
                    Sizes &amp; Extra Price (₹)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setProdSizes((prev) => [
                        ...prev,
                        { label: "", price_delta: 0 },
                      ])
                    }
                    className="text-xs font-semibold text-[#D9A08C] hover:text-[#5C352A]"
                  >
                    + Add Size
                  </button>
                </div>
                {prodSizes.map((sz, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={sz.label}
                      onChange={(e) =>
                        setProdSizes((prev) =>
                          prev.map((item, idx) =>
                            idx === i ? { ...item, label: e.target.value } : item
                          )
                        )
                      }
                      placeholder="e.g. 1 kg"
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-xs"
                    />
                    <input
                      type="number"
                      value={sz.price_delta}
                      onChange={(e) =>
                        setProdSizes((prev) =>
                          prev.map((item, idx) =>
                            idx === i
                              ? { ...item, price_delta: Number(e.target.value) }
                              : item
                          )
                        )
                      }
                      placeholder="+₹"
                      className="w-24 px-3 py-1.5 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProdSizes((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="text-rose-600 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Flavours & Extra Rates */}
              <div className="rounded-2xl bg-white p-3.5 border border-[#F7C8D8] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase">
                    Flavours &amp; Extra Price (₹)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setProdFlavours((prev) => [
                        ...prev,
                        { name: "", price_delta: 0 },
                      ])
                    }
                    className="text-xs font-semibold text-[#D9A08C] hover:text-[#5C352A]"
                  >
                    + Add Flavour
                  </button>
                </div>
                {prodFlavours.map((fl, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={fl.name}
                      onChange={(e) =>
                        setProdFlavours((prev) =>
                          prev.map((item, idx) =>
                            idx === i ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      placeholder="e.g. Belgian Truffle"
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-xs"
                    />
                    <input
                      type="number"
                      value={fl.price_delta}
                      onChange={(e) =>
                        setProdFlavours((prev) =>
                          prev.map((item, idx) =>
                            idx === i
                              ? { ...item, price_delta: Number(e.target.value) }
                              : item
                          )
                        )
                      }
                      placeholder="+₹"
                      className="w-24 px-3 py-1.5 rounded-xl bg-[#FFF7EB] border border-[#F7C8D8] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProdFlavours((prev) =>
                          prev.filter((_, idx) => idx !== i)
                        )
                      }
                      className="text-rose-600 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <textarea
                rows={3}
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                placeholder="Delicious description..."
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#F7C8D8] text-sm"
              />

              {/* Images */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase">
                  Product Images
                </label>
                <div className="flex flex-wrap gap-2">
                  {prodImages.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#F7C8D8]"
                    >
                      <Image
                        src={url}
                        alt="Product"
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProdImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="absolute top-0.5 right-0.5 bg-rose-600 text-white rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <label className="w-16 h-16 rounded-xl border-2 border-dashed border-[#D9A08C] flex items-center justify-center cursor-pointer hover:bg-[#FCE8EF]">
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-5 h-5 text-[#D9A08C]" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadFile(f, "product-images");
                        setProdImages((prev) => [...prev, url]);
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-4 text-xs font-semibold pt-1">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodAvailable}
                    onChange={(e) => setProdAvailable(e.target.checked)}
                    className="accent-[#5C352A]"
                  />
                  In Stock (Uncheck for Sold Out)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={prodFeatured}
                    onChange={(e) => setProdFeatured(e.target.checked)}
                    className="accent-[#5C352A]"
                  />
                  Featured Bestseller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={allowEggless}
                    onChange={(e) => setAllowEggless(e.target.checked)}
                    className="accent-[#5C352A]"
                  />
                  Allow Eggless (+₹{egglessDelta})
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="w-full py-3.5 rounded-full bg-[#5C352A] text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                {savingProduct && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {editingProduct ? "Update Product" : "Create Product"}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
