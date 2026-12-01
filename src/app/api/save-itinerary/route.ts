import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Itinerary } from "@/lib/types";

export async function POST(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const supabase = createClient(url, key, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Invalid token." }, { status: 401 });
  }

  const itinerary: Itinerary = await req.json();

  const { data, error } = await supabase
    .from("saved_itineraries")
    .insert({
      user_id: user.id,
      destination: itinerary.destination,
      days: itinerary.days,
      purpose: itinerary.purpose,
      overview: itinerary.overview,
      day_plans: itinerary.dayPlans,
    })
    .select()
    .single();

  if (error) {
    console.error("Save error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ id: data.id });
}
