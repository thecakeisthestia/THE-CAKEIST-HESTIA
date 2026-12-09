"use client";

import React, { useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import type { StorefrontData } from "@/lib/supabase/queries";
import type { Product } from "@/types/database";
import { LuxuryLoader } from "@/components/ui/LuxuryLoader";
import { Navbar } from "@/components/layout/Navbar";
import { HeroSection } from "@/components/hero/HeroSection";
import { CakeStackShowcase } from "@/components/sections/CakeStackShowcase";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ProductDetailModal } from "@/components/products/ProductDetailModal";
import { CustomCakeBuilder } from "@/components/customizer/CustomCakeBuilder";
import { AboutSection } from "@/components/sections/AboutSection";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { LenisProvider } from "@/components/ui/LenisProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CheckoutModal } from "@/components/cart/CheckoutModal";
import { useCart } from "@/components/cart/CartContext";

export function StorefrontClient({ data }: { data: StorefrontData }) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { items, setIsCartOpen } = useCart();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  const handleOrderNow = () => {
    if (items.length > 0) {
      setIsCartOpen(true);
    } else {
      const el = document.getElementById("cakes");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <LenisProvider>
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F7C8D8] via-[#D9A08C] to-[#5C352A] origin-left z-[70]"
      />
      <LuxuryLoader />
      <Navbar onOrderNow={handleOrderNow} />

      <main className="flex-1">
        {!data.settings.business.is_accepting_orders && (
          <div className="bg-[#5C352A] text-[#FFF7EB] text-xs sm:text-sm text-center py-2.5 px-4 pt-20">
            {data.settings.business.unavailable_message}
          </div>
        )}

        <HeroSection hero={data.settings.hero} onOrderNow={handleOrderNow} />

        <CakeStackShowcase />

        <ProductCatalog
          products={data.products}
          categories={data.categories}
          onSelectProduct={setSelectedProduct}
          maxItems={5}
          showFullMenuLink
        />

        <CustomCakeBuilder />

        <AboutSection
          about={data.settings.about}
          contact={data.settings.contact}
        />

        <WhyChooseUsSection />

        <GallerySection
          items={data.gallery}
          maxItems={8}
          showFullGalleryLink
        />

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
      />
    </LenisProvider>
  );
}
