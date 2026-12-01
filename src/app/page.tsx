"use client";

import { useState } from "react";
import ItineraryForm from "@/components/ItineraryForm";
import ItineraryDisplay from "@/components/ItineraryDisplay";
import { Itinerary, ItineraryRequest } from "@/lib/types";

export default function Home() {
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async (data: ItineraryRequest) => {
    setLoading(true);
    setError("");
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
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setItinerary(null);
    setError("");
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

          <a
            href="#plan"
            className="bg-[#C8102E] hover:bg-[#a50e26] text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors shadow"
          >
            Start Planning
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        className="relative min-h-[540px] flex items-center justify-center overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #0d1b2a 0%, #1a2b4a 45%, #0f3460 100%)",
        }}
      >
        {/* Decorative blobs */}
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
            <a
              href="#plan"
              className="bg-[#C8102E] hover:bg-[#a50e26] text-white font-bold px-7 py-3.5 rounded-xl transition-colors text-base shadow-lg"
            >
              Plan My Trip →
            </a>
            <a
              href="#why"
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-7 py-3.5 rounded-xl transition-colors text-base border border-white/20"
            >
              Learn More
            </a>
          </div>

          {/* Stats strip */}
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
              <ItineraryDisplay itinerary={itinerary} onReset={handleReset} />
            ) : (
              <>
                <ItineraryForm onSubmit={handleGenerate} loading={loading} />
                {error && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-sm text-red-700 text-center">{error}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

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
            {/* Contact Info */}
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
                      <p className="text-xs text-blue-300 uppercase tracking-widest font-semibold mb-0.5">
                        {c.label}
                      </p>
                      <p className="text-white/90 text-sm">{c.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-blue-200 font-semibold uppercase tracking-widest mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    placeholder="Jane"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#C8102E] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-blue-200 font-semibold uppercase tracking-widest mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    placeholder="Doe"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#C8102E] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-blue-200 font-semibold uppercase tracking-widest mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="jane@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#C8102E] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-blue-200 font-semibold uppercase tracking-widest mb-1.5">
                  Message
                </label>
                <textarea
                  placeholder="Tell us how we can help..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#C8102E] text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#C8102E] hover:bg-[#a50e26] text-white font-bold rounded-xl transition-colors text-sm shadow"
              >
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
            <span className="font-extrabold text-sm">
              Travel<span className="text-[#f4a261]">Planner</span>
            </span>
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
