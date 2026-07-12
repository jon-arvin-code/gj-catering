import React, { useState } from "react";
import { Check } from "lucide-react";
import { SectionHeading, Button } from "./ui.jsx";
import { useContent } from "../context/ContentContext.jsx";

export default function WeddingPackages({ goToBuilder }) {
  const { weddingPackages } = useContent();
  const [compare, setCompare] = useState(false);

  return (
    <section className="bg-cream py-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading
          eyebrow="For Your Big Day"
          title="Wedding Packages"
          subtitle="Every package is good for 100pax plus 10pax free, and includes complete catering set-up with food lamps."
        />

        <div className="flex justify-center mb-12">
          <Button variant="outline" onClick={() => setCompare(!compare)}>
            {compare ? "View as Cards" : "Compare Packages"}
          </Button>
        </div>

        {compare ? (
          <CompareTable weddingPackages={weddingPackages} />
        ) : (
          <PackageCards weddingPackages={weddingPackages} goToBuilder={goToBuilder} />
        )}
      </div>
    </section>
  );
}

function PackageCards({ weddingPackages, goToBuilder }) {
  return (
    <div className="grid md:grid-cols-3 gap-8">
      {weddingPackages.map((pkg, i) => (
        <div
          key={pkg.id}
          className={`rounded-3xl p-9 flex flex-col ${
            i === 1 ? "bg-navy text-cream shadow-soft lg:-translate-y-4" : "bg-white text-navy border border-navy/10"
          }`}
        >
          {i === 1 && (
            <span className="self-start rounded-full bg-gold text-navy text-xs font-semibold px-3 py-1 mb-4">
              Most Popular
            </span>
          )}
          <p className="font-body text-xs uppercase tracking-[0.3em] text-gold-deep mb-2">
            Wedding {pkg.name}
          </p>
          <p className="font-display text-5xl font-semibold mb-1">₱{pkg.price.toLocaleString()}</p>
          <p className={`font-body text-sm mb-8 ${i === 1 ? "text-cream/50" : "text-navy/50"}`}>
            Good for {pkg.minPax}pax + {pkg.freePax}pax free
          </p>

          <PackageSection label="Main Course" items={pkg.mains} muted={i === 1} />
          {pkg.appetizers.length > 0 && <PackageSection label="Appetizers" items={pkg.appetizers} muted={i === 1} />}
          {pkg.soup.length > 0 && <PackageSection label="Soup" items={pkg.soup} muted={i === 1} />}
          {pkg.desserts.length > 0 && <PackageSection label="Desserts" items={pkg.desserts} muted={i === 1} />}
          {pkg.welcomeDrinks.length > 0 && (
            <PackageSection label="Welcome Drinks" items={pkg.welcomeDrinks} muted={i === 1} />
          )}

          <div className="mt-4 mb-8">
            <p className="font-display text-sm uppercase tracking-wide text-gold-deep font-semibold mb-3">
              Inclusions
            </p>
            <ul className="space-y-2">
              {pkg.inclusions.map((inc) => (
                <li key={inc} className="flex items-start gap-2 font-body text-sm">
                  <Check size={16} className="text-gold mt-0.5 shrink-0" />
                  <span className={i === 1 ? "text-cream/80" : "text-navy/70"}>{inc}</span>
                </li>
              ))}
            </ul>
          </div>

          <Button className="w-full mt-auto" onClick={() => goToBuilder(null, pkg.id)}>
            Book {pkg.name}
          </Button>
        </div>
      ))}
    </div>
  );
}

function PackageSection({ label, items, muted }) {
  return (
    <div className="mb-5">
      <p className="font-body text-xs uppercase tracking-wide text-gold-deep font-semibold mb-2">{label}</p>
      <ul className={`font-body text-sm space-y-1 ${muted ? "text-cream/70" : "text-navy/60"}`}>
        {items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </div>
  );
}

function CompareTable({ weddingPackages }) {
  const rows = [
    { label: "Price", key: (p) => `₱${p.price.toLocaleString()}` },
    { label: "Capacity", key: (p) => `${p.minPax} + ${p.freePax} free` },
    { label: "Main Courses", key: (p) => p.mains.length },
    { label: "Appetizer", key: (p) => (p.appetizers.length ? "Yes" : "—") },
    { label: "Soup", key: (p) => (p.soup.length ? p.soup[0] : "—") },
    { label: "Dessert", key: (p) => (p.desserts.length ? p.desserts[0] : "—") },
    { label: "Welcome Drinks", key: (p) => (p.welcomeDrinks.length ? "Yes" : "—") },
    { label: "Waiters", key: () => "6" },
    { label: "VIP Tiffany Chairs", key: (p) => (p.inclusions.some((i) => i.includes("Tiffany")) ? "40" : "—") },
    { label: "Charger Plates", key: (p) => (p.inclusions.some((i) => i.includes("charger")) ? "40" : "—") },
    { label: "Chaffing Dish", key: (p) => (p.inclusions.some((i) => i.includes("chaffing")) ? "1 roll-top" : "Standard") },
    { label: "Wine", key: (p) => (p.inclusions.some((i) => i.toLowerCase().includes("wine")) ? "1 red wine" : "Wine included") },
  ];
  return (
    <div className="overflow-x-auto bg-white rounded-2xl border border-navy/10">
      <table className="w-full text-left font-body text-sm min-w-[600px]">
        <thead>
          <tr className="bg-navy text-cream">
            <th className="px-6 py-4 font-display text-base font-semibold">Feature</th>
            {weddingPackages.map((p) => (
              <th key={p.id} className="px-6 py-4 font-display text-base font-semibold">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.label} className={i % 2 ? "bg-cream/60" : "bg-white"}>
              <td className="px-6 py-3 text-navy/60 font-medium">{row.label}</td>
              {weddingPackages.map((p) => (
                <td key={p.id} className="px-6 py-3 text-navy">
                  {row.key(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
