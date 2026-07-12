import React, { useState } from "react";
import {
  ChefHat,
  Utensils,
  Sparkles,
  Users,
  MapPin,
  Clock,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import { Button, SectionHeading, Card, Pill, Divider, Eyebrow } from "./ui.jsx";
import { BUSINESS } from "../data/business.js";
import { useContent } from "../context/ContentContext.jsx";

const SERVICES = [
  { title: "Wedding Catering", desc: "Full buffet service with VIP presidential tables, Tiffany chairs and elegant staging." },
  { title: "Birthday & Debut", desc: "Celebration-ready menus with stations, cakes and styling to match your theme." },
  { title: "Corporate Catering", desc: "Reliable service and on-time set-up for meetings, seminars and company events." },
  { title: "Christening Packages", desc: "Warm, family-style spreads sized right for intimate gatherings." },
  { title: "Buffet Catering", desc: "Roll-top chafing dishes, food lamps and a full crew for any guest count." },
  { title: "Food Tray Orders", desc: "Restaurant-quality trays for smaller home celebrations and office parties." },
  { title: "Event Styling", desc: "Backdrops, centerpieces, lighting and theming pulled together end to end." },
  { title: "Coffee & Mobile Bar", desc: "Add a coffee station or mocktail bar to keep guests mingling all night." },
];

const STEPS = [
  { title: "Browse or Build", desc: "Pick a ready-made Food Set or Wedding Package, or build a custom event." },
  { title: "Get an Instant Estimate", desc: "See transparent pricing for food, add-ons, furniture and travel — no guesswork." },
  { title: "Reserve Your Date", desc: "Check availability, submit your details, and secure your date with a reservation fee." },
  { title: "We Handle the Rest", desc: "Our crew arrives with full set-up — chafing dishes, waiters and styling — ready to serve." },
];

const FAQS = [
  { q: "How far in advance should I book?", a: "We recommend reserving at least 3–4 weeks before your event date, especially for weekends and the December season. Peak wedding dates fill up faster." },
  { q: "Do you require a reservation fee?", a: "Yes — a reservation fee (typically 30% of your estimated total) secures your date and crew. The remaining balance is settled on or before the event." },
  { q: "Can I customize a Food Set or Package?", a: "Absolutely. Swap mains, add stations, or combine dishes from different sets — use the Build Your Event tool or message us directly and we'll tailor it." },
  { q: "What areas do you serve?", a: "We're based in Banna, Ilocos Norte and regularly cater in Batac, San Nicolas, Marcos, Dingras, Laoag City and nearby municipalities. Farther locations are welcome — just confirm with us." },
  { q: "What's included in the standard set-up?", a: "Food lamps, complete buffet set-up and serving staff are standard on every package. Wedding packages additionally include VIP tables, Tiffany chairs and wine — see each package for details." },
];

export default function Home({ setTab, openFoodSet }) {
  const { foodSets, weddingPackages } = useContent();
  return (
    <div>
      <Hero setTab={setTab} />
      <About />
      <FeaturedSets setTab={setTab} openFoodSet={openFoodSet} foodSets={foodSets} />
      <WeddingPreview setTab={setTab} weddingPackages={weddingPackages} />
      <Services />
      <HowItWorks setTab={setTab} />
      <WhyChoose />
      <TestimonialsPreview />
      <FAQ />
      <CTA setTab={setTab} />
    </div>
  );
}

function Hero({ setTab }) {
  return (
    <section className="relative overflow-hidden bg-navy pt-20 pb-28 md:pt-28 md:pb-36">
      {/* signature: gold dome-arc motif echoing the chafing-dish logo, with a rising steam curl */}
      <svg
        className="absolute -top-20 right-[-10%] w-[70vw] max-w-3xl opacity-[0.12] pointer-events-none"
        viewBox="0 0 500 400"
        fill="none"
      >
        <path
          d="M40 340 C40 200 160 140 250 140 C340 140 460 200 460 340"
          stroke="#C9A15A"
          strokeWidth="10"
        />
        <path d="M180 90 Q190 40 170 10" stroke="#C9A15A" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M220 90 Q235 30 210 -10" stroke="#C9A15A" strokeWidth="6" fill="none" strokeLinecap="round" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-5 md:px-8 grid lg:grid-cols-[1.1fr,0.9fr] gap-14 items-center">
        <div className="animate-[riseIn_.8s_ease]">
          <Eyebrow>Est. 1997 · Valenciano, Banna, Ilocos Norte</Eyebrow>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl text-cream font-semibold leading-[1.05]">
            Every table,
            <br />
            <span className="text-gold">served with grace.</span>
          </h1>
          <p className="font-body text-cream/70 text-lg mt-6 max-w-lg">
            From intimate christenings to 400-guest weddings, GJ Refreshment &amp; Catering
            Services brings a full crew, complete buffet set-up, and nearly three decades of
            recipes to your celebration.
          </p>
          <div className="flex flex-wrap gap-4 mt-9">
            <Button onClick={() => setTab("builder")}>
              Build Your Event <ArrowRight size={16} />
            </Button>
            <Button variant="dark" onClick={() => setTab("food-sets")} className="border border-gold/30">
              Browse Food Sets
            </Button>
          </div>
          <div className="flex flex-wrap gap-8 mt-12 text-cream/80">
            <Stat n="27+" label="Years serving Ilocos Norte" />
            <Stat n="10" label="Signature food sets" />
            <Stat n="100–500" label="Guests per event" />
          </div>
        </div>

        <div className="relative animate-[riseIn_1s_ease]">
          <div className="rounded-[2rem] bg-gradient-to-br from-navy-light to-navy border border-gold/20 p-10 shadow-soft">
            <img src="./logo.png" alt="GJ Refreshment logo" className="w-full max-w-xs mx-auto" />
          </div>
          <div className="absolute -bottom-6 -left-6 bg-cream rounded-2xl px-6 py-4 shadow-soft hidden sm:block">
            <p className="font-display text-3xl text-navy font-semibold">₱200<span className="text-sm font-body text-navy/50">/pax</span></p>
            <p className="font-body text-xs text-navy/50 tracking-wide">starting Food Set price</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes riseIn { from { opacity: 0; transform: translateY(18px);} to { opacity:1; transform: translateY(0);} }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </section>
  );
}

function Stat({ n, label }) {
  return (
    <div>
      <p className="font-display text-3xl text-gold font-semibold">{n}</p>
      <p className="font-body text-xs uppercase tracking-wide text-cream/50">{label}</p>
    </div>
  );
}

function About() {
  const points = [
    "Professional catering crew, trained in full buffet service",
    "Fresh ingredients, prepared and portioned per event",
    "Elegant complete set-up — food lamps, chafing dishes, linens",
    "Serving weddings, birthdays, debuts, corporate & government events",
    "Transparent, per-pax pricing with no hidden charges",
  ];
  return (
    <section className="bg-cream py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <Eyebrow>Our Story</Eyebrow>
          <h2 className="font-display text-4xl md:text-5xl text-navy font-semibold leading-tight">
            A family kitchen that grew into Banna's trusted caterer.
          </h2>
          <p className="font-body text-navy/60 mt-6 leading-relaxed">
            Since 1997, GJ Refreshment &amp; Catering Services has prepared everything from
            quiet family reunions to grand wedding receptions across Ilocos Norte. What began
            as a small refreshment stand is now a full catering operation — led by Glenda Cruz
            Baluis — built on the same values: generous portions, warm service, and food that
            tastes like it was made for family.
          </p>
          <ul className="mt-8 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 font-body text-navy/70">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-gold shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-5">
          <div className="rounded-2xl bg-navy text-cream p-8 flex flex-col justify-center items-center text-center shadow-soft">
            <ChefHat className="text-gold mb-3" size={34} />
            <p className="font-display text-2xl">Experienced Chefs</p>
          </div>
          <div className="rounded-2xl bg-gold-soft p-8 flex flex-col justify-center items-center text-center shadow-soft mt-8">
            <Utensils className="text-gold-deep mb-3" size={34} />
            <p className="font-display text-2xl text-navy">Full Service Crew</p>
          </div>
          <div className="rounded-2xl bg-gold-soft p-8 flex flex-col justify-center items-center text-center shadow-soft -mt-8">
            <Sparkles className="text-gold-deep mb-3" size={34} />
            <p className="font-display text-2xl text-navy">Elegant Set-up</p>
          </div>
          <div className="rounded-2xl bg-navy text-cream p-8 flex flex-col justify-center items-center text-center shadow-soft">
            <Users className="text-gold mb-3" size={34} />
            <p className="font-display text-2xl">100–500 Guests</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturedSets({ setTab, openFoodSet, foodSets }) {
  const featured = foodSets.filter((s) => ["set-1", "set-5", "set-9"].includes(s.id));
  return (
    <section className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading
          eyebrow="Signature Menus"
          title="Ready-made Food Sets for every budget"
          subtitle="Ten complete menus, each good for a minimum of 100 guests, priced simply per pax."
        />
        <div className="grid md:grid-cols-3 gap-8">
          {featured.map((set) => (
            <Card key={set.id} className="p-7 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-2xl text-navy font-semibold">{set.name}</h3>
                <Pill>Min {set.minPax} pax</Pill>
              </div>
              <p className="font-display text-3xl text-gold-deep font-semibold mb-4">
                ₱{set.pricePerPax}
                <span className="text-sm font-body text-navy/40"> /pax</span>
              </p>
              <ul className="font-body text-sm text-navy/60 space-y-1.5 mb-6 flex-1">
                {set.mains.slice(0, 4).map((m) => (
                  <li key={m}>• {m}</li>
                ))}
                {set.mains.length > 4 && <li className="text-navy/40">+ {set.mains.length - 4} more</li>}
              </ul>
              <Button variant="outline" onClick={() => openFoodSet(set.id)}>
                View Full Menu
              </Button>
            </Card>
          ))}
        </div>
        <div className="text-center mt-12">
          <Button variant="dark" onClick={() => setTab("food-sets")}>
            See All 10 Food Sets <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    </section>
  );
}

function WeddingPreview({ setTab, weddingPackages }) {
  return (
    <section className="bg-navy py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading
          eyebrow="For Your Big Day"
          title="Wedding Packages, fully styled"
          subtitle="VIP presidential tables, Tiffany chairs, wine and a dedicated crew — three packages to fit your vision."
          align="center"
        />
        <div className="grid md:grid-cols-3 gap-8">
          {weddingPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-2xl bg-navy-light border border-gold/20 p-8 text-cream hover:border-gold/50 transition-colors"
            >
              <p className="font-body text-xs uppercase tracking-[0.3em] text-gold/70 mb-2">
                Wedding {pkg.name}
              </p>
              <p className="font-display text-4xl font-semibold mb-1">
                ₱{pkg.price.toLocaleString()}
              </p>
              <p className="font-body text-cream/50 text-sm mb-6">
                Good for {pkg.minPax}pax + {pkg.freePax}pax free
              </p>
              <ul className="space-y-2 mb-8 font-body text-sm text-cream/70">
                {pkg.mains.slice(0, 3).map((m) => (
                  <li key={m}>• {m}</li>
                ))}
              </ul>
              <Button className="w-full" onClick={() => setTab("weddings")}>
                View Package
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="bg-cream py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="What We Offer" title="Catering for every kind of celebration" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICES.map((s) => (
            <Card key={s.title} className="p-6">
              <h3 className="font-display text-xl text-navy font-semibold mb-2">{s.title}</h3>
              <p className="font-body text-sm text-navy/60 leading-relaxed">{s.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks({ setTab }) {
  return (
    <section className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="Simple Process" title="How booking works" />
        <div className="grid md:grid-cols-4 gap-8">
          {STEPS.map((s, i) => (
            <div key={s.title} className="relative">
              <p className="font-display text-6xl text-gold-soft font-semibold mb-3">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="font-display text-xl text-navy font-semibold mb-2">{s.title}</h3>
              <p className="font-body text-sm text-navy/60 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-14">
          <Button onClick={() => setTab("builder")}>
            Start Building Your Event <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    </section>
  );
}

function WhyChoose() {
  const reasons = [
    { icon: <Clock size={26} />, title: "Reliable & On Time", desc: "Set-up completed well ahead of your program, every time." },
    { icon: <Users size={26} />, title: "Full Service Crew", desc: "Waiters, food attendants and coordination included." },
    { icon: <MapPin size={26} />, title: "We Travel", desc: "Serving Banna and municipalities across Ilocos Norte." },
    { icon: <Sparkles size={26} />, title: "Elegant Presentation", desc: "Charger plates, chaffing dishes and styled buffet lines." },
  ];
  return (
    <section className="bg-navy py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="Why GJ" title="Why families & planners choose us" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((r) => (
            <div key={r.title} className="text-center px-4">
              <div className="h-14 w-14 rounded-full bg-gold/10 text-gold flex items-center justify-center mx-auto mb-4">
                {r.icon}
              </div>
              <h3 className="font-display text-xl text-cream font-semibold mb-2">{r.title}</h3>
              <p className="font-body text-sm text-cream/60 leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsPreview() {
  const reviews = [
    { name: "Marites A.", event: "Wedding, 180 pax", quote: "Guests kept asking who catered — the buffet line looked like a hotel spread." },
    { name: "Ronald P.", event: "Corporate Event, 120 pax", quote: "Set-up was done an hour before our program started. Very professional crew." },
    { name: "Cherry L.", event: "Debut, 150 pax", quote: "The Tiffany chairs and food lamps made the whole venue feel upscale." },
  ];
  return (
    <section className="bg-cream py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="Kind Words" title="From recent celebrations" />
        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((r) => (
            <Card key={r.name} className="p-7">
              <div className="flex gap-1 text-gold mb-4">
                {"★★★★★".split("").map((s, i) => (
                  <span key={i}>{s}</span>
                ))}
              </div>
              <p className="font-body text-navy/70 italic mb-5">"{r.quote}"</p>
              <p className="font-display text-navy font-semibold">{r.name}</p>
              <p className="font-body text-xs text-navy/40">{r.event}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const [openIdx, setOpenIdx] = useState(0);
  return (
    <section className="bg-white py-24">
      <div className="max-w-3xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="Questions" title="Frequently asked questions" />
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <div key={f.q} className="border border-navy/10 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left"
              >
                <span className="font-display text-lg text-navy font-medium">{f.q}</span>
                <ChevronDown
                  className={`text-gold-deep transition-transform ${openIdx === i ? "rotate-180" : ""}`}
                  size={20}
                />
              </button>
              {openIdx === i && (
                <p className="px-6 pb-5 font-body text-navy/60 leading-relaxed">{f.a}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA({ setTab }) {
  return (
    <section className="bg-gold-soft py-20">
      <div className="max-w-4xl mx-auto px-5 md:px-8 text-center">
        <h2 className="font-display text-4xl md:text-5xl text-navy font-semibold mb-4">
          Ready to plan your event?
        </h2>
        <p className="font-body text-navy/60 mb-8">
          Get an instant estimate, check your date, and reserve — all in a few minutes.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button onClick={() => setTab("builder")}>Build Your Event</Button>
          <Button variant="outline" onClick={() => setTab("booking")}>
            Go Straight to Booking
          </Button>
        </div>
      </div>
    </section>
  );
}
