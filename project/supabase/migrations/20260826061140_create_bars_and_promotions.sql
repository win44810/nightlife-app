/*
# Create bars, promotions, and merchant auth schema

## Overview
Nightlife bar-promotions app for Malaysia. Two roles:
- Consumer: browses without login (anon).
- Merchant: registers via email/password, owns bars & promotions.

## Tables

### bars
- id (uuid pk)
- merchant_id (uuid -> auth.users, owner)
- name (text) — store name
- region (text) — 南马 Southern / 中马 Central / 东马 Eastern
- area (text) — local area e.g. SS15, Mount Austin
- address (text) — full address
- lat (numeric) — latitude
- lng (numeric) — longitude
- signboard_url (text) — large signboard image
- logo_url (text) — circular logo
- gallery_urls (text[]) — promotion posters gallery
- rating (numeric) — star rating 0-5
- business_hours (text) — e.g. "18:00-02:00"
- open_status (text) — open / closed (manual override; otherwise computed)
- google_maps_url (text)
- whatsapp_number (text)
- unit_tags (text[]) — Bucket / Tower / Jug / Mug / Bottle
- liquor_tags (text[]) — Draught / Spirit
- created_at (timestamptz)

### promotions
- id (uuid pk)
- bar_id (uuid -> bars)
- title (text) — top promo title
- description (text)
- poster_url (text) — promo poster image
- end_time (text) — HH:mm end time (Malaysia UTC+8)
- valid_days (int[]) — weekday numbers 0=Sun..6=Sat
- status (text) — pending (审核中) / active (已开通) / expired (computed)
- tier (text) — subscription tier e.g. "RM49/month"
- created_at (timestamptz)
- updated_at (timestamptz)

## Security
- RLS enabled on both tables.
- bars: SELECT open to anon+authenticated (consumers browse).
  INSERT/UPDATE/DELETE owner-scoped to authenticated merchant via merchant_id.
- promotions: SELECT open to anon+authenticated (consumers browse active ones).
  INSERT/UPDATE/DELETE: owner scoped through bars.merchant_id = auth.uid().
*/

CREATE TABLE IF NOT EXISTS bars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  region text NOT NULL DEFAULT '中马 Central',
  area text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  lat numeric,
  lng numeric,
  signboard_url text NOT NULL DEFAULT '',
  logo_url text NOT NULL DEFAULT '',
  gallery_urls text[] NOT NULL DEFAULT '{}',
  rating numeric NOT NULL DEFAULT 4.5,
  business_hours text NOT NULL DEFAULT '18:00-02:00',
  open_status text NOT NULL DEFAULT 'open',
  google_maps_url text NOT NULL DEFAULT '',
  whatsapp_number text NOT NULL DEFAULT '',
  unit_tags text[] NOT NULL DEFAULT '{}',
  liquor_tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE bars ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_bars" ON bars;
CREATE POLICY "anon_select_bars" ON bars FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "merchant_insert_bars" ON bars;
CREATE POLICY "merchant_insert_bars" ON bars FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = merchant_id);

DROP POLICY IF EXISTS "merchant_update_bars" ON bars;
CREATE POLICY "merchant_update_bars" ON bars FOR UPDATE
  TO authenticated USING (auth.uid() = merchant_id) WITH CHECK (auth.uid() = merchant_id);

DROP POLICY IF EXISTS "merchant_delete_bars" ON bars;
CREATE POLICY "merchant_delete_bars" ON bars FOR DELETE
  TO authenticated USING (auth.uid() = merchant_id);

CREATE TABLE IF NOT EXISTS promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bar_id uuid NOT NULL REFERENCES bars(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  poster_url text NOT NULL DEFAULT '',
  end_time text NOT NULL DEFAULT '23:59',
  valid_days int[] NOT NULL DEFAULT '{0,1,2,3,4,5,6}',
  status text NOT NULL DEFAULT 'pending',
  tier text NOT NULL DEFAULT 'RM49/month',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_promotions" ON promotions;
CREATE POLICY "anon_select_promotions" ON promotions FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "merchant_insert_promotions" ON promotions;
CREATE POLICY "merchant_insert_promotions" ON promotions FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM bars WHERE bars.id = promotions.bar_id AND bars.merchant_id = auth.uid())
  );

DROP POLICY IF EXISTS "merchant_update_promotions" ON promotions;
CREATE POLICY "merchant_update_promotions" ON promotions FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM bars WHERE bars.id = promotions.bar_id AND bars.merchant_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM bars WHERE bars.id = promotions.bar_id AND bars.merchant_id = auth.uid())
  );

DROP POLICY IF EXISTS "merchant_delete_promotions" ON promotions;
CREATE POLICY "merchant_delete_promotions" ON promotions FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM bars WHERE bars.id = promotions.bar_id AND bars.merchant_id = auth.uid())
  );

CREATE INDEX IF NOT EXISTS idx_promotions_bar_id ON promotions(bar_id);
CREATE INDEX IF NOT EXISTS idx_bars_region ON bars(region);
