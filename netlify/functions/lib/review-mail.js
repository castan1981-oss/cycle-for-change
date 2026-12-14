// The review email (Oct 8, 2026; moved here Dec 13, 2026 from submission-created.js). One email to Robert only
// (REVIEWS_EMAIL) with the review and two buttons, Post it / Drop it (netlify/functions/review.js). Needs RESEND_API_KEY,
// REVIEWS_EMAIL and REVIEWS_SECRET; without them it does nothing, and the review waits in the private queue on
// /dashboard/, which always works. Email is private: it reaches his inbox and nowhere else.
//
// Sender: cycleforchange.org has no mail records (no SPF/DKIM/MX), so Resend can't send as an @cycleforchange.org
// address. Default is Resend's shared sender, onboarding@resend.dev, which only delivers to the Resend account's own
// address — fine here, the only recipient is Robert. Set REVIEWS_FROM once the domain is verified at resend.com.
"use strict";
const RV = require("../../../tools/lib/reviews.js");
const { sign } = require("./review-link.js");

const FROM = process.env.REVIEWS_FROM || "Cycle for Change reviews <onboarding@resend.dev>";
const escH = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function notify(rv, flags, opts = {}) {
  const KEY = process.env.RESEND_API_KEY, TO = process.env.REVIEWS_EMAIL, SECRET = process.env.REVIEWS_SECRET;
  if (!KEY || !TO || !SECRET) return "not set up";
  const base = process.env.URL || "https://cycleforchange.org";
  const dash = `${base}/dashboard/`;
  const linkable = !!rv.slug;                                    // a typed-by-hand review is picked on the dashboard
  const { d, s } = linkable ? sign(rv, SECRET) : { d: "", s: "" };
  const link = (a) => `${base}/.netlify/functions/review?a=${a}&d=${d}&s=${s}`;
  const page = !rv.slug ? dash : RV.isEvent(rv) ? `${base}/review/` : `${base}/rides/${rv.slug}/`;
  const tags = RV.anon(rv) ? RV.tagsOf(rv).join(" · ") : [rv.again === "yes" ? "Would ride it again" : "Wouldn't ride it again", rv.pace ? `Pace ${RV.PACE_TEXT[rv.pace]}` : null].filter(Boolean).join(" · ");
  const who = RV.anon(rv) ? "A rider (no name asked)" : `${rv.name}${rv.from ? `, ${rv.from}` : ""}`;
  const what = rv.slug || `typed: ${rv.said || ""}`;
  const btn = (href, label, dark) => `<a href="${href}" style="display:inline-block;padding:14px 22px;margin:0 10px 10px 0;font:800 14px/1 Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;text-decoration:none;border:2px solid #1C1A22;${dark ? "background:#1C1A22;color:#EFEDEA" : "background:#EFEDEA;color:#1C1A22"}">${label}</a>`;
  const html = `<div style="background:#E1DFDB;padding:24px;font:16px/1.5 Arial,sans-serif;color:#1C1A22">
  <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#4A4E55">${RV.isTip(rv) ? "New ride tip" : "New review"} · <a href="${page}" style="color:#1C1A22">${escH(what)}</a></p>
  ${rv.words ? `<p style="margin:0 0 14px;font-size:20px;line-height:1.45">“${escH(rv.words)}”</p>` : `<p style="margin:0 0 14px;font-size:15px;color:#4A4E55">No line, just the answers.</p>`}
  <p style="margin:0 0 4px"><b>${escH(who)}</b> · ${escH(rv.date)}</p>
  <p style="margin:0 0 18px;font-size:14px;color:#4A4E55">${escH(tags)}${opts.email ? ` · reply to ${escH(opts.email)}` : ""}</p>
  ${flags && flags.length ? `<p style="margin:0 0 18px;padding:10px 12px;border-left:3px solid #B1406C;background:#EFEDEA;font-size:14px"><b>Look first:</b> ${flags.map(escH).join(" ")}</p>` : ""}
  ${linkable ? btn(link("post"), "Post it", true) + btn(link("drop"), "Drop it", false) : btn(dash, "Open the dashboard", true)}
  <p style="margin:8px 0 0;font-size:12px;color:#4A4E55">${linkable ? "Each button opens a page with one more tap to confirm. Links work for 60 days. It's on your dashboard too." : "Pick the ride on your dashboard, then post it."}</p>
</div>`;
  try {
    const subj = `${RV.isTip(rv) ? "Ride tip" : "Review"}: ${RV.anon(rv) ? "a rider" : rv.name} on ${(rv.slug ? (RV.isEvent(rv) ? rv.slug : rv.slug.split("-").slice(2).join("-")).split("-").join(" ") : rv.said || "a ride")}`.slice(0, 120);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], subject: subj, html,
        text: `${rv.words ? `"${rv.words}"\n` : ""}— ${who}\n${tags}\n\n${linkable ? `Post it: ${link("post")}\nDrop it: ${link("drop")}` : `Pick the ride and post it: ${dash}`}` }),
    });
    return res.ok ? "sent" : `failed: ${res.status}`;
  } catch (_) {
    return "threw";
  }
}

module.exports = { notify };
