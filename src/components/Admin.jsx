import React, { useEffect, useState } from "react";
import { Lock, RefreshCw, CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import { Button, SectionHeading } from "./ui.jsx";
import { fetchTable, upsertRow, isConnected, getSupabaseConfig, setSupabaseConfig, clearSupabaseConfig } from "../lib/db.js";
import { emailConfigured } from "../lib/email.js";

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

function AdminDashboard() {
  const [tab, setTab] = useState("bookings");
  return (
    <section className="bg-cream min-h-screen py-16">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <SectionHeading eyebrow="Admin" title="Business Dashboard" align="left" />
        <div className="flex gap-3 mb-8">
          {[
            ["bookings", "Bookings"],
            ["setup", "Connections & Setup"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`rounded-full px-5 py-2 font-body text-sm border ${
                tab === id ? "bg-navy text-gold border-navy" : "border-navy/15 text-navy/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "bookings" ? <BookingsPanel /> : <SetupPanel />}
      </div>
    </section>
  );
}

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
      <div className="bg-white rounded-2xl border border-navy/10 p-8 text-center">
        <p className="font-body text-navy/60">
          Connect Supabase in <strong>Connections &amp; Setup</strong> to see and manage bookings here.
        </p>
      </div>
    );
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    revenue: bookings
      .filter((b) => b.status === "confirmed")
      .reduce((s, b) => s + (Number(b.quote_total) || 0), 0),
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
            ? "Connected. Bookings and availability sync live across every visitor's browser."
            : "Not connected yet — this browser is using local defaults only. Run schema.sql in your Supabase project, then paste the Project URL and anon public key below (see README)."}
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
            ? "Configured. New inquiries email the business inbox automatically."
            : "Not configured yet. Set SERVICE_ID, TEMPLATE_ID and PUBLIC_KEY in src/lib/email.js — see README for the 3-step emailjs.com setup."}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-navy/10 p-6">
        <h3 className="font-display text-lg text-navy font-semibold mb-2">Editing menus &amp; pricing</h3>
        <p className="font-body text-sm text-navy/60">
          Food Sets, Wedding Packages and add-on pricing currently live in{" "}
          <code className="bg-cream px-1.5 py-0.5 rounded">src/data/</code>. Edit those files and redeploy to
          update menus — a full in-browser content editor synced to Supabase is a natural next phase once
          the core site is live.
        </p>
      </div>
    </div>
  );
}
