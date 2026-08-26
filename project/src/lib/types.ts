export interface Bar {
  id: string;
  merchant_id: string | null;
  name: string;
  region: string;
  area: string;
  address: string;
  lat: number | null;
  lng: number | null;
  signboard_url: string;
  logo_url: string;
  gallery_urls: string[];
  rating: number;
  business_hours: string;
  open_status: "open" | "closed";
  google_maps_url: string;
  whatsapp_number: string;
  unit_tags: string[];
  liquor_tags: string[];
  created_at: string;
}

export interface Promotion {
  id: string;
  bar_id: string;
  title: string;
  description: string;
  poster_url: string;
  end_time: string; // HH:mm
  valid_days: number[]; // 0=Sun..6=Sat
  status: "pending" | "active" | "expired";
  tier: string;
  created_at: string;
  updated_at: string;
}

export interface BarWithPromos extends Bar {
  promotions: Promotion[];
}
