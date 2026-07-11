import React from "react";
import { Facebook, Phone, MessageCircle, MapPin } from "lucide-react";
import { BUSINESS } from "../data/business.js";

export default function Footer({ setTab }) {
  return (
    <footer className="no-print bg-navy text-cream/70 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-5 md:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <img src="./logo.png" alt="" className="h-10 w-10" />
            <p className="font-display text-lg text-cream">{BUSINESS.name}</p>
          </div>
          <p className="font-body text-sm">Est. 1997 · {BUSINESS.address}</p>
        </div>

        <div>
          <p className="font-body text-xs uppercase tracking-[0.25em] text-gold/70 mb-4">Explore</p>
          <ul className="space-y-2 font-body text-sm">
            {[
              ["home", "Home"],
              ["food-sets", "Food Sets"],
              ["weddings", "Wedding Packages"],
              ["builder", "Build Your Event"],
              ["gallery", "Gallery"],
            ].map(([id, label]) => (
              <li key={id}>
                <button onClick={() => setTab(id)} className="hover:text-gold transition-colors">
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-body text-xs uppercase tracking-[0.25em] text-gold/70 mb-4">Contact</p>
          <ul className="space-y-3 font-body text-sm">
            <li className="flex items-center gap-2">
              <Phone size={14} className="text-gold" /> {BUSINESS.phoneDisplay}
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle size={14} className="text-gold" /> WhatsApp available
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={14} className="text-gold" /> {BUSINESS.address}
            </li>
          </ul>
        </div>

        <div>
          <p className="font-body text-xs uppercase tracking-[0.25em] text-gold/70 mb-4">Follow</p>
          <a
            href={BUSINESS.facebookUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-gold/30 px-4 py-2 font-body text-sm hover:border-gold hover:text-gold transition-colors"
          >
            <Facebook size={16} /> {BUSINESS.facebookName}
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 md:px-8 mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-3">
        <p className="font-body text-xs text-cream/40">
          © {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.
        </p>
        <button onClick={() => setTab("admin")} className="font-body text-xs text-cream/20 hover:text-cream/40">
          Admin
        </button>
      </div>
    </footer>
  );
}
