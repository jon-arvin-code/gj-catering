import emailjs from "@emailjs/browser";

// ---------------------------------------------------------------------------
// Fill these in after setting up emailjs.com (free tier):
// 1. Add Gmail as an "Email Service" -> note the Service ID
// 2. Create an HTML template with {{variable}} placeholders (see README for
//    a suggested template) -> note the Template ID
//    Set the template's "To Email" field to {{to_email}}
// 3. Account > General -> copy the Public Key
// All three values are safe to ship client-side (same trust model as the
// Supabase anon key).
// ---------------------------------------------------------------------------
const SERVICE_ID = "YOUR_EMAILJS_SERVICE_ID";
const TEMPLATE_ID = "YOUR_EMAILJS_TEMPLATE_ID";
const PUBLIC_KEY = "YOUR_EMAILJS_PUBLIC_KEY";

const OWNER_EMAIL = "gjrefreshmentcatering@gmail.com"; // update to Glenda's actual inbox

export function emailConfigured() {
  return (
    SERVICE_ID !== "YOUR_EMAILJS_SERVICE_ID" &&
    TEMPLATE_ID !== "YOUR_EMAILJS_TEMPLATE_ID" &&
    PUBLIC_KEY !== "YOUR_EMAILJS_PUBLIC_KEY"
  );
}

export async function sendBookingInquiry(booking, quoteSummaryHtml) {
  if (!emailConfigured()) return { error: "not_configured" };

  const params = {
    to_email: OWNER_EMAIL,
    customer_name: booking.full_name,
    customer_email: booking.email,
    customer_phone: booking.phone,
    event_type: booking.event_type || "",
    event_date: booking.event_date,
    event_time: booking.event_time || "",
    venue: booking.venue,
    guest_count: booking.guest_count,
    package_name: booking.package_name || "Custom package",
    budget: booking.budget || "Not specified",
    special_requests: booking.special_requests || "None",
    quote_total: booking.quote_total ? `₱${Number(booking.quote_total).toLocaleString()}` : "To be confirmed",
    quote_summary_html: quoteSummaryHtml || "",
  };

  try {
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, params, { publicKey: PUBLIC_KEY });
    return { error: null };
  } catch (err) {
    console.error("sendBookingInquiry", err);
    return { error: err };
  }
}
