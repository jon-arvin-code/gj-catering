import React, { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react";
import { SectionHeading, Button, Pill } from "./ui.jsx";
import { venueTypes, calcQuote } from "../data/pricing.js";
import { useContent } from "../context/ContentContext.jsx";

const STEP_LABELS = ["Event", "Guests", "Menu", "Add-ons", "Venue", "Furniture", "Theme", "Summary"];

export default function Builder({ builderState, setBuilderState, goToBooking }) {
  const { foodSets, weddingPackages, addonCategories, furnitureOptions, settings } = useContent();
  const { travel_zones: travelZones, event_types: eventTypes, guest_tiers: guestTiers, themes } = settings;
  const { serviceChargeRate, reservationFeeRate } = settings.rates || {};
  const [step, setStep] = useState(0);
  const b = builderState;
  const update = (patch) => setBuilderState((prev) => ({ ...prev, ...patch }));

  const selectedFoodSet = foodSets.find((s) => s.id === b.foodSetId);
  const selectedWeddingPkg = weddingPackages.find((p) => p.id === b.weddingPackageId);
  const pricePerPax = selectedFoodSet ? selectedFoodSet.pricePerPax : 0;

  const travelZone = travelZones.find((z) => z.id === b.travelZoneId) || travelZones[0];

  const addonList = useMemo(
    () =>
      Object.entries(b.addons || {}).map(([id, qty]) => {
        const item = addonCategories.flatMap((c) => c.items).find((a) => a.id === id);
        return item ? { ...item, qty } : null;
      }).filter(Boolean),
    [b.addons]
  );

  const furnitureList = useMemo(
    () =>
      Object.entries(b.furniture || {}).map(([id, qty]) => {
        const item = furnitureOptions.find((f) => f.id === id);
        return item ? { ...item, qty } : null;
      }).filter(Boolean),
    [b.furniture]
  );

  const quote = selectedWeddingPkg
    ? {
        foodCost: selectedWeddingPkg.price,
        addonsCost: addonList.reduce((s, a) => s + a.price * a.qty, 0),
        furnitureCost: furnitureList.reduce((s, f) => s + f.price * f.qty, 0),
        serviceCharge: Math.round(selectedWeddingPkg.price * 0.05),
        travelFee: travelZone.fee,
        subtotal: 0,
        reservationFee: 0,
        balance: 0,
      }
    : calcQuote({
        pricePerPax,
        guestCount: b.guestCount,
        addons: addonList,
        furniture: furnitureList,
        travelFee: travelZone.fee,
        serviceChargeRate,
        reservationFeeRate,
      });

  if (selectedWeddingPkg) {
    quote.serviceCharge = Math.round(selectedWeddingPkg.price * (serviceChargeRate ?? 0.05));
    quote.subtotal = quote.foodCost + quote.addonsCost + quote.furnitureCost + quote.serviceCharge + quote.travelFee;
    quote.reservationFee = Math.round(quote.subtotal * (reservationFeeRate ?? 0.3));
    quote.balance = quote.subtotal - quote.reservationFee;
  }

  const next = () => setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <section className="bg-cream py-16 min-h-screen">
      <div className="max-w-4xl mx-auto px-5 md:px-8">
        <SectionHeading
          eyebrow="Build Your Event"
          title="Design your celebration, step by step"
          subtitle="We'll calculate a transparent estimate as you go. Nothing is booked until you submit at the end."
        />

        <Stepper step={step} setStep={setStep} />

        <div className="bg-white rounded-3xl border border-navy/10 p-8 md:p-10 mt-8 shadow-soft">
          {step === 0 && (
            <StepEventType value={b.eventType} onChange={(v) => update({ eventType: v })} eventTypes={eventTypes} />
          )}
          {step === 1 && (
            <StepGuests value={b.guestCount} onChange={(v) => update({ guestCount: v })} guestTiers={guestTiers} />
          )}
          {step === 2 && (
            <StepMenu
              foodSetId={b.foodSetId}
              weddingPackageId={b.weddingPackageId}
              onFoodSet={(id) => update({ foodSetId: id, weddingPackageId: null })}
              onWeddingPkg={(id) => update({ weddingPackageId: id, foodSetId: null })}
              foodSets={foodSets}
              weddingPackages={weddingPackages}
            />
          )}
          {step === 3 && (
            <StepAddons
              addons={b.addons || {}}
              onChange={(addons) => update({ addons })}
              addonCategories={addonCategories}
            />
          )}
          {step === 4 && (
            <StepVenue
              venueType={b.venueType}
              travelZoneId={b.travelZoneId}
              onVenue={(v) => update({ venueType: v })}
              onZone={(z) => update({ travelZoneId: z })}
              travelZones={travelZones}
            />
          )}
          {step === 5 && (
            <StepFurniture furniture={b.furniture || {}} onChange={(furniture) => update({ furniture })} furnitureOptions={furnitureOptions} />
          )}
          {step === 6 && <StepTheme value={b.theme} onChange={(v) => update({ theme: v })} themes={themes} />}
          {step === 7 && (
            <StepSummary
              builderState={b}
              selectedFoodSet={selectedFoodSet}
              selectedWeddingPkg={selectedWeddingPkg}
              addonList={addonList}
              furnitureList={furnitureList}
              travelZone={travelZone}
              quote={quote}
              goToBooking={goToBooking}
            />
          )}

          {step < 7 && (
            <div className="flex justify-between items-center mt-10 pt-6 border-t border-navy/10">
              <button
                onClick={prev}
                disabled={step === 0}
                className="flex items-center gap-2 font-body text-sm text-navy/50 disabled:opacity-30"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <div className="text-right">
                <p className="font-body text-xs text-navy/40 uppercase tracking-wide">Running estimate</p>
                <p className="font-display text-2xl text-gold-deep font-semibold">
                  ₱{quote.subtotal ? quote.subtotal.toLocaleString() : (quote.foodCost + quote.addonsCost + quote.furnitureCost).toLocaleString()}
                </p>
              </div>
              <Button onClick={next}>
                Next <ArrowRight size={16} />
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Stepper({ step, setStep }) {
  return (
    <div className="flex items-center justify-between overflow-x-auto pb-2 gap-1">
      {STEP_LABELS.map((label, i) => (
        <button
          key={label}
          onClick={() => setStep(i)}
          className="flex flex-col items-center gap-2 min-w-[70px]"
        >
          <span
            className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
              i === step
                ? "bg-gold text-navy"
                : i < step
                ? "bg-navy text-gold"
                : "bg-navy/10 text-navy/40"
            }`}
          >
            {i < step ? <Check size={16} /> : i + 1}
          </span>
          <span className={`font-body text-[11px] tracking-wide ${i === step ? "text-navy" : "text-navy/40"}`}>
            {label}
          </span>
        </button>
      ))}
    </div>
  );
}

function StepEventType({ value, onChange, eventTypes }) {
  return (
    <div>
      <h3 className="font-display text-2xl text-navy font-semibold mb-6">What are we celebrating?</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {eventTypes.map((t) => (
          <button
            key={t}
            onClick={() => onChange(t)}
            className={`rounded-xl border px-5 py-4 font-body text-sm text-left transition-colors ${
              value === t ? "border-gold bg-gold-soft text-navy" : "border-navy/10 text-navy/60 hover:border-gold/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepGuests({ value, onChange, guestTiers }) {
  return (
    <div>
      <h3 className="font-display text-2xl text-navy font-semibold mb-6">How many guests?</h3>
      <div className="flex flex-wrap gap-3 mb-8">
        {guestTiers.map((g) => (
          <button
            key={g}
            onClick={() => onChange(g)}
            className={`rounded-full px-5 py-2.5 font-body text-sm border transition-colors ${
              value === g ? "border-gold bg-gold text-navy font-semibold" : "border-navy/15 text-navy/60 hover:border-gold/50"
            }`}
          >
            {g}
          </button>
        ))}
      </div>
      <label className="font-body text-sm text-navy/60">
        Exact guest count
        <input
          type="number"
          min={20}
          value={value || ""}
          onChange={(e) => onChange(Number(e.target.value))}
          className="mt-2 w-full rounded-xl border border-navy/15 px-4 py-3 font-body text-navy focus:outline-none focus:border-gold"
          placeholder="e.g. 135"
        />
      </label>
      <p className="font-body text-xs text-navy/40 mt-2">Most food sets and packages require a minimum of 100 guests.</p>
    </div>
  );
}

function StepMenu({ foodSetId, weddingPackageId, onFoodSet, onWeddingPkg, foodSets, weddingPackages }) {
  return (
    <div>
      <h3 className="font-display text-2xl text-navy font-semibold mb-1">Choose your base menu</h3>
      <p className="font-body text-sm text-navy/50 mb-6">Pick a Food Set for general events, or a Wedding Package for your reception.</p>

      <p className="font-body text-xs uppercase tracking-wide text-gold-deep font-semibold mb-3">Food Sets</p>
      <div className="grid sm:grid-cols-2 gap-3 mb-8">
        {foodSets.map((s) => (
          <button
            key={s.id}
            onClick={() => onFoodSet(s.id)}
            className={`rounded-xl border px-5 py-4 text-left transition-colors ${
              foodSetId === s.id ? "border-gold bg-gold-soft" : "border-navy/10 hover:border-gold/50"
            }`}
          >
            <div className="flex justify-between">
              <span className="font-display text-lg text-navy font-semibold">{s.name}</span>
              <span className="font-body text-gold-deep font-semibold">₱{s.pricePerPax}/pax</span>
            </div>
          </button>
        ))}
      </div>

      <p className="font-body text-xs uppercase tracking-wide text-gold-deep font-semibold mb-3">Wedding Packages</p>
      <div className="grid sm:grid-cols-3 gap-3">
        {weddingPackages.map((p) => (
          <button
            key={p.id}
            onClick={() => onWeddingPkg(p.id)}
            className={`rounded-xl border px-5 py-4 text-left transition-colors ${
              weddingPackageId === p.id ? "border-gold bg-gold-soft" : "border-navy/10 hover:border-gold/50"
            }`}
          >
            <span className="font-display text-lg text-navy font-semibold block">{p.name}</span>
            <span className="font-body text-gold-deep font-semibold">₱{p.price.toLocaleString()}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function QtyControl({ qty, onDec, onInc }) {
  return (
    <div className="flex items-center gap-3">
      <button onClick={onDec} className="h-7 w-7 rounded-full border border-navy/20 flex items-center justify-center text-navy/60">
        <Minus size={13} />
      </button>
      <span className="font-body text-sm w-5 text-center">{qty}</span>
      <button onClick={onInc} className="h-7 w-7 rounded-full border border-navy/20 flex items-center justify-center text-navy/60">
        <Plus size={13} />
      </button>
    </div>
  );
}

function StepAddons({ addons, onChange, addonCategories }) {
  const setQty = (id, qty) => {
    const next = { ...addons };
    if (qty <= 0) delete next[id];
    else next[id] = qty;
    onChange(next);
  };
  return (
    <div>
      <h3 className="font-display text-2xl text-navy font-semibold mb-6">Add stations, styling & program add-ons</h3>
      <div className="space-y-8">
        {addonCategories.map((cat) => (
          <div key={cat.category}>
            <p className="font-body text-xs uppercase tracking-wide text-gold-deep font-semibold mb-3">
              {cat.category}
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {cat.items.map((item) => {
                const qty = addons[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border px-4 py-3 flex items-center justify-between ${
                      qty ? "border-gold bg-gold-soft" : "border-navy/10"
                    }`}
                  >
                    <div>
                      <p className="font-body text-sm text-navy">{item.name}</p>
                      <p className="font-body text-xs text-navy/40">
                        ₱{item.price.toLocaleString()} {item.unit}
                      </p>
                    </div>
                    <QtyControl qty={qty} onDec={() => setQty(item.id, qty - 1)} onInc={() => setQty(item.id, qty + 1)} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepVenue({ venueType, travelZoneId, onVenue, onZone, travelZones }) {
  return (
    <div>
      <h3 className="font-display text-2xl text-navy font-semibold mb-6">Where's the celebration?</h3>
      <p className="font-body text-xs uppercase tracking-wide text-gold-deep font-semibold mb-3">Venue Type</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {venueTypes.map((v) => (
          <button
            key={v}
            onClick={() => onVenue(v)}
            className={`rounded-xl border px-4 py-3 font-body text-sm transition-colors ${
              venueType === v ? "border-gold bg-gold-soft text-navy" : "border-navy/10 text-navy/60 hover:border-gold/50"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <p className="font-body text-xs uppercase tracking-wide text-gold-deep font-semibold mb-3">
        Distance from Banna
      </p>
      <div className="space-y-3">
        {travelZones.map((z) => (
          <button
            key={z.id}
            onClick={() => onZone(z.id)}
            className={`w-full flex items-center justify-between rounded-xl border px-5 py-4 text-left transition-colors ${
              travelZoneId === z.id ? "border-gold bg-gold-soft" : "border-navy/10 hover:border-gold/50"
            }`}
          >
            <div>
              <p className="font-body text-sm text-navy">{z.label}</p>
              <p className="font-body text-xs text-navy/40">{z.kmHint}</p>
            </div>
            <span className="font-body text-sm font-semibold text-gold-deep">
              {z.fee ? `+₱${z.fee.toLocaleString()}` : "Free"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function StepFurniture({ furniture, onChange, furnitureOptions }) {
  const setQty = (id, qty) => {
    const next = { ...furniture };
    if (qty <= 0) delete next[id];
    else next[id] = qty;
    onChange(next);
  };
  return (
    <div>
      <h3 className="font-display text-2xl text-navy font-semibold mb-2">Extra furniture</h3>
      <p className="font-body text-sm text-navy/50 mb-6">
        Standard packages already include base tables and chairs — add extras here if you need more.
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        {furnitureOptions.map((item) => {
          const qty = furniture[item.id] || 0;
          return (
            <div
              key={item.id}
              className={`rounded-xl border px-4 py-3 flex items-center justify-between ${
                qty ? "border-gold bg-gold-soft" : "border-navy/10"
              }`}
            >
              <div>
                <p className="font-body text-sm text-navy">{item.name}</p>
                <p className="font-body text-xs text-navy/40">
                  ₱{item.price.toLocaleString()} {item.unit}
                </p>
              </div>
              <QtyControl qty={qty} onDec={() => setQty(item.id, qty - 1)} onInc={() => setQty(item.id, qty + 1)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StepTheme({ value, onChange, themes }) {
  return (
    <div>
      <h3 className="font-display text-2xl text-navy font-semibold mb-6">Pick a styling theme</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {themes.map((t) => (
          <button
            key={t}
            onClick={() => onChange(t)}
            className={`rounded-xl border px-4 py-4 font-body text-sm transition-colors ${
              value === t ? "border-gold bg-gold-soft text-navy" : "border-navy/10 text-navy/60 hover:border-gold/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepSummary({ builderState, selectedFoodSet, selectedWeddingPkg, addonList, furnitureList, travelZone, quote, goToBooking }) {
  return (
    <div>
      <h3 className="font-display text-2xl text-navy font-semibold mb-6">Your estimate</h3>

      <div className="grid sm:grid-cols-2 gap-4 mb-8 font-body text-sm">
        <SummaryRow label="Event Type" value={builderState.eventType || "—"} />
        <SummaryRow label="Guest Count" value={builderState.guestCount || "—"} />
        <SummaryRow
          label="Base Menu"
          value={selectedFoodSet ? selectedFoodSet.name : selectedWeddingPkg ? `Wedding ${selectedWeddingPkg.name}` : "—"}
        />
        <SummaryRow label="Venue" value={builderState.venueType || "—"} />
        <SummaryRow label="Distance" value={travelZone.label} />
        <SummaryRow label="Theme" value={builderState.theme || "—"} />
      </div>

      {addonList.length > 0 && (
        <div className="mb-6">
          <p className="font-body text-xs uppercase tracking-wide text-gold-deep font-semibold mb-2">Add-ons</p>
          <ul className="font-body text-sm text-navy/70 space-y-1">
            {addonList.map((a) => (
              <li key={a.id} className="flex justify-between">
                <span>
                  {a.name} {a.qty > 1 ? `× ${a.qty}` : ""}
                </span>
                <span>₱{(a.price * a.qty).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {furnitureList.length > 0 && (
        <div className="mb-6">
          <p className="font-body text-xs uppercase tracking-wide text-gold-deep font-semibold mb-2">Furniture</p>
          <ul className="font-body text-sm text-navy/70 space-y-1">
            {furnitureList.map((f) => (
              <li key={f.id} className="flex justify-between">
                <span>
                  {f.name} × {f.qty}
                </span>
                <span>₱{(f.price * f.qty).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-t border-navy/10 pt-5 space-y-2 font-body text-sm">
        <div className="flex justify-between text-navy/60">
          <span>{selectedWeddingPkg ? "Package price" : "Food cost"}</span>
          <span>₱{quote.foodCost.toLocaleString()}</span>
        </div>
        {quote.addonsCost > 0 && (
          <div className="flex justify-between text-navy/60">
            <span>Add-ons</span>
            <span>₱{quote.addonsCost.toLocaleString()}</span>
          </div>
        )}
        {quote.furnitureCost > 0 && (
          <div className="flex justify-between text-navy/60">
            <span>Furniture</span>
            <span>₱{quote.furnitureCost.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between text-navy/60">
          <span>Service charge (5%)</span>
          <span>₱{quote.serviceCharge.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-navy/60">
          <span>Travel fee</span>
          <span>{quote.travelFee ? `₱${quote.travelFee.toLocaleString()}` : "Free"}</span>
        </div>
        <div className="flex justify-between text-navy font-semibold text-lg pt-2 border-t border-navy/10">
          <span>Estimated Total</span>
          <span className="text-gold-deep">₱{quote.subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-navy/50 text-xs">
          <span>Reservation fee (30%) to confirm</span>
          <span>₱{quote.reservationFee.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-navy/50 text-xs">
          <span>Remaining balance</span>
          <span>₱{quote.balance.toLocaleString()}</span>
        </div>
      </div>

      <Button className="w-full mt-8" onClick={() => goToBooking(quote)}>
        Continue to Booking <ArrowRight size={16} className="inline ml-1" />
      </Button>
      <p className="font-body text-xs text-navy/40 text-center mt-3">
        This is an estimate. Final pricing is confirmed once we review your event details.
      </p>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="bg-cream rounded-xl px-4 py-3">
      <p className="text-navy/40 text-xs uppercase tracking-wide">{label}</p>
      <p className="text-navy font-medium mt-0.5">{value}</p>
    </div>
  );
}
