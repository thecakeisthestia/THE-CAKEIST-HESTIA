"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { StorefrontData } from "@/lib/supabase/queries";
import type { Product } from "@/types/database";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ProductDetailModal } from "@/components/products/ProductDetailModal";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CheckoutModal } from "@/components/cart/CheckoutModal";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { useCart } from "@/components/cart/CartContext";

export function AllCakesPageClient({ data }: { data: StorefrontData }) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { setIsCartOpen } = useCart();

  return (
    <>
      <Navbar onOrderNow={() => setIsCartOpen(true)} />

      <main className="flex-1 pt-24 bg-[#FFF7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#D9A08C] hover:text-[#5C352A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Homepage</span>
          </Link>
        </div>

        <ProductCatalog
          products={data.products}
          categories={data.categories}
          onSelectProduct={setSelectedProduct}
        />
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
    </>
  );
}
