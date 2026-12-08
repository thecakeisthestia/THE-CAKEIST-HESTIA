import { getStorefrontData } from "@/lib/supabase/queries";
import { AllCakesPageClient } from "@/components/products/AllCakesPageClient";

export const dynamic = "force-dynamic";

export default async function AllCakesPage() {
  const data = await getStorefrontData();
  return <AllCakesPageClient data={data} />;
}
