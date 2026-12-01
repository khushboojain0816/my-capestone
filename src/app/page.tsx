"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import ItineraryForm from "@/components/ItineraryForm";
import ItineraryDisplay from "@/components/ItineraryDisplay";
import { Itinerary, ItineraryRequest } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";

export default function Home() {
  const { user, session, loading: authLoading, signInWithGoogle, signOut } = useAuth();

  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [savedItineraries, setSavedItineraries] = useState<Itinerary[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  const fetchSaved = useCallback(async () => {
    if (!session) return;
    setLoadingSaved(true);
    try {
      const res = await fetch("/api/get-saved-itineraries", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSavedItineraries(data);
      }
    } catch {
      // silent
    } finally {
      setLoadingSaved(false);
    }
  }, [session]);

  useEffect(() => {
    if (session) {
      fetchSaved();
    } else {
      setSavedItineraries([]);
    }
  }, [session, fetchSaved]);

  const handleGenerate = async (data: ItineraryRequest) => {
    setGenerating(true);
    setGenError("");
    setSaveMsg(null);
    try {
      const res = await fetch("/api/generate-itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Generation failed");
      setItinerary(result);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!itinerary || !session) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await fetch("/api/save-itinerary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(itinerary),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Save failed");
      }
      setSaveMsg({ type: "success", text: "Itinerary saved!" });
      fetchSaved();
    } catch (err) {
      setSaveMsg({ type: "error", text: err instanceof Error ? err.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setItinerary(null);
    setGenError("");
    setSaveMsg(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Announcement Banner */}
      <div className="bg-[#C8102E] text-white text-center py-2.5 px-4 text-sm font-medium tracking-wide">
        ✈️ &nbsp;Plan your dream trip in seconds — AI-powered itineraries tailored just for you
      </div>

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#C8102E] rounded-lg flex items-center justify-center shadow">
              <span className="text-white text-lg leading-none">✈</span>
            </div>
            <span className="text-xl font-extrabold text-gray-900 tracking-tight">
              Travel<span className="text-[#C8102E]">Planner</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-gray-600">
            <a href="#plan" className="hover:text-[#C8102E] transition-colors">Plan a Trip</a>
            <a href="#why" className="hover:text-[#C8102E] transition-colors">Why Us</a>
            <a href="#contact" className="hover:text-[#C8102E] transition-colors">Contact Us</a>
          </div>

          <div className="flex items-center gap-3">
            {!authLoading && (
              user ? (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center shrink-0 border border-gray-200">
                    {user.user_metadata?.avatar_url ? (
                      <Image
                        src={user.user_metadata.avatar_url}
                        alt="profile"
                        width={32}
                        height={32}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-bold text-gray-600">
                        {(user.email?.[0] ?? "U").toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="hidden md:block text-sm text-gray-600 font-medium truncate max-w-[140px]">
                    {user.user_metadata?.full_name ?? user.email}
                  </span>
                  <button
                    onClick={signOut}
                    className="text-sm font-medium text-gray-500 hover:text-[#C8102E] transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={signInWithGoogle}
                  className="flex items-center gap-2 bg-white border border-gray-300 shadow-sm text-sm font-semibold text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Sign in with Google
                </button>
              )
            )}
            {authLoading && <div className="w-20 h-8 bg-gray-100 rounded-lg animate-pulse" />}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        className="relative min-h-[540px] flex items-center justify-center overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0d1b2a 0%, #1a2b4a 45%, #0f3460 100%)" }}
      >
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/[0.04]" />
        <div className="absolute -bottom-32 -right-16 w-[500px] h-[500px] rounded-full bg-white/[0.04]" />
        <div className="absolute top-16 right-24 w-48 h-48 rounded-full bg-[#C8102E]/20" />
        <div className="absolute bottom-16 left-32 w-32 h-32 rounded-full bg-[#f4a261]/10" />

        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
          <span className="inline-block bg-[#C8102E] text-white text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-6 shadow">
            AI-Powered Travel Planning
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-5">
            Your Perfect Trip,
            <br />
            <span className="text-[#f4a261]">Planned in Seconds</span>
          </h1>
          <p className="text-lg text-blue-100/90 mb-9 max-w-xl mx-auto leading-relaxed">
            Tell us your destination and we&apos;ll craft a detailed day-by-day itinerary with real
            places, times, and Google Maps links — powered by GPT-4o.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a href="#plan" className="bg-[#C8102E] hover:bg-[#a50e26] text-white font-bold px-7 py-3.5 rounded-xl transition-colors text-base shadow-lg">
              Plan My Trip →
            </a>
            <a href="#why" className="bg-white/10 hover:bg-white/20 text-white font-semibold px-7 py-3.5 rounded-xl transition-colors text-base border border-white/20">
              Learn More
            </a>
          </div>
          <div className="flex flex-wrap gap-10 justify-center mt-14">
            {[
              { value: "50+", label: "Itineraries Generated" },
              { value: "50+", label: "Destinations" },
              { value: "4.8 ★", label: "User Rating" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-extrabold text-white">{s.value}</div>
                <div className="text-xs text-blue-200 mt-0.5 tracking-wide">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Planning Form */}
      <section id="plan" className="bg-gray-50 py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Plan Your Itinerary</h2>
            <p className="text-gray-500 mt-2">
              Fill in the details below and get your personalised travel plan instantly
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-8">
            {itinerary ? (
              <div className="space-y-4">
                <ItineraryDisplay itinerary={itinerary} onReset={handleReset} />

                {/* Save bar */}
                <div className="flex items-center gap-3 pt-2">
                  {user ? (
                    <>
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#0d1b2a] hover:bg-[#1a2b4a] disabled:bg-gray-300 text-white text-sm font-semibold rounded-xl transition-colors shadow"
                      >
                        {saving ? (
                          <>
                            <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-7a2 2 0 012-2h2m3-4H9a2 2 0 00-2 2v7a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-1m-1 4l-3 3m0 0l-3-3m3 3V3" />
                            </svg>
                            Save Itinerary
                          </>
                        )}
                      </button>
                      {saveMsg && (
                        <span className={`text-sm font-medium ${saveMsg.type === "success" ? "text-green-600" : "text-red-600"}`}>
                          {saveMsg.type === "success" ? "✓" : "✗"} {saveMsg.text}
                        </span>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={signInWithGoogle}
                      className="flex items-center gap-2 text-sm text-[#C8102E] font-semibold hover:underline"
                    >
                      Sign in to save this itinerary →
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <ItineraryForm onSubmit={handleGenerate} loading={generating} />
                {genError && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-sm text-red-700 text-center">{genError}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Saved Itineraries */}
      {user && (
        <section className="bg-white py-12 px-4 border-t border-gray-100">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Your Saved Itineraries</h2>
                <p className="text-gray-500 text-sm mt-1">Your 3 most recently saved trips</p>
              </div>
              {loadingSaved && (
                <div className="animate-spin h-5 w-5 border-2 border-[#C8102E] border-t-transparent rounded-full" />
              )}
            </div>

            {!loadingSaved && savedItineraries.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <div className="text-4xl mb-3">🗺️</div>
                <p className="text-gray-500 text-sm">No saved itineraries yet. Generate and save your first trip!</p>
                <a href="#plan" className="inline-block mt-4 text-sm font-semibold text-[#C8102E] hover:underline">
                  Plan a trip →
                </a>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {savedItineraries.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Card header */}
                  <div className="bg-gradient-to-r from-[#0d1b2a] to-[#0f3460] p-5">
                    <h3 className="text-white font-bold text-lg leading-tight">{item.destination}</h3>
                    <p className="text-blue-200 text-xs mt-1">
                      {item.days} {item.days === 1 ? "day" : "days"} &bull; {item.purpose}
                    </p>
                  </div>
                  {/* Card body */}
                  <div className="p-5">
                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">{item.overview}</p>
                    <div className="flex items-center justify-between mt-4">
                      {item.createdAt && (
                        <span className="text-xs text-gray-400">
                          {new Date(item.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      )}
                      <button
                        onClick={() => {
                          setItinerary(item);
                          setSaveMsg(null);
                          document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="text-sm font-semibold text-[#C8102E] hover:text-[#a50e26] transition-colors"
                      >
                        View →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Us */}
      <section id="why" className="bg-white py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Why Travel Planner?</h2>
            <p className="text-gray-500 mt-2 max-w-xl mx-auto">
              We combine the power of AI with real travel expertise to give you the best experience
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "🤖",
                title: "AI-Powered",
                desc: "GPT-4o generates detailed, realistic itineraries with real venue names, timings, and local insider tips.",
              },
              {
                icon: "🗺️",
                title: "Google Maps Ready",
                desc: "Every activity includes a direct Google Maps link so you can navigate without any extra research.",
              },
              {
                icon: "📱",
                title: "Share Instantly",
                desc: "Share your full itinerary to WhatsApp with one tap — perfect for group travel planning.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="text-center p-7 rounded-2xl border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all"
              >
                <div className="text-5xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us */}
      <section id="contact" className="bg-[#0d1b2a] text-white py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white">Contact Us</h2>
            <p className="text-blue-200 mt-2">Have questions or feedback? We&apos;d love to hear from you.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-xl font-bold text-white mb-6">Get in Touch</h3>
              <div className="space-y-5">
                {[
                  { icon: "📧", label: "Email", value: "hello@travelplanner.ai" },
                  { icon: "📞", label: "Phone", value: "+1 (800) 123-4567" },
                  { icon: "📍", label: "Address", value: "123 Explorer Ave, Singapore 123456" },
                  { icon: "⏰", label: "Hours", value: "Mon–Fri, 9:00 AM – 6:00 PM (SGT)" },
                ].map((c) => (
                  <div key={c.label} className="flex items-start gap-4">
                    <span className="text-2xl shrink-0">{c.icon}</span>
                    <div>
                      <p className="text-xs text-blue-300 uppercase tracking-widest font-semibold mb-0.5">{c.label}</p>
                      <p className="text-white/90 text-sm">{c.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-blue-200 font-semibold uppercase tracking-widest mb-1.5">First Name</label>
                  <input type="text" placeholder="Jane" className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#C8102E] text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-blue-200 font-semibold uppercase tracking-widest mb-1.5">Last Name</label>
                  <input type="text" placeholder="Doe" className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#C8102E] text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-blue-200 font-semibold uppercase tracking-widest mb-1.5">Email</label>
                <input type="email" placeholder="jane@example.com" className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#C8102E] text-sm" />
              </div>
              <div>
                <label className="block text-xs text-blue-200 font-semibold uppercase tracking-widest mb-1.5">Message</label>
                <textarea placeholder="Tell us how we can help..." rows={4} className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#C8102E] text-sm resize-none" />
              </div>
              <button type="submit" className="w-full py-3 bg-[#C8102E] hover:bg-[#a50e26] text-white font-bold rounded-xl transition-colors text-sm shadow">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#080f1a] text-white py-7 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#C8102E] rounded-md flex items-center justify-center">
              <span className="text-sm leading-none">✈</span>
            </div>
            <span className="font-extrabold text-sm">Travel<span className="text-[#f4a261]">Planner</span></span>
          </div>
          <p className="text-gray-500 text-xs text-center">
            © 2024 TravelPlanner. Powered by OpenAI GPT-4o · Stored with Supabase
          </p>
          <div className="flex gap-5 text-xs text-gray-400">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
