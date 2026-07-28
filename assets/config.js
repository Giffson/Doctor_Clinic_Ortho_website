/* =========================================================================
   DOC.SUGO'S ORTHO CARE — SITE CONFIGURATION
   Edit ONLY this file to update contact details, WhatsApp number,
   the booking backend, and the admin dashboard password.
   Every page (index, services, blog, contact, admin) reads from here.
   ========================================================================= */

const SITE_CONFIG = {
  // Clinic identity
  CLINIC_NAME: "Doc.Sugo's Ortho Care",
  TAGLINE: "For Pain-Free Living",

  // Contact details — used across header, footer, contact page and WhatsApp links
  // Phone in international format, digits only (used for wa.me and tel: links)
  WHATSAPP_NUMBER: "919876543210",     // <-- REPLACE with the clinic's real WhatsApp number
  PHONE_DISPLAY: "+91 98765 43210",    // <-- REPLACE with a nicely formatted display version
  EMAIL: "care@docsugoortho.in",       // <-- REPLACE with the clinic's real email
  ADDRESS: "Anna Nagar, Chennai, Tamil Nadu",
  MAP_QUERY: "Anna Nagar, Chennai, Tamil Nadu", // used to build the Google Map embed

  // Google Business review link (Google Business Profile → Share review link)
  GOOGLE_REVIEW_URL: "https://g.page/r/REPLACE-WITH-YOUR-GOOGLE-BUSINESS-ID/review",

  // ---------------------------------------------------------------------
  // BOOKING FORM BACKEND (optional but recommended)
  // Leave this blank and the form still works perfectly — it will just
  // open WhatsApp / Email directly with the patient's details.
  //
  // To also SAVE every request to a Google Sheet you can monitor:
  //   1. Open the included apps-script.gs file
  //   2. Follow the steps in README.md to deploy it as a Web App
  //   3. Paste the Web App URL below
  // ---------------------------------------------------------------------
  GOOGLE_SCRIPT_URL: "",   // <-- PASTE your deployed Google Apps Script Web App URL here

  // ---------------------------------------------------------------------
  // ADMIN DASHBOARD (admin.html)
  // This is a simple password screen, NOT secure authentication.
  // It only hides the page from casual visitors. Do not use it to
  // protect sensitive medical data — see README.md for details.
  // ---------------------------------------------------------------------
  ADMIN_PASSWORD: "docsugo2026",   // <-- CHANGE this before sharing admin.html with staff

  // ---------------------------------------------------------------------
  // DOCTOR PROFILE (about.html)
  // Replace every field below with real, verifiable information before
  // publishing. Do not publish medical credentials that cannot be verified.
  // ---------------------------------------------------------------------
  DOCTOR: {
    name: "Dr. Sugo",
    credentials: "MBBS, MS (Orthopaedics) — add registration number",
    experience: "12+ years",
    bio: "Dr. Sugo founded Doc.Sugo's Ortho Care to make bone and joint treatment easy to understand for every patient — from young athletes to grandparents. Every consultation starts with listening, before any treatment plan is suggested.",
    specialties: ["Knee & Joint Care", "Sports Injury", "Spine Care", "Post-Surgical Rehab", "Diabetic Foot Care"]
  },

  // Awards / recognitions — replace with real, verifiable achievements
  AWARDS: [
    { title: "Excellence in Orthopaedic Care", org: "Add awarding body — Add Year" },
    { title: "Patient Choice Recognition", org: "Add awarding body — Add Year" },
    { title: "Best Physiotherapy Practice", org: "Add awarding body — Add Year" }
  ],

  // Press / publications — replace with real links once available
  PRESS: [
    { outlet: "Add publication name", title: "Add article title", url: "#" },
    { outlet: "Add publication name", title: "Add article title", url: "#" }
  ],

  // Language toggle (optional). Set to false to hide the language switcher entirely.
  ENABLE_LANGUAGE_TOGGLE: true,

  // ---------------------------------------------------------------------
  // APPOINTMENT TIME SLOTS
  // Shown as "preferred time" choices on the booking form. Because this
  // is a static site with no live clinic calendar, these are PREFERENCES
  // the patient sends — staff confirm the exact time by WhatsApp/call/email.
  // ---------------------------------------------------------------------
  SLOTS: {
    Morning:   ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM"],
    Afternoon: ["2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM"],
    Evening:   ["5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM"]
  },

  // ---------------------------------------------------------------------
  // STAFF / PROVIDERS
  // Shown as a "Preferred Provider" choice on the booking form, and used
  // to keep each provider's schedule separate so two patients can't book
  // the same provider at the same time. Add/remove/rename freely.
  // ---------------------------------------------------------------------
  PROVIDERS: [
    "No preference — anyone available",
    "Dr. Sugo (Orthopaedic Consultant)",
    "Physiotherapy Team"
  ],

  // Booking reference prefix shown to patients (e.g. DSC-20260728-4821)
  REFERENCE_PREFIX: "DSC",

  // Default language for the EN / தமிழ் toggle: "en" or "ta"
  DEFAULT_LANGUAGE: "en"
};
