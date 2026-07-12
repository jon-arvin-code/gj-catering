import React, { useEffect, useState } from "react";
import {
  Lock,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Plus,
  Trash2,
  Save,
  CalendarX,
} from "lucide-react";
import { Button, SectionHeading } from "./ui.jsx";
import {
  fetchTable,
  upsertRow,
  isConnected,
  getSupabaseConfig,
  setSupabaseConfig,
  clearSupabaseConfig,
} from "../lib/db.js";
import { emailConfigured } from "../lib/email.js";
import { useContent } from "../context/ContentContext.jsx";
import { calcStaffing } from "../data/pricing.js";

// NOTE: this is a client-side passcode for keeping the casual visitor out of
// the admin view — it is not real access control (same trust model as the
// Supabase anon key: there is no login system here by design). Anyone who
// reads the source can see it. If real access control matters later, add
// Supabase Auth.
const PASSCODE = "gjcatering1997";

export default function Admin() {
  const [unlocked, setUnlocked] = useState(sessionStorage.getItem("gj_admin_ok") === "1");
  const [input, setInput] = useState("");

  if (!unlocked) {
    return (
      <section className="bg-cream min-h-screen flex items-center justify-center py-24">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (input === PASSCODE) {
              sessionStorage.setItem("gj_admin_ok", "1");
              setUnlocked(true);
            }
          }}
          className="bg-white rounded-2xl border border-navy/10 p-8 w-full max-w-sm text-center"
        >
          <Lock className="mx-auto text-gold mb-4" size={28} />
          <h2 className="font-display text-2xl text-navy font-semibold mb-4">Admin Access</h2>
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Passcode"
            className="w-full rounded-xl border border-navy/15 px-4 py-3 font-body text-navy mb-4 focus:outline-none focus:border-gold"
          />
          <Button type="submit" className="w-full">
            Enter
          </Button>
        </form>
      </section>
    );
  }

  return <AdminDashboard />;
}

const TABS = [
  ["bookings", "Bookings"],
  ["food-sets", "Food Sets"],
  ["weddings", "Wedding Packages"],
  ["pricing", "Pricing & Add-ons"],
  ["staffing", "Staffing & Availability"],
  ["setup", "Connections & Setup"],
];

function AdminDashboard() {
  const [tab, setTab] = useState("bookings");
  const { connected } = useContent();
  return (
    <section className="bg-cream min-h-screen py-16">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="Admin" title="Business Dashboard" align="left" />

        {!connected && (
          <div className="bg-gold-soft border border-gold/30 rounded-xl px-5 py-3 mb-6 font-body text-sm text-gold-deep">
            Not connected to Supabase — changes below only preview in this browser tab and won't
            be saved. Connect in <strong>Connections &amp; Setup</strong> first.
          </div>
        )}

        <div className="flex gap-2 mb-8 flex-wrap">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 font-body text-sm border ${
                tab === id ? "bg-navy text-gold border-navy" : "border-navy/15 text-navy/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "bookings" && <BookingsPanel />}
        {tab === "food-sets" && <FoodSetsPanel />}
        {tab === "weddings" && <WeddingPackagesPanel />}
        {tab === "pricing" && <PricingPanel />}
        {tab === "staffing" && <StaffingPanel />}
        {tab === "setup" && <SetupPanel />}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Bookings                                                                */
/* ---------------------------------------------------------------------- */

function BookingsPanel() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const data = await fetchTable("bookings", []);
    setBookings(data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (booking, status) => {
    await upsertRow("bookings", { ...booking, status });
    load();
  };

  if (!isConnected()) {
    return (
      <Notice>
        Connect Supabase in <strong>Connections &amp; Setup</strong> to see and manage bookings here.
      </Notice>
    );
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    revenue: bookings.filter((b) => b.status === "confirmed").reduce((s, b) => s + (Number(b.quote_total) || 0), 0),
  };

  return (
    <div>
      <div className="grid sm:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Inquiries" value={stats.total} />
        <StatCard label="Pending" value={stats.pending} />
        <StatCard label="Confirmed" value={stats.confirmed} />
        <StatCard label="Confirmed Revenue" value={`₱${stats.revenue.toLocaleString()}`} />
      </div>

      <div className="flex justify-end mb-3">
        <button onClick={load} className="flex items-center gap-2 font-body text-xs text-navy/50 hover:text-gold-deep">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-navy/10 overflow-x-auto">
        <table className="w-full text-left font-body text-sm min-w-[800px]">
          <thead>
            <tr className="bg-navy text-cream">
              {["Name", "Event Date", "Package", "Guests", "Total", "Status", "Contact", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-navy/40">
                  Loading…
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-navy/40">
                  No inquiries yet.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id} className="border-t border-navy/5">
                  <td className="px-4 py-3">{b.full_name}</td>
                  <td className="px-4 py-3">{b.event_date}</td>
                  <td className="px-4 py-3">{b.package_name}</td>
                  <td className="px-4 py-3">{b.guest_count}</td>
                  <td className="px-4 py-3">{b.quote_total ? `₱${Number(b.quote_total).toLocaleString()}` : "—"}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={b.status} />
                  </td>
                  <td className="px-4 py-3">
                    {b.phone}
                    <br />
                    <span className="text-navy/40">{b.email}</span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={b.status}
                      onChange={(e) => updateStatus(b, e.target.value)}
                      className="rounded-lg border border-navy/15 text-xs px-2 py-1"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    pending: "bg-gold-soft text-gold-deep",
    confirmed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-500",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${map[status] || map.pending}`}>
      {status || "pending"}
    </span>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-2xl border border-navy/10 p-5">
      <p className="font-body text-xs text-navy/40 uppercase tracking-wide">{label}</p>
      <p className="font-display text-2xl text-navy font-semibold mt-1">{value}</p>
    </div>
  );
}

function Notice({ children }) {
  return (
    <div className="bg-white rounded-2xl border border-navy/10 p-8 text-center">
      <p className="font-body text-navy/60">{children}</p>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Shared editing primitives                                              */
/* ---------------------------------------------------------------------- */

function TextField({ label, value, onChange, type = "text", className = "" }) {
  return (
    <label className={`font-body text-xs text-navy/50 block ${className}`}>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(type === "number" ? Number(e.target.value) : e.target.value)}
        className="mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-sm text-navy focus:outline-none focus:border-gold"
      />
    </label>
  );
}

// Simple newline-separated list editor — friendlier for a non-technical
// owner than raw JSON, while still mapping cleanly to the string[] fields
// used throughout the app (mains, sides, inclusions, etc.)
function ListField({ label, items, onChange }) {
  const [text, setText] = useState((items || []).join("\n"));
  useEffect(() => setText((items || []).join("\n")), [items]);
  return (
    <label className="font-body text-xs text-navy/50 block">
      {label} <span className="text-navy/30">(one per line)</span>
      <textarea
        rows={Math.max(3, (items || []).length + 1)}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean));
        }}
        className="mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-sm text-navy focus:outline-none focus:border-gold"
      />
    </label>
  );
}

/* ---------------------------------------------------------------------- */
/* Food Sets                                                               */
/* ---------------------------------------------------------------------- */

function FoodSetsPanel() {
  const { foodSets, saveFoodSet, deleteFoodSet } = useContent();

  const addNew = () => {
    const n = foodSets.length + 1;
    saveFoodSet({
      id: `set-${Date.now()}`,
      name: `Set ${n}`,
      pricePerPax: 200,
      minPax: 100,
      mains: ["Steamed Rice"],
      sides: [],
      soup: [],
      desserts: [],
      drinks: [],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="font-body text-sm text-navy/50">{foodSets.length} food sets</p>
        <Button variant="outline" onClick={addNew}>
          <Plus size={16} className="inline mr-1" /> New Food Set
        </Button>
      </div>
      {foodSets.map((set) => (
        <FoodSetEditor key={set.id} set={set} onSave={saveFoodSet} onDelete={deleteFoodSet} />
      ))}
    </div>
  );
}

function FoodSetEditor({ set, onSave, onDelete }) {
  const [draft, setDraft] = useState(set);
  const [dirty, setDirty] = useState(false);
  const patch = (p) => {
    setDraft((d) => ({ ...d, ...p }));
    setDirty(true);
  };

  return (
    <div className="bg-white rounded-2xl border border-navy/10 p-6">
      <div className="grid sm:grid-cols-3 gap-4 mb-4">
        <TextField label="Name" value={draft.name} onChange={(v) => patch({ name: v })} />
        <TextField label="Price / pax (₱)" type="number" value={draft.pricePerPax} onChange={(v) => patch({ pricePerPax: v })} />
        <TextField label="Minimum pax" type="number" value={draft.minPax} onChange={(v) => patch({ minPax: v })} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <ListField label="Mains" items={draft.mains} onChange={(v) => patch({ mains: v })} />
        <ListField label="Sides" items={draft.sides} onChange={(v) => patch({ sides: v })} />
        <ListField label="Soup" items={draft.soup} onChange={(v) => patch({ soup: v })} />
        <ListField label="Desserts" items={draft.desserts} onChange={(v) => patch({ desserts: v })} />
        <ListField label="Drinks" items={draft.drinks} onChange={(v) => patch({ drinks: v })} />
      </div>
      <div className="flex justify-between items-center mt-5 pt-4 border-t border-navy/5">
        <button
          onClick={() => onDelete(set.id)}
          className="flex items-center gap-1.5 font-body text-xs text-red-400 hover:text-red-600"
        >
          <Trash2 size={14} /> Delete
        </button>
        <Button
          onClick={() => {
            onSave(draft);
            setDirty(false);
          }}
          disabled={!dirty}
        >
          <Save size={15} className="inline mr-1" /> {dirty ? "Save Changes" : "Saved"}
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Wedding Packages                                                        */
/* ---------------------------------------------------------------------- */

function WeddingPackagesPanel() {
  const { weddingPackages, saveWeddingPackage, deleteWeddingPackage } = useContent();

  const addNew = () => {
    saveWeddingPackage({
      id: `wedding-${Date.now()}`,
      name: `Package ${String.fromCharCode(65 + weddingPackages.length)}`,
      price: 40000,
      minPax: 100,
      freePax: 10,
      mains: ["Steamed Rice"],
      appetizers: [],
      soup: [],
      desserts: [],
      welcomeDrinks: [],
      inclusions: ["6 waiters", "Food lamps and complete catering set-up"],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="font-body text-sm text-navy/50">{weddingPackages.length} wedding packages</p>
        <Button variant="outline" onClick={addNew}>
          <Plus size={16} className="inline mr-1" /> New Package
        </Button>
      </div>
      {weddingPackages.map((pkg) => (
        <WeddingPackageEditor key={pkg.id} pkg={pkg} onSave={saveWeddingPackage} onDelete={deleteWeddingPackage} />
      ))}
    </div>
  );
}

function WeddingPackageEditor({ pkg, onSave, onDelete }) {
  const [draft, setDraft] = useState(pkg);
  const [dirty, setDirty] = useState(false);
  const patch = (p) => {
    setDraft((d) => ({ ...d, ...p }));
    setDirty(true);
  };

  return (
    <div className="bg-white rounded-2xl border border-navy/10 p-6">
      <div className="grid sm:grid-cols-4 gap-4 mb-4">
        <TextField label="Name" value={draft.name} onChange={(v) => patch({ name: v })} />
        <TextField label="Price (₱)" type="number" value={draft.price} onChange={(v) => patch({ price: v })} />
        <TextField label="Minimum pax" type="number" value={draft.minPax} onChange={(v) => patch({ minPax: v })} />
        <TextField label="Free pax" type="number" value={draft.freePax} onChange={(v) => patch({ freePax: v })} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <ListField label="Mains" items={draft.mains} onChange={(v) => patch({ mains: v })} />
        <ListField label="Appetizers" items={draft.appetizers} onChange={(v) => patch({ appetizers: v })} />
        <ListField label="Soup" items={draft.soup} onChange={(v) => patch({ soup: v })} />
        <ListField label="Desserts" items={draft.desserts} onChange={(v) => patch({ desserts: v })} />
        <ListField label="Welcome Drinks" items={draft.welcomeDrinks} onChange={(v) => patch({ welcomeDrinks: v })} />
        <ListField label="Inclusions" items={draft.inclusions} onChange={(v) => patch({ inclusions: v })} />
      </div>
      <div className="flex justify-between items-center mt-5 pt-4 border-t border-navy/5">
        <button
          onClick={() => onDelete(pkg.id)}
          className="flex items-center gap-1.5 font-body text-xs text-red-400 hover:text-red-600"
        >
          <Trash2 size={14} /> Delete
        </button>
        <Button
          onClick={() => {
            onSave(draft);
            setDirty(false);
          }}
          disabled={!dirty}
        >
          <Save size={15} className="inline mr-1" /> {dirty ? "Save Changes" : "Saved"}
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Pricing & Add-ons                                                       */
/* ---------------------------------------------------------------------- */

function PricingPanel() {
  const { pricingItems, savePricingItem, deletePricingItem, settings, saveSetting } = useContent();
  const [rates, setRates] = useState(settings.rates || { serviceChargeRate: 0.05, reservationFeeRate: 0.3 });
  const [zones, setZones] = useState(settings.travel_zones || []);

  useEffect(() => setRates(settings.rates || { serviceChargeRate: 0.05, reservationFeeRate: 0.3 }), [settings.rates]);
  useEffect(() => setZones(settings.travel_zones || []), [settings.travel_zones]);

  const addItem = () =>
    savePricingItem({
      id: `item-${Date.now()}`,
      type: "addon",
      category: "General",
      name: "New Add-on",
      price: 1000,
      unit: "flat",
    });

  const addZone = () => {
    const next = [...zones, { id: `zone-${Date.now()}`, label: "New Zone", fee: 0, kmHint: "" }];
    setZones(next);
    saveSetting("travel_zones", next);
  };
  const updateZone = (id, patch) => {
    const next = zones.map((z) => (z.id === id ? { ...z, ...patch } : z));
    setZones(next);
  };
  const removeZone = (id) => {
    const next = zones.filter((z) => z.id !== id);
    setZones(next);
    saveSetting("travel_zones", next);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <h3 className="font-display text-lg text-navy font-semibold mb-4">Rates</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField
            label="Service charge (%)"
            type="number"
            value={Math.round(rates.serviceChargeRate * 100)}
            onChange={(v) => setRates((r) => ({ ...r, serviceChargeRate: v / 100 }))}
          />
          <TextField
            label="Reservation fee (%)"
            type="number"
            value={Math.round(rates.reservationFeeRate * 100)}
            onChange={(v) => setRates((r) => ({ ...r, reservationFeeRate: v / 100 }))}
          />
        </div>
        <Button className="mt-4" onClick={() => saveSetting("rates", rates)}>
          <Save size={15} className="inline mr-1" /> Save Rates
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display text-lg text-navy font-semibold">Add-ons &amp; Furniture</h3>
          <Button variant="outline" onClick={addItem}>
            <Plus size={16} className="inline mr-1" /> New Item
          </Button>
        </div>
        <div className="space-y-3">
          {pricingItems.map((item) => (
            <PricingItemRow key={item.id} item={item} onSave={savePricingItem} onDelete={deletePricingItem} />
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display text-lg text-navy font-semibold">Travel Zones</h3>
          <Button variant="outline" onClick={addZone}>
            <Plus size={16} className="inline mr-1" /> New Zone
          </Button>
        </div>
        <div className="space-y-3">
          {zones.map((z) => (
            <div key={z.id} className="grid sm:grid-cols-[2fr,1fr,1fr,auto] gap-3 items-end border border-navy/10 rounded-xl p-4">
              <TextField label="Label" value={z.label} onChange={(v) => updateZone(z.id, { label: v })} />
              <TextField label="Fee (₱)" type="number" value={z.fee} onChange={(v) => updateZone(z.id, { fee: v })} />
              <TextField label="Distance hint" value={z.kmHint} onChange={(v) => updateZone(z.id, { kmHint: v })} />
              <button onClick={() => removeZone(z.id)} className="text-red-400 hover:text-red-600 mb-2">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <Button className="mt-4" variant="outline" onClick={() => saveSetting("travel_zones", zones)}>
          <Save size={15} className="inline mr-1" /> Save Zones
        </Button>
      </div>
    </div>
  );
}

function PricingItemRow({ item, onSave, onDelete }) {
  const [draft, setDraft] = useState(item);
  const [dirty, setDirty] = useState(false);
  const patch = (p) => {
    setDraft((d) => ({ ...d, ...p }));
    setDirty(true);
  };
  return (
    <div className="grid sm:grid-cols-[1fr,1fr,1fr,1fr,auto,auto] gap-3 items-end border border-navy/10 rounded-xl p-4">
      <TextField label="Name" value={draft.name} onChange={(v) => patch({ name: v })} />
      <TextField label="Category" value={draft.category} onChange={(v) => patch({ category: v })} />
      <TextField label="Price (₱)" type="number" value={draft.price} onChange={(v) => patch({ price: v })} />
      <label className="font-body text-xs text-navy/50 block">
        Type
        <select
          value={draft.type}
          onChange={(e) => patch({ type: e.target.value })}
          className="mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-sm text-navy"
        >
          <option value="addon">Add-on</option>
          <option value="furniture">Furniture</option>
        </select>
      </label>
      <button
        onClick={() => {
          onSave(draft);
          setDirty(false);
        }}
        disabled={!dirty}
        className="h-9 w-9 rounded-lg bg-gold text-navy flex items-center justify-center disabled:opacity-30"
      >
        <Save size={15} />
      </button>
      <button onClick={() => onDelete(item.id)} className="h-9 w-9 rounded-lg text-red-400 hover:text-red-600 flex items-center justify-center">
        <Trash2 size={16} />
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Staffing & Availability                                                 */
/* ---------------------------------------------------------------------- */

function StaffingPanel() {
  const { settings, saveSetting, blockedDates, addBlockedDate, removeBlockedDate } = useContent();
  const [rules, setRules] = useState(
    settings.staffing_rules || { baseWaiters: 6, guestsPerWaiter: 25, baseCooks: 2, guestsPerCook: 75, notes: "" }
  );
  const [newDate, setNewDate] = useState("");
  const [newReason, setNewReason] = useState("");

  useEffect(() => {
    if (settings.staffing_rules) setRules(settings.staffing_rules);
  }, [settings.staffing_rules]);

  const preview150 = calcStaffing(150, rules);
  const preview300 = calcStaffing(300, rules);

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <h3 className="font-display text-lg text-navy font-semibold mb-2">Staffing Rules</h3>
        <p className="font-body text-sm text-navy/50 mb-5">
          Used to estimate crew size for a given guest count across the site (informational — final
          staffing is still confirmed by the team per event).
        </p>
        <div className="grid sm:grid-cols-2 gap-4 mb-5">
          <TextField
            label="Base waiters (up to 150 guests)"
            type="number"
            value={rules.baseWaiters}
            onChange={(v) => setRules((r) => ({ ...r, baseWaiters: v }))}
          />
          <TextField
            label="Extra waiter per N guests beyond 150"
            type="number"
            value={rules.guestsPerWaiter}
            onChange={(v) => setRules((r) => ({ ...r, guestsPerWaiter: v }))}
          />
          <TextField
            label="Base cooks"
            type="number"
            value={rules.baseCooks}
            onChange={(v) => setRules((r) => ({ ...r, baseCooks: v }))}
          />
          <TextField
            label="Guests per cook"
            type="number"
            value={rules.guestsPerCook}
            onChange={(v) => setRules((r) => ({ ...r, guestsPerCook: v }))}
          />
        </div>
        <label className="font-body text-xs text-navy/50 block mb-5">
          Internal notes
          <textarea
            rows={2}
            value={rules.notes}
            onChange={(e) => setRules((r) => ({ ...r, notes: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-navy/15 px-3 py-2 text-sm text-navy"
          />
        </label>
        <div className="flex items-center gap-6 mb-5 font-body text-xs text-navy/50">
          <span>Preview @150 guests: <strong className="text-navy">{preview150.waiters} waiters, {preview150.cooks} cooks</strong></span>
          <span>Preview @300 guests: <strong className="text-navy">{preview300.waiters} waiters, {preview300.cooks} cooks</strong></span>
        </div>
        <Button onClick={() => saveSetting("staffing_rules", rules)}>
          <Save size={15} className="inline mr-1" /> Save Staffing Rules
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <h3 className="font-display text-lg text-navy font-semibold mb-2">Blocked Dates</h3>
        <p className="font-body text-sm text-navy/50 mb-5">
          Block a date manually (holiday, fully booked, unavailable) — this shows as reserved on
          the site's availability calendar even without a booking record.
        </p>
        <div className="grid sm:grid-cols-[1fr,2fr,auto] gap-3 mb-5">
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="rounded-lg border border-navy/15 px-3 py-2 text-sm text-navy"
          />
          <input
            type="text"
            placeholder="Reason (optional)"
            value={newReason}
            onChange={(e) => setNewReason(e.target.value)}
            className="rounded-lg border border-navy/15 px-3 py-2 text-sm text-navy"
          />
          <Button
            variant="outline"
            disabled={!newDate}
            onClick={() => {
              addBlockedDate(newDate, newReason);
              setNewDate("");
              setNewReason("");
            }}
          >
            <CalendarX size={15} className="inline mr-1" /> Block
          </Button>
        </div>
        <div className="space-y-2">
          {blockedDates.length === 0 && <p className="font-body text-sm text-navy/40">No manually blocked dates.</p>}
          {blockedDates
            .sort((a, b) => a.id.localeCompare(b.id))
            .map((d) => (
              <div key={d.id} className="flex items-center justify-between border border-navy/10 rounded-lg px-4 py-2.5">
                <div>
                  <span className="font-body text-sm text-navy font-medium">{d.id}</span>
                  {d.reason && <span className="font-body text-xs text-navy/40 ml-2">— {d.reason}</span>}
                </div>
                <button onClick={() => removeBlockedDate(d.id)} className="text-red-400 hover:text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Setup                                                                   */
/* ---------------------------------------------------------------------- */

function SetupPanel() {
  const cfg = getSupabaseConfig();
  const [url, setUrl] = useState(cfg.url.includes("YOUR-PROJECT-REF") ? "" : cfg.url);
  const [key, setKey] = useState(cfg.key.includes("YOUR-SUPABASE") ? "" : cfg.key);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <div className="flex items-center gap-2 mb-3">
          {isConnected() ? (
            <CheckCircle2 className="text-green-500" size={20} />
          ) : (
            <XCircle className="text-red-400" size={20} />
          )}
          <h3 className="font-display text-lg text-navy font-semibold">Supabase Database</h3>
        </div>
        <p className="font-body text-sm text-navy/60 mb-4">
          {isConnected()
            ? "Connected. Bookings, menus, pricing and availability sync live across every visitor's browser."
            : "Not connected yet — this browser is using local defaults only. Run schema.sql in your Supabase project, then paste the Project URL and anon public key below."}
        </p>
        <div className="grid sm:grid-cols-2 gap-3 mb-3">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://xxxx.supabase.co"
            className="rounded-xl border border-navy/15 px-4 py-2.5 font-body text-sm"
          />
          <input
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="anon public key"
            className="rounded-xl border border-navy/15 px-4 py-2.5 font-body text-sm"
          />
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setSupabaseConfig(url, key)} disabled={!url || !key}>
            Save &amp; Reconnect
          </Button>
          {isConnected() && (
            <Button variant="outline" onClick={clearSupabaseConfig}>
              Disconnect
            </Button>
          )}
        </div>
        <a
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-body text-xs text-navy/40 hover:text-gold-deep mt-3"
        >
          Open Supabase Dashboard <ExternalLink size={12} />
        </a>
      </div>

      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <div className="flex items-center gap-2 mb-3">
          {emailConfigured() ? (
            <CheckCircle2 className="text-green-500" size={20} />
          ) : (
            <XCircle className="text-red-400" size={20} />
          )}
          <h3 className="font-display text-lg text-navy font-semibold">EmailJS Notifications</h3>
        </div>
        <p className="font-body text-sm text-navy/60">
          {emailConfigured()
            ? "Configured. New inquiries email the business inbox automatically, and customers receive a branded confirmation — both share the one EmailJS template (free plan allows 2, this project only needs 1)."
            : "Not configured yet. Set SERVICE_ID, TEMPLATE_ID and PUBLIC_KEY in src/lib/email.js using the template from email-templates/shared-template.html — see README."}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <h3 className="font-display text-lg text-navy font-semibold mb-2">What's editable here now</h3>
        <p className="font-body text-sm text-navy/60">
          Food Sets, Wedding Packages, add-on &amp; furniture pricing, service/reservation rates,
          travel zones, staffing rules, and manually blocked dates are all editable from this
          dashboard and sync to Supabase automatically once connected — no code changes or
          redeploys needed for content updates going forward.
        </p>
      </div>
    </div>
  );
}
