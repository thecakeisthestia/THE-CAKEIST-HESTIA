import { getStorefrontData } from "@/lib/supabase/queries";
import { AllGalleryPageClient } from "@/components/sections/AllGalleryPageClient";

export const dynamic = "force-dynamic";

export default async function AllGalleryPage() {
  const data = await getStorefrontData();
  return <AllGalleryPageClient data={data} />;
}
