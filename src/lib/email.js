import emailjs from "@emailjs/browser";

// ---------------------------------------------------------------------------
// EmailJS free plan allows only 2 templates total, so this project uses just
// ONE shared template (see email-templates/shared-template.html) for both
// the owner notification and the customer confirmation. The parts that
// differ between the two emails are built as an HTML string right here in
// code and passed in as a single `body_html` variable — the template itself
// is just a static branded header/footer shell around that variable.
//
// Fill these in after setting up emailjs.com:
// 1. Add Gmail as an "Email Service" -> note the Service ID
// 2. Create ONE template from email-templates/shared-template.html
//    (paste it in via the Code Editor view, not the visual block editor,
//    so the {{{body_html}}} triple-brace variable isn't reformatted)
//    Set the template's "To Email" field to {{to_email}}
// 3. Account > General -> copy the Public Key
// All three values are safe to ship client-side (same trust model as the
// Supabase anon key).
// ---------------------------------------------------------------------------
const SERVICE_ID = "service_ghq6fc5";
const TEMPLATE_ID = "template_o2q61xt";
const PUBLIC_KEY = "icsVBumhTno8b_rXC";

const OWNER_EMAIL = "rinen.johnarvin1409@gmail.com"; // update to Glenda's actual inbox
const BUSINESS_PHONE = "0999-880-2050";

export function emailConfigured() {
  return (
    SERVICE_ID !== "YOUR_EMAILJS_SERVICE_ID" &&
    TEMPLATE_ID !== "YOUR_EMAILJS_TEMPLATE_ID" &&
    PUBLIC_KEY !== "YOUR_EMAILJS_PUBLIC_KEY"
  );
}
// Kept as a separate export so Admin's status panel can still show a single
// "EmailJS configured" indicator — both emails now share one config.
export const customerEmailConfigured = emailConfigured;

async function send(toEmail, heading, bodyHtml) {
  if (!emailConfigured()) return { error: "not_configured" };
  try {
    await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      { to_email: toEmail, heading, body_html: bodyHtml },
      { publicKey: PUBLIC_KEY }
    );
    return { error: null };
  } catch (err) {
    console.error("email send", err);
    return { error: err };
  }
}

// ---------------------------------------------------------------------------
// Small HTML helpers, shared by both email bodies below
// ---------------------------------------------------------------------------
const row = (label, value, { bold = false, big = false } = {}) => `
  <tr>
    <td style="padding: 8px 0; color:#7A7160; border-top:1px solid #E3D9C2; font-family: Arial, Helvetica, sans-serif; font-size:14px;${
      bold ? " font-weight:bold; color:#101A2E;" : ""
    }">${label}</td>
    <td style="padding: 8px 0; text-align:right; border-top:1px solid #E3D9C2; font-family: Arial, Helvetica, sans-serif; font-weight:bold; color:${
      big ? "#9C7A3C" : "#1C2333"
    }; font-size:${big ? "18px" : "14px"};">${value}</td>
  </tr>`;

const card = (titleHtml, innerHtml) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4E9D3; border-radius:14px; margin-top:8px;">
    <tr><td style="padding:24px 26px;">
      ${titleHtml ? `<p style="margin:0 0 14px 0; color:#9C7A3C; font-size:11px; letter-spacing:2px; text-transform:uppercase; font-family: Arial, Helvetica, sans-serif; font-weight:bold;">${titleHtml}</p>` : ""}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${innerHtml}</table>
    </td></tr>
  </table>`;

// ---------------------------------------------------------------------------
// Owner notification
// ---------------------------------------------------------------------------
export async function sendBookingInquiry(booking) {
  const quoteTotal = booking.quote_total ? `₱${Number(booking.quote_total).toLocaleString()}` : "To be confirmed";
  const details = card(
    "",
    row("Contact", `${booking.email || ""} · ${booking.phone || ""}`) +
      row("Event Date", `${booking.event_date || "—"} ${booking.event_time || ""}`) +
      row("Venue", booking.venue || "—") +
      row("Guests", booking.guest_count || "—") +
      row("Package", booking.package_name || "Custom package") +
      row("Budget", booking.budget || "Not specified") +
      row("Estimated Total", quoteTotal, { bold: true, big: true })
  );

  const body = `
    <p style="margin:0 0 18px 0; color:#1C2333; font-size:15px; font-family: Arial, Helvetica, sans-serif;">
      <strong>${booking.full_name}</strong> submitted a new inquiry via the website.
    </p>
    ${details}
    <p style="margin:22px 0 6px 0; color:#9C7A3C; font-size:11px; letter-spacing:2px; text-transform:uppercase; font-weight:bold; font-family: Arial, Helvetica, sans-serif;">
      Special Requests
    </p>
    <p style="margin:0; color:#1C2333; font-size:14px; line-height:1.6; background-color:#F4E9D3; border-radius:10px; padding:14px 16px; font-family: Arial, Helvetica, sans-serif;">
      ${booking.special_requests || "None"}
    </p>`;

  return send(OWNER_EMAIL, `New Inquiry — ${booking.event_type || "Event"}`, body);
}

// ---------------------------------------------------------------------------
// Customer confirmation
// ---------------------------------------------------------------------------
export async function sendCustomerConfirmation(booking) {
  if (!booking.email) return { error: "no_customer_email" };

  const quoteTotal = booking.quote_total ? `₱${Number(booking.quote_total).toLocaleString()}` : "To be confirmed";
  const reservationFee = booking.reservation_fee ? `₱${Number(booking.reservation_fee).toLocaleString()}` : "—";

  const details = card(
    "Inquiry Summary",
    row("Event", booking.event_type || "—") +
      row("Date", `${booking.event_date || "to be confirmed"} ${booking.event_time || ""}`) +
      row("Venue", booking.venue || "to be confirmed") +
      row("Guests", booking.guest_count || "—") +
      row("Package", booking.package_name || "Custom package") +
      row("Estimated Total", quoteTotal, { bold: true, big: true })
  );

  const steps = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family: Arial, Helvetica, sans-serif; font-size:14px; color:#4B5468; margin-top:8px;">
      <tr><td style="padding:6px 0; vertical-align:top; width:26px; color:#C9A15A; font-weight:bold;">1.</td>
          <td style="padding:6px 0;">We review your details and confirm availability for your date.</td></tr>
      <tr><td style="padding:6px 0; vertical-align:top; color:#C9A15A; font-weight:bold;">2.</td>
          <td style="padding:6px 0;">We'll call, message, or email you to finalize your menu and any add-ons.</td></tr>
      <tr><td style="padding:6px 0; vertical-align:top; color:#C9A15A; font-weight:bold;">3.</td>
          <td style="padding:6px 0;">Your date is secured with a reservation fee
            <span style="font-weight:bold; color:#1C2333;">(${reservationFee})</span> — the remaining
            balance is settled on or before your event.</td></tr>
    </table>`;

  const body = `
    <p style="margin:0 0 16px 0; color:#1C2333; font-size:16px; line-height:1.6; font-family: Georgia, 'Times New Roman', serif;">
      Dear ${booking.full_name},
    </p>
    <p style="margin:0 0 16px 0; color:#4B5468; font-size:15px; line-height:1.7; font-family: Arial, Helvetica, sans-serif;">
      Thank you for reaching out to GJ Refreshment &amp; Catering Services. We've received your
      inquiry for <strong style="color:#1C2333;">${booking.event_type || "your event"}</strong> and
      we're genuinely excited about the possibility of serving your celebration. Glenda or a
      member of our team will personally reach out within 24 hours to confirm details and walk
      through next steps together.
    </p>
    ${details}
    <p style="margin:26px 0 10px 0; color:#101A2E; font-size:15px; font-weight:bold; font-family: Georgia, 'Times New Roman', serif;">
      What happens next
    </p>
    ${steps}
    <div style="text-align:center; margin-top:26px;">
      <a href="tel:${BUSINESS_PHONE}" style="display:inline-block; background-color:#C9A15A; color:#101A2E; font-family: Arial, Helvetica, sans-serif; font-weight:bold; font-size:14px; text-decoration:none; padding:13px 30px; border-radius:999px;">
        Call us at ${BUSINESS_PHONE}
      </a>
    </div>
    <p style="margin:24px 0 0 0; color:#B5AA92; font-size:11px; text-align:center; font-family: Arial, Helvetica, sans-serif;">
      This is an automated confirmation of your inquiry — it is not yet a confirmed booking.
    </p>`;

  return send(booking.email, `Your inquiry is in our hands — ${booking.event_type || "your event"}`, body);
}
