# The Cakeist Hestia — 3D Animated Bakery E-Commerce Platform

> **"Every Cake Tells a Sweet Story."**  
> Handcrafted homemade cakes, cupcakes, brownies, and custom desserts in Madurai, Tamil Nadu, India — baked fresh with love by **Sasmitha**.

---

## Features

### Customer Storefront (`/`)
- **Interactive 3D Hero**: Procedural Three.js / React Three Fiber 3D birthday cake on a rose-gold stand with dripping chocolate ganache, whipped cream swirls, glowing candle, floating strawberries, cherries, sparkles, and mouse-parallax lighting. Optimized for desktop & mobile, with `prefers-reduced-motion` support.
- **Dynamic Product Catalog**: Live products & categories from Supabase PostgreSQL with search, category filtering, price sorting, availability badges (`Available` / `Sold Out`), and hover zoom animations.
- **Cake Customization Modal**: Multi-image viewer, size/weight selection, flavour selection, Egg / Eggless toggle, custom cake message, quantity selector, and live price calculation.
- **Shopping Cart Drawer**: Persistent `localStorage` cart with quantity controls, inline customization editing, free delivery threshold calculation, and sold-out protection.
- **Checkout & WhatsApp Ordering**:
  - Server-side price & availability validation (`POST /api/orders`) using `SUPABASE_SERVICE_ROLE_KEY`.
  - Unique Order ID generation (`TCH-YYYYMMDD-XXXX`) stored in Supabase with status `Pending Confirmation`.
  - Supports **Cash on Delivery / Pickup** and **UPI Payment** (with owner-configurable UPI ID, instructions, and QR code).
  - Redirects to prefilled WhatsApp message (`https://wa.me/919025658985?text=...`) where the customer taps **Send** to complete their request.
- **About The Baker, Gallery, Reviews & Contact**: GSAP scroll-reveal story for Sasmitha, lightbox photo/video gallery, moderated customer reviews with submission form, contact inquiry form, and floating WhatsApp button.

### Owner Admin Dashboard (`/admin`)
- Protected by **Supabase Auth** + server-side `profiles.role === 'admin'` verification (public signups are always `customer`).
- **Overview**: 8 KPI cards + Weekly Orders, Monthly Revenue, and Most Popular Products charts.
- **Orders**: Filterable table, order & payment status updates, internal notes, and one-click WhatsApp customer chat.
- **Products & Categories**: Full CRUD with multi-image upload to Supabase Storage (`product-images`) and automatic storage cleanup on delete.
- **Gallery & Reviews**: Upload photos/videos to `gallery-media`, moderate customer reviews (Approve / Hide / Delete).
- **Site Content & Settings**: Live editor for Hero text, About story & baker photo, Contact & Social links, Delivery charges / availability toggle, and UPI ID / QR code.

---

## Tech Stack
- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS
- **3D & Animations**: Three.js, React Three Fiber, Drei, Framer Motion, GSAP
- **Backend & Storage**: Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Forms & Validation**: React Hook Form, Zod, Lucide React

---

## Installation & Supabase Setup

1. **Install dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
   > **Security**: Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components or `NEXT_PUBLIC_*` variables.

3. **Run Supabase SQL Migrations**:
   Open your Supabase Dashboard → **SQL Editor** and run:
   1. `supabase/migrations/001_initial_schema.sql` (creates all 9 tables, indexes, triggers, RLS policies, and storage buckets)
   2. `supabase/seed.sql` (optional: seeds categories, default site settings, sample cakes, and approved reviews)

4. **Create Owner Admin Account**:
   - Go to Supabase Dashboard → **Authentication → Users → Add user** and create Sasmitha's owner account.
   - Run in SQL Editor:
     ```sql
     UPDATE public.profiles SET role = 'admin' WHERE email = 'your-owner-email@example.com';
     ```
   - Sign in at `/admin`.

5. **Run locally**:
   ```bash
   npm run dev
   ```

---

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel**.
3. Add the environment variables from `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`).
4. Deploy! Vercel will automatically build and serve the Next.js App Router application.
