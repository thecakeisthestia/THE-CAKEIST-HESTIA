import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { DEFAULT_SITE_SETTINGS } from "@/lib/utils";
import type {
  Category,
  GalleryItem,
  Order,
  Product,
  Review,
  SiteSettingsMap,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();

  if (!supabase || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return (
      <div className="min-h-screen bg-[#FFF7EB] flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-3xl bg-white p-8 border border-[#F7C8D8] shadow-xl space-y-4 text-[#5C352A]">
          <h1 className="font-serif text-2xl font-bold">
            Supabase Setup Required
          </h1>
          <p className="text-sm text-[#5C352A]/80 leading-relaxed">
            To enable the Owner Admin Dashboard, please configure{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
            <code>SUPABASE_SERVICE_ROLE_KEY</code> in your{" "}
            <code>.env.local</code> file and run{" "}
            <code>supabase/migrations/001_initial_schema.sql</code>.
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-3 rounded-full bg-[#5C352A] text-[#FFF7EB] text-sm font-semibold"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <AdminLoginForm />;
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return (
      <AdminLoginForm unauthorizedMessage="This account does not have owner admin privileges." />
    );
  }

  const [catRes, prodRes, orderRes, galRes, revRes, setRes, inqRes] =
    await Promise.all([
      admin
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true }),
      admin
        .from("products")
        .select("*, category:categories(*)")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      admin
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false }),
      admin
        .from("gallery")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      admin
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false }),
      admin.from("site_settings").select("*"),
      admin
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  const settings: SiteSettingsMap = {
    hero: { ...DEFAULT_SITE_SETTINGS.hero },
    about: { ...DEFAULT_SITE_SETTINGS.about },
    contact: { ...DEFAULT_SITE_SETTINGS.contact },
    business: { ...DEFAULT_SITE_SETTINGS.business },
    payment: { ...DEFAULT_SITE_SETTINGS.payment },
  };

  if (setRes.data) {
    for (const row of setRes.data) {
      const key = row.setting_key as keyof SiteSettingsMap;
      if (key in settings && row.setting_value) {
        settings[key] = { ...settings[key], ...row.setting_value } as never;
      }
    }
  }

  return (
    <AdminDashboardClient
      adminEmail={profile.email || user.email || "Owner"}
      initialCategories={(catRes.data as Category[]) ?? []}
      initialProducts={(prodRes.data as Product[]) ?? []}
      initialOrders={(orderRes.data as Order[]) ?? []}
      initialGallery={(galRes.data as GalleryItem[]) ?? []}
      initialReviews={(revRes.data as Review[]) ?? []}
      initialInquiries={
        (inqRes.data as Array<{
          id: string;
          name: string;
          phone: string;
          email: string | null;
          message: string;
          is_resolved: boolean;
          created_at: string;
        }>) ?? []
      }
      initialSettings={settings}
    />
  );
}
