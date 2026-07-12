import React, { useRef, useState } from "react";
import { Printer, Send, CheckCircle2 } from "lucide-react";
import { SectionHeading, Button } from "./ui.jsx";
import AvailabilityCalendar from "./AvailabilityCalendar.jsx";
import { insertBooking, isConnected } from "../lib/db.js";
import { sendBookingInquiry, sendCustomerConfirmation, emailConfigured } from "../lib/email.js";
import { foodSets } from "../data/foodSets.js";
import { weddingPackages } from "../data/weddingPackages.js";
import { BUSINESS } from "../data/business.js";

const CONTACT_METHODS = ["Phone Call", "WhatsApp", "Messenger", "Email"];

export default function Booking({ builderState, quote }) {
  const printRef = useRef(null);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    messenger: "",
    address: "",
    event_date: "",
    event_time: "",
    venue: "",
    guest_count: builderState.guestCount || "",
    special_requests: "",
    preferred_contact: "Phone Call",
  });
  const [status, setStatus] = useState("idle"); // idle | sending | done | error

  const selectedFoodSet = foodSets.find((s) => s.id === builderState.foodSetId);
  const selectedWeddingPkg = weddingPackages.find((p) => p.id === builderState.weddingPackageId);
  const packageName = selectedFoodSet ? selectedFoodSet.name : selectedWeddingPkg ? `Wedding ${selectedWeddingPkg.name}` : "Custom / Not selected yet";

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handlePrint = () => window.print();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");

    const booking = {
      id: `bk-${Date.now()}`,
      full_name: form.full_name,
      email: form.email,
      phone: form.phone,
      messenger: form.messenger,
      address: form.address,
      event_type: builderState.eventType || "",
      event_date: form.event_date,
      event_time: form.event_time,
      venue: form.venue,
      guest_count: Number(form.guest_count) || 0,
      package_name: packageName,
      package_id: builderState.foodSetId || builderState.weddingPackageId || null,
      budget: quote?.subtotal ? `₱${quote.subtotal.toLocaleString()}` : "",
      special_requests: form.special_requests,
      preferred_contact: form.preferred_contact,
      quote_total: quote?.subtotal || null,
      reservation_fee: quote?.reservationFee || null,
      status: "pending",
      created_at: new Date().toISOString(),
    };

    let dbError = null;
    if (isConnected()) {
      const { error } = await insertBooking(booking);
      dbError = error;
    }

    let mailError = null;
    if (emailConfigured()) {
      const { error } = await sendBookingInquiry(booking);
      mailError = error;
    }
    // Customer confirmation is best-effort — a failure here shouldn't block
    // the inquiry from going through or show as an error to the customer.
    sendCustomerConfirmation(booking).catch(() => {});

    if (dbError && mailError) {
      setStatus("error");
    } else {
      setStatus("done");
    }
  };

  if (status === "done") {
    return (
      <section className="bg-cream py-24 min-h-screen">
        <div className="max-w-xl mx-auto px-5 text-center">
          <CheckCircle2 className="text-gold mx-auto mb-6" size={56} />
          <h2 className="font-display text-3xl text-navy font-semibold mb-3">
            Thank you, {form.full_name.split(" ")[0] || "there"}!
          </h2>
          <p className="font-body text-navy/60 mb-8">
            Your inquiry has been received. Glenda or a member of the GJ Refreshment team will
            reach out via {form.preferred_contact.toLowerCase()} within 24 hours to confirm
            details and your reservation fee.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={handlePrint}>
              <Printer size={16} className="inline mr-1" /> Save Quote as PDF
            </Button>
            <a href={`https://wa.me/${BUSINESS.whatsappRaw}`} target="_blank" rel="noreferrer">
              <Button>Message Us on WhatsApp</Button>
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-cream py-16 min-h-screen">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="Last Step" title="Book Your Event" align="left" />

        <div className="grid lg:grid-cols-[1.3fr,1fr] gap-10">
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-navy/10 p-8 space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Full Name" required value={form.full_name} onChange={set("full_name")} />
              <Field label="Email" type="email" required value={form.email} onChange={set("email")} />
              <Field label="Phone" required value={form.phone} onChange={set("phone")} />
              <Field label="Messenger / Facebook name" value={form.messenger} onChange={set("messenger")} />
            </div>
            <Field label="Address" value={form.address} onChange={set("address")} />

            <div className="grid sm:grid-cols-3 gap-5">
              <Field
                label="Event Date"
                type="date"
                required
                value={form.event_date}
                onChange={set("event_date")}
              />
              <Field label="Event Time" type="time" value={form.event_time} onChange={set("event_time")} />
              <Field label="Guest Count" type="number" required value={form.guest_count} onChange={set("guest_count")} />
            </div>
            <Field label="Venue / Location" required value={form.venue} onChange={set("venue")} />

            <div>
              <label className="font-body text-sm text-navy/60 block mb-2">Preferred Contact Method</label>
              <div className="flex flex-wrap gap-2">
                {CONTACT_METHODS.map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setForm((f) => ({ ...f, preferred_contact: m }))}
                    className={`rounded-full px-4 py-2 font-body text-xs border transition-colors ${
                      form.preferred_contact === m
                        ? "bg-gold text-navy border-gold font-semibold"
                        : "border-navy/15 text-navy/60"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="font-body text-sm text-navy/60 block mb-2">Special Requests</label>
              <textarea
                rows={4}
                value={form.special_requests}
                onChange={set("special_requests")}
                className="w-full rounded-xl border border-navy/15 px-4 py-3 font-body text-navy focus:outline-none focus:border-gold"
                placeholder="Allergies, theme details, dish substitutions, inspiration links…"
              />
            </div>

            <AvailabilityCalendar
              selectedDate={form.event_date}
              onSelect={(d) => setForm((f) => ({ ...f, event_date: d }))}
            />

            {status === "error" && (
              <p className="font-body text-sm text-red-500">
                Something went wrong sending your inquiry automatically. Please also message us
                directly on WhatsApp or Facebook so we don't miss your date.
              </p>
            )}

            <Button type="submit" className="w-full" disabled={status === "sending"}>
              <Send size={16} className="inline mr-1" />
              {status === "sending" ? "Sending…" : "Submit Inquiry"}
            </Button>
            <p className="font-body text-xs text-navy/40 text-center">
              Submitting doesn't charge you anything — we'll confirm details and reservation fee together.
            </p>
          </form>

          <QuoteSummaryCard
            printRef={printRef}
            builderState={builderState}
            quote={quote}
            packageName={packageName}
            form={form}
            onPrint={handlePrint}
          />
        </div>
      </div>
    </section>
  );
}

function Field({ label, required, ...props }) {
  return (
    <label className="font-body text-sm text-navy/60 block">
      {label} {required && <span className="text-gold-deep">*</span>}
      <input
        required={required}
        {...props}
        className="mt-2 w-full rounded-xl border border-navy/15 px-4 py-3 font-body text-navy focus:outline-none focus:border-gold"
      />
    </label>
  );
}

function QuoteSummaryCard({ printRef, builderState, quote, packageName, form, onPrint }) {
  return (
    <div>
      <div ref={printRef} className="print-area bg-navy text-cream rounded-3xl p-8 sticky top-24">
        <div className="flex items-center gap-3 mb-6">
          <img src="./logo.png" alt="" className="h-10 w-10" />
          <div>
            <p className="font-display text-lg">{BUSINESS.name}</p>
            <p className="font-body text-[11px] text-gold/70">{BUSINESS.address}</p>
          </div>
        </div>
        <p className="font-body text-xs uppercase tracking-[0.3em] text-gold/70 mb-1">Quotation Summary</p>
        <p className="font-display text-2xl font-semibold mb-6">{packageName}</p>

        <dl className="space-y-2 font-body text-sm text-cream/80 mb-6">
          <Row k="Event" v={builderState.eventType || "—"} />
          <Row k="Guests" v={form.guest_count || builderState.guestCount || "—"} />
          <Row k="Date" v={form.event_date || "To be confirmed"} />
          <Row k="Venue" v={form.venue || builderState.venueType || "—"} />
        </dl>

        {quote ? (
          <div className="border-t border-white/10 pt-4 space-y-2 font-body text-sm">
            <Row k="Food / package cost" v={`₱${quote.foodCost.toLocaleString()}`} />
            {quote.addonsCost > 0 && <Row k="Add-ons" v={`₱${quote.addonsCost.toLocaleString()}`} />}
            {quote.furnitureCost > 0 && <Row k="Furniture" v={`₱${quote.furnitureCost.toLocaleString()}`} />}
            <Row k="Service charge" v={`₱${quote.serviceCharge.toLocaleString()}`} />
            <Row k="Travel fee" v={quote.travelFee ? `₱${quote.travelFee.toLocaleString()}` : "Free"} />
            <div className="flex justify-between font-semibold text-lg pt-3 border-t border-white/10">
              <span>Estimated Total</span>
              <span className="text-gold">₱{quote.subtotal.toLocaleString()}</span>
            </div>
            <Row k="Reservation fee (30%)" v={`₱${quote.reservationFee.toLocaleString()}`} />
            <Row k="Balance on event day" v={`₱${quote.balance.toLocaleString()}`} />
          </div>
        ) : (
          <p className="font-body text-sm text-cream/60">
            No package selected yet — use{" "}
            <a href="#builder" className="text-gold underline">
              Build Your Event
            </a>{" "}
            for a full estimate, or submit this inquiry and we'll quote you directly.
          </p>
        )}

        <p className="font-body text-[11px] text-cream/40 mt-6">
          Valid for 15 days. Final pricing confirmed upon booking. Contact {BUSINESS.contactPerson} at{" "}
          {BUSINESS.phoneDisplay}.
        </p>
      </div>

      <button
        onClick={onPrint}
        className="no-print mt-4 w-full rounded-full border border-navy/20 text-navy py-3 font-body text-sm font-semibold flex items-center justify-center gap-2 hover:border-gold hover:text-gold-deep transition-colors"
      >
        <Printer size={16} /> Print / Save as PDF
      </button>
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex justify-between">
      <dt className="text-cream/50">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
