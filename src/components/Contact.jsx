import React from "react";
import { Phone, MessageCircle, Facebook, MapPin, Clock, User } from "lucide-react";
import { SectionHeading, Button } from "./ui.jsx";
import { BUSINESS } from "../data/business.js";

export default function Contact({ setTab }) {
  const mapQuery = encodeURIComponent(BUSINESS.address);

  return (
    <section className="bg-cream py-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="Get in Touch" title="Contact Us" />

        <div className="grid lg:grid-cols-2 gap-10">
          <div className="bg-navy text-cream rounded-3xl p-9 space-y-6">
            <ContactRow icon={<User size={20} />} label="Contact Person" value={BUSINESS.contactPerson} />
            <ContactRow
              icon={<Phone size={20} />}
              label="Phone / WhatsApp"
              value={BUSINESS.phoneDisplay}
              href={`tel:${BUSINESS.phoneRaw}`}
            />
            <ContactRow
              icon={<MessageCircle size={20} />}
              label="Message on WhatsApp"
              value="Chat now"
              href={`https://wa.me/${BUSINESS.whatsappRaw}`}
            />
            <ContactRow
              icon={<Facebook size={20} />}
              label="Facebook Page"
              value={BUSINESS.facebookName}
              href={BUSINESS.facebookUrl}
            />
            <ContactRow icon={<MapPin size={20} />} label="Location" value={BUSINESS.address} />
            <ContactRow icon={<Clock size={20} />} label="Business Hours" value={BUSINESS.hours} />

            <div className="pt-4">
              <Button onClick={() => setTab("booking")}>Book an Event</Button>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-navy/10 min-h-[420px]">
            <iframe
              title="GJ Refreshment location"
              className="w-full h-full min-h-[420px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactRow({ icon, label, value, href }) {
  const content = (
    <div className="flex items-start gap-4">
      <div className="h-10 w-10 rounded-full bg-gold/10 text-gold flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <p className="font-body text-xs uppercase tracking-wide text-cream/40">{label}</p>
        <p className="font-body text-cream">{value}</p>
      </div>
    </div>
  );
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className="block hover:opacity-80 transition-opacity">
      {content}
    </a>
  ) : (
    content
  );
}
