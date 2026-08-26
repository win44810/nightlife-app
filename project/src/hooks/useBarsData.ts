import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import type { Bar, Promotion } from "../lib/types";

export function useBarsData() {
  const [bars, setBars] = useState<Bar[]>([]);
  const [promosByBar, setPromosByBar] = useState<Record<string, Promotion[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBars = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("bars")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    setBars(data as Bar[]);

    if ((data as Bar[]).length === 0) {
      setPromosByBar({});
      setLoading(false);
      return;
    }
    const { data: promos, error: pErr } = await supabase
      .from("promotions")
      .select("*")
      .order("created_at", { ascending: false });
    if (pErr) {
      setError(pErr.message);
      setLoading(false);
      return;
    }
    const map: Record<string, Promotion[]> = {};
    (promos as Promotion[]).forEach((p) => {
      if (!map[p.bar_id]) map[p.bar_id] = [];
      map[p.bar_id].push(p);
    });
    setPromosByBar(map);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBars();
  }, [fetchBars]);

  return { bars, promosByBar, loading, error, refetch: fetchBars };
}

export async function fetchBarById(id: string): Promise<{ bar: Bar | null; promos: Promotion[]; error: string | null }> {
  const { data, error } = await supabase.from("bars").select("*").eq("id", id).maybeSingle();
  if (error) return { bar: null, promos: [], error: error.message };
  if (!data) return { bar: null, promos: [], error: null };
  const { data: promos, error: pErr } = await supabase
    .from("promotions")
    .select("*")
    .eq("bar_id", id)
    .order("created_at", { ascending: false });
  if (pErr) return { bar: data as Bar, promos: [], error: pErr.message };
  return { bar: data as Bar, promos: (promos as Promotion[]) ?? [], error: null };
}
