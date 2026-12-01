"use client";

import { useState, useRef, useEffect } from "react";
import { ItineraryRequest } from "@/lib/types";

const DESTINATIONS = [
  "Amsterdam, Netherlands", "Athens, Greece", "Auckland, New Zealand",
  "Bali, Indonesia", "Bangkok, Thailand", "Barcelona, Spain",
  "Beijing, China", "Berlin, Germany", "Bruges, Belgium",
  "Budapest, Hungary", "Buenos Aires, Argentina", "Cairo, Egypt",
  "Cape Town, South Africa", "Chicago, USA", "Copenhagen, Denmark",
  "Dubai, UAE", "Dublin, Ireland", "Edinburgh, Scotland",
  "Florence, Italy", "Hanoi, Vietnam", "Ho Chi Minh City, Vietnam",
  "Hong Kong", "Istanbul, Turkey", "Jaipur, India", "Jakarta, Indonesia", "Japan",
  "Johannesburg, South Africa", "Kathmandu, Nepal", "Kuala Lumpur, Malaysia",
  "Kyoto, Japan", "Lagos, Nigeria", "Lisbon, Portugal",
  "London, UK", "Los Angeles, USA", "Madrid, Spain",
  "Marrakech, Morocco", "Melbourne, Australia", "Mexico City, Mexico",
  "Miami, USA", "Milan, Italy", "Moscow, Russia",
  "Mumbai, India", "Munich, Germany", "Nairobi, Kenya",
  "New Delhi, India", "New York City, USA", "Oslo, Norway",
  "Paris, France", "Prague, Czech Republic", "Reykjavik, Iceland",
  "Rio de Janeiro, Brazil", "Rome, Italy", "San Francisco, USA",
  "Santiago, Chile", "Seoul, South Korea", "Shanghai, China",
  "Singapore", "Stockholm, Sweden", "Sydney, Australia",
  "Taipei, Taiwan", "Tel Aviv, Israel", "Tokyo, Japan",
  "Toronto, Canada", "Vancouver, Canada", "Venice, Italy",
  "Vienna, Austria", "Warsaw, Poland", "Zurich, Switzerland",
];

interface Props {
  onSubmit: (data: ItineraryRequest) => void;
  loading: boolean;
}

export default function ItineraryForm({ onSubmit, loading }: Props) {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState<number | "">(3);
  const [purpose, setPurpose] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleDestinationChange = (val: string) => {
    setDestination(val);
    setHighlightedIdx(-1);
    if (val.trim().length < 1) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const q = val.toLowerCase();
    const filtered = DESTINATIONS.filter((d) => d.toLowerCase().startsWith(q)).slice(0, 7);
    setSuggestions(filtered);
    setShowSuggestions(filtered.length > 0);
  };

  const selectSuggestion = (s: string) => {
    setDestination(s);
    setSuggestions([]);
    setShowSuggestions(false);
    setHighlightedIdx(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && highlightedIdx >= 0) {
      e.preventDefault();
      selectSuggestion(suggestions[highlightedIdx]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim() || !purpose.trim() || !days) return;
    onSubmit({ destination: destination.trim(), days: Number(days), purpose: purpose.trim() });
  };

  const daysNum = Number(days);
  const daysValid = days !== "" && daysNum >= 1 && daysNum <= 30;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Destination with autocomplete */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          Destination
        </label>
        <div className="relative" ref={wrapperRef}>
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base pointer-events-none">
            📍
          </span>
          <input
            type="text"
            value={destination}
            onChange={(e) => handleDestinationChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Tokyo, Japan"
            required
            autoComplete="off"
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:border-transparent text-gray-800 placeholder-gray-400 bg-white shadow-sm text-sm"
          />

          {/* Suggestions dropdown */}
          {showSuggestions && (
            <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
              {suggestions.map((s, idx) => (
                <li
                  key={s}
                  onMouseDown={() => selectSuggestion(s)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 cursor-pointer text-sm transition-colors ${
                    idx === highlightedIdx
                      ? "bg-[#C8102E] text-white"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span className={`text-xs ${idx === highlightedIdx ? "text-white/80" : "text-gray-400"}`}>
                    📍
                  </span>
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Number of Days */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          Number of Days
        </label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base pointer-events-none">
            🗓️
          </span>
          <input
            type="number"
            min={1}
            max={30}
            value={days}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "") {
                setDays("");
              } else {
                const n = parseInt(val, 10);
                if (!isNaN(n)) setDays(Math.max(1, Math.min(30, n)));
              }
            }}
            placeholder="e.g. 5"
            required
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:border-transparent text-gray-800 placeholder-gray-400 bg-white shadow-sm text-sm"
          />
        </div>
        <p className="text-xs text-gray-400 mt-1 ml-1">Enter a number between 1 and 30</p>
        {days !== "" && !daysValid && (
          <p className="text-xs text-red-500 mt-1 ml-1">Please enter a number between 1 and 30</p>
        )}
      </div>

      {/* Purpose */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          Purpose of Trip
        </label>
        <textarea
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="e.g. Honeymoon trip focused on romantic dinners, scenic views, and cultural experiences"
          required
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:border-transparent text-gray-800 placeholder-gray-400 bg-white shadow-sm resize-none text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !destination.trim() || !purpose.trim() || !daysValid}
        className="w-full py-3.5 px-6 bg-[#C8102E] hover:bg-[#a50e26] disabled:bg-gray-300 text-white font-bold rounded-xl transition-colors shadow flex items-center justify-center gap-2 text-sm"
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Generating itinerary...
          </>
        ) : (
          "Generate My Itinerary →"
        )}
      </button>
    </form>
  );
}
