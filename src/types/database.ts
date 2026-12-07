export type UserRole = "customer" | "admin";

export type FulfillmentType = "delivery" | "pickup";

export type PaymentMethod = "cod" | "upi" | "razorpay";

export type PaymentStatus = "Unpaid" | "Payment Pending" | "Paid" | "Refunded";

export type OrderStatus =
  | "Pending Confirmation"
  | "Confirmed"
  | "Preparing"
  | "Ready"
  | "Out for Delivery"
  | "Completed"
  | "Cancelled";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface ProductSize {
  label: string;
  price_delta: number;
}

export interface ProductFlavour {
  name: string;
  price_delta: number;
}

export interface ProductCustomizationOptions {
  allow_eggless: boolean;
  eggless_price_delta: number;
  allow_custom_message: boolean;
  max_message_length: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string | null;
  category?: Category | null;
  base_price: number;
  images: string[];
  sizes: ProductSize[];
  flavours: ProductFlavour[];
  customization_options: ProductCustomizationOptions;
  is_active: boolean;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CartItemCustomization {
  is_eggless: boolean;
  custom_message: string;
}

export interface CartItem {
  id: string; // unique cart line key (product_id + size + flavour + eggless + message)
  product_id: string;
  product_name: string;
  product_slug: string;
  image_url: string;
  size: string;
  flavour: string;
  customization: CartItemCustomization;
  quantity: number;
  unit_price: number;
  is_available: boolean;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_area: string;
  delivery_date: string;
  delivery_time: string;
  fulfillment_type: FulfillmentType;
  subtotal: number;
  delivery_charge: number;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  order_status: OrderStatus;
  special_instructions: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  size: string | null;
  flavour: string | null;
  customization: Record<string, unknown>;
  unit_price: number;
  total_price: number;
}

export interface GalleryItem {
  id: string;
  image_url: string;
  media_type: "image" | "video";
  caption: string;
  category: string;
  sort_order: number;
  created_at: string;
}

export interface Review {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  image_url: string | null;
  is_approved: boolean;
  created_at: string;
}

export interface HeroSettings {
  heading: string;
  subtitle: string;
  tagline: string;
  hero_images: string[];
}

export interface AboutSettings {
  heading: string;
  baker_name: string;
  baker_role: string;
  story: string;
  baker_image_url: string;
}

export interface ContactSettings {
  brand_name: string;
  location: string;
  whatsapp_number: string;
  youtube_url: string;
  instagram_url: string;
  email: string;
}

export interface BusinessSettings {
  is_accepting_orders: boolean;
  delivery_charge: number;
  free_delivery_threshold: number;
  minimum_order_amount: number;
  lead_time_hours: number;
  unavailable_message: string;
}

export interface PaymentSettings {
  upi_id: string;
  upi_name: string;
  payment_instructions: string;
  qr_code_url: string;
}

export interface SiteSettingsMap {
  hero: HeroSettings;
  about: AboutSettings;
  contact: ContactSettings;
  business: BusinessSettings;
  payment: PaymentSettings;
}
