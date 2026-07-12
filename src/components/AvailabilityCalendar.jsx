import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fetchTable, isConnected } from "../lib/db.js";
import { useContent } from "../context/ContentContext.jsx";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function AvailabilityCalendar({ selectedDate, onSelect }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const { blockedDates } = useContent();
  const [bookedDates, setBookedDates] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const bookings = await fetchTable("bookings", []);
      const dates = new Set(
        bookings
          .filter((b) => b.status !== "cancelled")
          .map((b) => b.event_date)
      );
      setBookedDates(dates);
      setLoading(false);
    })();
  }, []);

  const allUnavailable = new Set([...bookedDates, ...blockedDates.map((d) => d.id)]);

  const { year, month } = cursor;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const dateStr = (d) => `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  return (
    <div className="rounded-2xl border border-navy/10 bg-white p-6">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCursor((c) => (c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 }))}
          className="h-8 w-8 rounded-full border border-navy/15 flex items-center justify-center text-navy/60"
        >
          <ChevronLeft size={16} />
        </button>
        <p className="font-display text-lg text-navy font-semibold">
          {MONTHS[month]} {year}
        </p>
        <button
          onClick={() => setCursor((c) => (c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 }))}
          className="h-8 w-8 rounded-full border border-navy/15 flex items-center justify-center text-navy/60"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <p key={i} className="text-center font-body text-[11px] text-navy/40">
            {d}
          </p>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const str = dateStr(d);
          const isPast = str < todayStr;
          const isBooked = allUnavailable.has(str);
          const isSelected = selectedDate === str;
          return (
            <button
              key={i}
              disabled={isPast || isBooked}
              onClick={() => onSelect(str)}
              className={`h-9 rounded-lg font-body text-xs flex items-center justify-center transition-colors ${
                isSelected
                  ? "bg-gold text-navy font-semibold"
                  : isPast
                  ? "text-navy/20"
                  : isBooked
                  ? "bg-red-50 text-red-300 line-through"
                  : "text-navy/70 hover:bg-gold-soft"
              }`}
            >
              {d}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-4 mt-5 font-body text-[11px] text-navy/50">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-gold" /> Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-200" /> Reserved
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-navy/20" /> Available
        </span>
      </div>
      {!isConnected() && (
        <p className="font-body text-[11px] text-navy/40 mt-4 italic">
          Connect Supabase to sync live availability across devices — see Admin tab.
        </p>
      )}
      {loading && isConnected() && <p className="font-body text-[11px] text-navy/40 mt-4">Checking availability…</p>}
    </div>
  );
}
