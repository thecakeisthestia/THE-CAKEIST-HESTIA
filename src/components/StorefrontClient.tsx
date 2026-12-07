"use client";

import React, { useState } from "react";
import type { StorefrontData } from "@/lib/supabase/queries";
import type { Product } from "@/types/database";
import { LuxuryLoader } from "@/components/ui/LuxuryLoader";
import { Navbar } from "@/components/layout/Navbar";
import { HeroSection } from "@/components/hero/HeroSection";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ProductDetailModal } from "@/components/products/ProductDetailModal";
import { AboutSection } from "@/components/sections/AboutSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CheckoutModal } from "@/components/cart/CheckoutModal";
import { useCart } from "@/components/cart/CartContext";

export function StorefrontClient({ data }: { data: StorefrontData }) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { items, setIsCartOpen } = useCart();

  const handleOrderNow = () => {
    if (items.length > 0) {
      setIsCartOpen(true);
    } else {
      const el = document.getElementById("cakes");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <LuxuryLoader />
      <Navbar onOrderNow={handleOrderNow} />

      <main className="flex-1">
        {!data.settings.business.is_accepting_orders && (
          <div className="bg-[#5C352A] text-[#FFF7EB] text-xs sm:text-sm text-center py-2.5 px-4 pt-20">
            {data.settings.business.unavailable_message}
          </div>
        )}

        <HeroSection hero={data.settings.hero} onOrderNow={handleOrderNow} />

        <ProductCatalog
          products={data.products}
          categories={data.categories}
          onSelectProduct={setSelectedProduct}
        />

        <AboutSection
          about={data.settings.about}
          contact={data.settings.contact}
        />

        <GallerySection items={data.gallery} />

        <ReviewsSection reviews={data.reviews} />

        <ContactSection contact={data.settings.contact} />
      </main>

      <Footer contact={data.settings.contact} />

      <FloatingWhatsApp whatsappNumber={data.settings.contact.whatsapp_number} />

      <ProductDetailModal
        key={selectedProduct?.id || "closed"}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CartDrawer
        business={data.settings.business}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        business={data.settings.business}
        payment={data.settings.payment}
      />
    </>
  );
}
