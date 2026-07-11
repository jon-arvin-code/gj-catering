import React, { useState } from "react";
import { Menu, X, Phone, MessageCircle, CalendarCheck, Facebook } from "lucide-react";
import { BUSINESS } from "../data/business.js";

const TABS = [
  { id: "home", label: "Home" },
  { id: "food-sets", label: "Food Sets" },
  { id: "weddings", label: "Wedding Packages" },
  { id: "builder", label: "Build Your Event" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

export default function Nav({ tab, setTab }) {
  const [open, setOpen] = useState(false);

  const go = (id) => {
    setTab(id);
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-navy/95 backdrop-blur border-b border-white/5">
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex items-center justify-between h-20">
          <button onClick={() => go("home")} className="flex items-center gap-3 group">
            <img src="./logo.png" alt="GJ Refreshment & Catering Services" className="h-11 w-11 object-contain" />
            <div className="text-left leading-tight">
              <p className="font-display text-lg text-cream tracking-wide group-hover:text-gold transition-colors">
                GJ Refreshment
              </p>
              <p className="font-body text-[10px] uppercase tracking-[0.25em] text-gold/70">
                &amp; Catering Services
              </p>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-8">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => go(t.id)}
                className={`font-body text-sm tracking-wide transition-colors ${
                  tab === t.id ? "text-gold" : "text-cream/80 hover:text-gold"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="hidden lg:block">
            <button
              onClick={() => go("booking")}
              className="rounded-full bg-gold text-navy px-5 py-2.5 text-sm font-semibold hover:bg-gold-light hover:-translate-y-0.5 transition-all"
            >
              Book Now
            </button>
          </div>

          <button className="lg:hidden text-cream" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {open && (
          <div className="lg:hidden bg-navy border-t border-white/5 px-5 py-4 flex flex-col gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => go(t.id)}
                className={`text-left font-body py-3 border-b border-white/5 ${
                  tab === t.id ? "text-gold" : "text-cream/80"
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              onClick={() => go("booking")}
              className="mt-3 rounded-full bg-gold text-navy px-5 py-3 text-sm font-semibold"
            >
              Book Now
            </button>
          </div>
        )}
      </header>

      <FloatingActions go={go} />
    </>
  );
}

function FloatingActions({ go }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="no-print fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {expanded && (
        <div className="flex flex-col gap-3 animate-[fadeIn_.2s_ease]">
          <FabLink
            href={`tel:${BUSINESS.phoneRaw}`}
            icon={<Phone size={18} />}
            label="Call"
            bg="bg-navy text-cream"
          />
          <FabLink
            href={`https://wa.me/${BUSINESS.whatsappRaw}`}
            icon={<MessageCircle size={18} />}
            label="WhatsApp"
            bg="bg-[#25D366] text-white"
          />
          <FabLink
            href={BUSINESS.facebookUrl}
            icon={<Facebook size={18} />}
            label="Messenger"
            bg="bg-[#0866FF] text-white"
          />
          <button
            onClick={() => go("booking")}
            className="flex items-center gap-2 rounded-full bg-gold text-navy px-4 py-2.5 text-sm font-semibold shadow-gold"
          >
            <CalendarCheck size={18} /> Book Now
          </button>
        </div>
      )}
      <button
        onClick={() => setExpanded(!expanded)}
        className="h-14 w-14 rounded-full bg-navy text-gold shadow-soft flex items-center justify-center hover:scale-105 transition-transform"
        aria-label="Quick actions"
      >
        {expanded ? <X size={22} /> : <CalendarCheck size={22} />}
      </button>
    </div>
  );
}

function FabLink({ href, icon, label, bg }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-soft ${bg}`}
    >
      {icon} {label}
    </a>
  );
}
