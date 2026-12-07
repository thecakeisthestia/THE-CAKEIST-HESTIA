-- ============================================================================
-- THE CAKEIST HESTIA — Optional Seed Data (Categories, Settings, Sample Cakes)
-- Run this AFTER 001_initial_schema.sql in Supabase SQL Editor.
-- ============================================================================

-- 1. Categories
INSERT INTO public.categories (name, slug, is_active, sort_order)
VALUES
  ('Birthday Cakes', 'birthday-cakes', TRUE, 1),
  ('Chocolate Cakes', 'chocolate-cakes', TRUE, 2),
  ('Custom Cakes', 'custom-cakes', TRUE, 3),
  ('Cupcakes', 'cupcakes', TRUE, 4),
  ('Brownies', 'brownies', TRUE, 5),
  ('Desserts', 'desserts', TRUE, 6),
  ('Anniversary Cakes', 'anniversary-cakes', TRUE, 7),
  ('Special Occasion Cakes', 'special-occasion-cakes', TRUE, 8)
ON CONFLICT (slug) DO NOTHING;

-- 2. Default Site Settings
INSERT INTO public.site_settings (setting_key, setting_value)
VALUES
  ('hero', '{
    "heading": "Handcrafted Happiness, One Cake at a Time.",
    "subtitle": "Freshly baked with love, specially made for your sweetest moments.",
    "tagline": "Every Cake Tells a Sweet Story.",
    "hero_images": []
  }'::jsonb),
  ('about', '{
    "heading": "Made with Love, Baked with Passion.",
    "baker_name": "Sasmitha",
    "baker_role": "Engineering Student & Home Baker",
    "story": "Hi, I''m Sasmitha, an Engineering student with a big passion for baking. While pursuing my engineering degree, I''m also building my dream of creating beautiful cakes and desserts.\n\nMadurai-based Home Baker, crafting fresh, homemade cakes and desserts with love.\n\nEvery creation is made with love, creativity and the best quality I can deliver. I''m always learning and improving to bring you better cakes and desserts.\n\nYour support means the world to me. Thank you for being part of my journey. Let''s bake something beautiful together!",
    "baker_image_url": ""
  }'::jsonb),
  ('contact', '{
    "brand_name": "The Cakeist Hestia",
    "location": "Madurai, Tamil Nadu, India",
    "whatsapp_number": "9025658985",
    "youtube_url": "https://www.youtube.com/@TheCakeistHestia",
    "instagram_url": "https://www.instagram.com/",
    "email": ""
  }'::jsonb),
  ('business', '{
    "is_accepting_orders": true,
    "delivery_charge": 60,
    "free_delivery_threshold": 1500,
    "minimum_order_amount": 300,
    "lead_time_hours": 24,
    "unavailable_message": "We are currently taking a short baking break. Please check back soon or message us on WhatsApp!"
  }'::jsonb),
  ('payment', '{
    "upi_id": "9025658985@upi",
    "upi_name": "Sasmitha - The Cakeist Hestia",
    "payment_instructions": "Pay via UPI or Cash on Delivery/Pickup. Please share your payment screenshot on WhatsApp along with your Order ID.",
    "qr_code_url": ""
  }'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;

-- 3. Optional Sample Products (using category slugs)
INSERT INTO public.products (
  name, slug, description, category_id, base_price, images, sizes, flavours, customization_options, is_active, is_available, is_featured, sort_order
)
SELECT
  'Rose Velvet Strawberry Dream',
  'rose-velvet-strawberry-dream',
  'Soft pink velvet sponge layered with whipped mascarpone cream and fresh macerated strawberries. Finished with rose-gold pearls.',
  c.id,
  750,
  ARRAY['https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80'],
  '[{"label":"0.5 kg","price_delta":0},{"label":"1 kg","price_delta":650},{"label":"1.5 kg","price_delta":1250}]'::jsonb,
  '[{"name":"Strawberry Vanilla","price_delta":0},{"name":"Red Velvet Cream Cheese","price_delta":120},{"name":"Rose & Pistachio","price_delta":150}]'::jsonb,
  '{"allow_eggless":true,"eggless_price_delta":60,"allow_custom_message":true,"max_message_length":60}'::jsonb,
  TRUE, TRUE, TRUE, 1
FROM public.categories c WHERE c.slug = 'birthday-cakes'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  name, slug, description, category_id, base_price, images, sizes, flavours, customization_options, is_active, is_available, is_featured, sort_order
)
SELECT
  'Belgian Dark Truffle Indulgence',
  'belgian-dark-truffle-indulgence',
  'Rich homemade dark chocolate sponge soaked in cocoa syrup and coated in silky 54% Belgian chocolate ganache.',
  c.id,
  820,
  ARRAY['https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=900&q=80'],
  '[{"label":"0.5 kg","price_delta":0},{"label":"1 kg","price_delta":700},{"label":"2 kg","price_delta":1950}]'::jsonb,
  '[{"name":"Classic Dark Truffle","price_delta":0},{"name":"Hazelnut Praline","price_delta":180},{"name":"Mocha Espresso","price_delta":100}]'::jsonb,
  '{"allow_eggless":true,"eggless_price_delta":60,"allow_custom_message":true,"max_message_length":60}'::jsonb,
  TRUE, TRUE, TRUE, 2
FROM public.categories c WHERE c.slug = 'chocolate-cakes'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  name, slug, description, category_id, base_price, images, sizes, flavours, customization_options, is_active, is_available, is_featured, sort_order
)
SELECT
  'Pastel Blossom Cupcake Box',
  'pastel-blossom-cupcake-box',
  'Box of 6 handcrafted buttercream cupcakes piped into delicate pastel florals. Baked fresh to order in Madurai.',
  c.id,
  450,
  ARRAY['https://images.unsplash.com/photo-1587668178277-295251f900ce?auto=format&fit=crop&w=900&q=80'],
  '[{"label":"Box of 6","price_delta":0},{"label":"Box of 12","price_delta":420}]'::jsonb,
  '[{"name":"Assorted Vanilla & Choco","price_delta":0},{"name":"Strawberry Swirl","price_delta":50},{"name":"Biscoff Crunch","price_delta":90}]'::jsonb,
  '{"allow_eggless":true,"eggless_price_delta":40,"allow_custom_message":true,"max_message_length":40}'::jsonb,
  TRUE, TRUE, TRUE, 3
FROM public.categories c WHERE c.slug = 'cupcakes'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  name, slug, description, category_id, base_price, images, sizes, flavours, customization_options, is_active, is_available, is_featured, sort_order
)
SELECT
  'Fudgy Crinkle-Top Brownie Box',
  'fudgy-crinkle-top-brownie-box',
  'Gooey, crackly-top homemade chocolate brownies crafted with pure butter and Belgian couverture chocolate.',
  c.id,
  380,
  ARRAY['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80'],
  '[{"label":"Box of 6","price_delta":0},{"label":"Box of 12","price_delta":350}]'::jsonb,
  '[{"name":"Classic Double Choco","price_delta":0},{"name":"Nutella Swirl","price_delta":80},{"name":"Walnut Fudge","price_delta":70}]'::jsonb,
  '{"allow_eggless":true,"eggless_price_delta":40,"allow_custom_message":true,"max_message_length":40}'::jsonb,
  TRUE, TRUE, TRUE, 4
FROM public.categories c WHERE c.slug = 'brownies'
ON CONFLICT (slug) DO NOTHING;

-- 4. Sample Approved Reviews
INSERT INTO public.reviews (customer_name, rating, review_text, is_approved)
VALUES
  ('Priya Dharshini', 5, 'Ordered a custom pastel birthday cake for my sister in Madurai. It looked straight out of Pinterest and tasted heavenly!', TRUE),
  ('Karthik Subramanian', 5, 'The Belgian Dark Truffle and brownies were super fresh and not overly sweet. Sasmitha is so talented!', TRUE),
  ('Ananya Ramesh', 5, 'Best homemade cupcakes in Madurai! Soft sponge, delicate cream, and punctual delivery.', TRUE);

-- ============================================================================
-- TO PROMOTE YOUR OWNER ACCOUNT TO ADMIN:
-- 1. Create a user in Supabase Auth (Authentication -> Users -> Add user).
-- 2. Run the following SQL replacing 'owner@example.com' with your email:
--    UPDATE public.profiles SET role = 'admin' WHERE email = 'owner@example.com';
-- ============================================================================
