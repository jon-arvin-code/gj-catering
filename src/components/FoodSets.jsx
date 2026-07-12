import React, { useState } from "react";
import { ArrowLeft, Users, UtensilsCrossed } from "lucide-react";
import { SectionHeading, Button, Card, Pill } from "./ui.jsx";
import { dishCount } from "../data/foodSets.js";
import { useContent } from "../context/ContentContext.jsx";

export default function FoodSets({ setTab, selectedId, openFoodSet, goToBuilder }) {
  const { foodSets } = useContent();
  const selected = foodSets.find((s) => s.id === selectedId);

  if (selected) return <FoodSetDetail set={selected} openFoodSet={openFoodSet} goToBuilder={goToBuilder} />;

  return (
    <section className="bg-cream py-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading
          eyebrow="Signature Menus"
          title="10 Food Sets"
          subtitle="Every set is good for a minimum of 100 guests, includes rice and comes with full buffet set-up. Prices are per person."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {foodSets.map((set) => (
            <Card key={set.id} className="p-7 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-2xl text-navy font-semibold">{set.name}</h3>
                <Pill>Min {set.minPax} pax</Pill>
              </div>
              <p className="font-display text-3xl text-gold-deep font-semibold mb-4">
                ₱{set.pricePerPax}
                <span className="text-sm font-body text-navy/40"> /pax</span>
              </p>
              <div className="flex items-center gap-4 text-navy/50 font-body text-xs mb-4">
                <span className="flex items-center gap-1">
                  <UtensilsCrossed size={14} /> {dishCount(set)} dishes
                </span>
                <span className="flex items-center gap-1">
                  <Users size={14} /> {set.minPax}+ guests
                </span>
              </div>
              <ul className="font-body text-sm text-navy/60 space-y-1.5 mb-6 flex-1">
                {set.mains.slice(0, 3).map((m) => (
                  <li key={m}>• {m}</li>
                ))}
                {set.mains.length > 3 && <li className="text-navy/40">+ {set.mains.length - 3} more</li>}
              </ul>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => openFoodSet(set.id)}>
                  View Menu
                </Button>
                <Button className="flex-1" onClick={() => goToBuilder(set.id)}>
                  Select
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function MenuBlock({ title, items }) {
  if (!items || !items.length) return null;
  return (
    <div className="border border-navy/10 rounded-xl p-6">
      <h4 className="font-display text-lg text-gold-deep font-semibold uppercase tracking-wide mb-3">
        {title}
      </h4>
      <ul className="font-body text-navy/70 space-y-2">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function FoodSetDetail({ set, openFoodSet, goToBuilder }) {
  const { foodSets } = useContent();
  const related = foodSets.filter((s) => s.id !== set.id).slice(0, 3);
  return (
    <section className="bg-cream py-16 min-h-screen">
      <div className="max-w-5xl mx-auto px-5 md:px-8">
        <button
          onClick={() => openFoodSet(null)}
          className="flex items-center gap-2 font-body text-sm text-navy/60 hover:text-gold-deep mb-8"
        >
          <ArrowLeft size={16} /> Back to all Food Sets
        </button>

        <div className="bg-navy rounded-3xl p-10 md:p-14 text-cream mb-10">
          <p className="font-body text-xs uppercase tracking-[0.3em] text-gold/70 mb-2">Food Set</p>
          <h1 className="font-display text-5xl font-semibold mb-4">{set.name}</h1>
          <div className="flex flex-wrap gap-6 items-end">
            <p className="font-display text-4xl text-gold font-semibold">
              ₱{set.pricePerPax}
              <span className="text-base font-body text-cream/50"> / pax</span>
            </p>
            <p className="font-body text-cream/60">Minimum {set.minPax} guests</p>
          </div>
          <div className="flex flex-wrap gap-4 mt-8">
            <Button onClick={() => goToBuilder(set.id)}>Select This Set</Button>
            <Button variant="dark" className="border border-gold/30" onClick={() => (window.location.hash = "booking")}>
              Ask a Question
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <MenuBlock title="Mains" items={set.mains} />
          <MenuBlock title="Soup" items={set.soup} />
          <MenuBlock title="Sides" items={set.sides} />
          <MenuBlock title="Desserts" items={set.desserts} />
          <MenuBlock title="Drinks" items={set.drinks} />
        </div>

        <div className="mt-16">
          <h3 className="font-display text-2xl text-navy font-semibold mb-6">You might also like</h3>
          <div className="grid sm:grid-cols-3 gap-6">
            {related.map((r) => (
              <Card key={r.id} className="p-6 cursor-pointer" >
                <button onClick={() => openFoodSet(r.id)} className="text-left w-full">
                  <h4 className="font-display text-xl text-navy font-semibold">{r.name}</h4>
                  <p className="font-body text-gold-deep font-semibold mt-1">₱{r.pricePerPax}/pax</p>
                </button>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
