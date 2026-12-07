import { createServerSupabaseClient } from "./server";
import { DEFAULT_SITE_SETTINGS } from "@/lib/utils";
import type {
  Category,
  GalleryItem,
  Product,
  Review,
  SiteSettingsMap,
} from "@/types/database";

export interface StorefrontData {
  configured: boolean;
  categories: Category[];
  products: Product[];
  gallery: GalleryItem[];
  reviews: Review[];
  settings: SiteSettingsMap;
}

export async function getStorefrontData(): Promise<StorefrontData> {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      configured: false,
      categories: [],
      products: [],
      gallery: [],
      reviews: [],
      settings: DEFAULT_SITE_SETTINGS,
    };
  }

  const [catRes, prodRes, galRes, revRes, setRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("*, category:categories(*)")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("gallery")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("reviews")
      .select("*")
      .eq("is_approved", true)
      .order("created_at", { ascending: false }),
    supabase.from("site_settings").select("*"),
  ]);

  const mergedSettings: SiteSettingsMap = {
    hero: { ...DEFAULT_SITE_SETTINGS.hero },
    about: { ...DEFAULT_SITE_SETTINGS.about },
    contact: { ...DEFAULT_SITE_SETTINGS.contact },
    business: { ...DEFAULT_SITE_SETTINGS.business },
    payment: { ...DEFAULT_SITE_SETTINGS.payment },
  };

  if (setRes.data) {
    for (const row of setRes.data) {
      const key = row.setting_key as keyof SiteSettingsMap;
      if (key in mergedSettings && row.setting_value) {
        mergedSettings[key] = {
          ...mergedSettings[key],
          ...row.setting_value,
        } as never;
      }
    }
  }

  return {
    configured: true,
    categories: (catRes.data as Category[]) ?? [],
    products: (prodRes.data as Product[]) ?? [],
    gallery: (galRes.data as GalleryItem[]) ?? [],
    reviews: (revRes.data as Review[]) ?? [],
    settings: mergedSettings,
  };
}
