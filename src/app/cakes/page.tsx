import type { Metadata } from "next";
import { getStorefrontData } from "@/lib/supabase/queries";
import { AllCakesPageClient } from "@/components/products/AllCakesPageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Homemade Cakes, Brownies & Cupcakes Menu in Madurai",
  description:
    "Browse our full menu of freshly baked homemade birthday cakes, chocolate cakes, custom cakes, eggless cakes, cupcakes, and brownies in Theppakulam, Madurai.",
  alternates: {
    canonical: "/cakes",
  },
};

export default async function AllCakesPage() {
  const data = await getStorefrontData();
  return <AllCakesPageClient data={data} />;
}
