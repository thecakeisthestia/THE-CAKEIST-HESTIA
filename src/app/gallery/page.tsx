import type { Metadata } from "next";
import { getStorefrontData } from "@/lib/supabase/queries";
import { AllGalleryPageClient } from "@/components/sections/AllGalleryPageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cake Gallery & Decoration Videos — The Cakeist Hestia Madurai",
  description:
    "Explore photos and decoration videos of custom birthday cakes, anniversary cakes, cupcakes, and brownies baked in Theppakulam, Madurai.",
  alternates: {
    canonical: "/gallery",
  },
};

export default async function AllGalleryPage() {
  const data = await getStorefrontData();
  return <AllGalleryPageClient data={data} />;
}
