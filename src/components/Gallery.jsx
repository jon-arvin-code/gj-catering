import React, { useState } from "react";
import { X } from "lucide-react";
import { SectionHeading } from "./ui.jsx";

const IMAGES = [
  { src: "./gallery/wedding-a.png", category: "Wedding Packages", label: "Wedding Package A" },
  { src: "./gallery/wedding-b.png", category: "Wedding Packages", label: "Wedding Package B" },
  { src: "./gallery/wedding-c.png", category: "Wedding Packages", label: "Wedding Package C" },
  { src: "./gallery/set-1.jpg", category: "Food Sets", label: "Set 1 Menu" },
  { src: "./gallery/set-2.jpg", category: "Food Sets", label: "Set 2 Menu" },
  { src: "./gallery/set-3.jpg", category: "Food Sets", label: "Set 3 Menu" },
  { src: "./gallery/set-4.jpg", category: "Food Sets", label: "Set 4 Menu" },
  { src: "./gallery/set-5.jpg", category: "Food Sets", label: "Set 5 Menu" },
  { src: "./gallery/set-6.jpg", category: "Food Sets", label: "Set 6 Menu" },
  { src: "./gallery/set-7.jpg", category: "Food Sets", label: "Set 7 Menu" },
  { src: "./gallery/set-8.jpg", category: "Food Sets", label: "Set 8 Menu" },
  { src: "./gallery/set-9.jpg", category: "Food Sets", label: "Set 9 Menu" },
  { src: "./gallery/set-10.jpg", category: "Food Sets", label: "Set 10 Menu" },
];

const CATEGORIES = ["All", "Wedding Packages", "Food Sets"];

export default function Gallery() {
  const [filter, setFilter] = useState("All");
  const [lightbox, setLightbox] = useState(null);

  const shown = filter === "All" ? IMAGES : IMAGES.filter((i) => i.category === filter);

  return (
    <section className="bg-cream py-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading
          eyebrow="A Look Inside"
          title="Gallery"
          subtitle="Menu boards and package spreads today — event-day photos are added here as they come in."
        />

        <div className="flex flex-wrap gap-3 justify-center mb-10">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-full px-5 py-2 font-body text-sm border transition-colors ${
                filter === c ? "bg-navy text-gold border-navy" : "border-navy/15 text-navy/60"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="columns-2 md:columns-3 gap-5 [column-fill:_balance]">
          {shown.map((img) => (
            <button
              key={img.src}
              onClick={() => setLightbox(img)}
              className="mb-5 w-full block rounded-2xl overflow-hidden shadow-soft break-inside-avoid"
            >
              <img src={img.src} alt={img.label} loading="lazy" className="w-full h-auto" />
            </button>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-navy/90 flex items-center justify-center p-6"
          onClick={() => setLightbox(null)}
        >
          <button className="absolute top-6 right-6 text-cream" onClick={() => setLightbox(null)}>
            <X size={28} />
          </button>
          <img src={lightbox.src} alt={lightbox.label} className="max-h-[85vh] rounded-xl" />
        </div>
      )}
    </section>
  );
}
