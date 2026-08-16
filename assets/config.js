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
    name: "Dr. Sudarsana Gopalan N",
    credentials: "MBBS, DNB (Orthopaedics) — Fellowship in Arthroplasty & Arthroscopy — Fellowship in Adult Reconstruction (Singapore) — AO Trauma Masters — Certified Robotic Joint Replacement Surgeon",
    experience: "5,000+ surgeries",
    bioParagraphs: [
      "Dr. Sudarsana Gopalan N is a highly trained Orthopaedic Surgeon from Avadi, Chennai, specialising in Joint Replacement, Sports Injuries, Arthroscopy, Trauma Surgery and Orthobiologics. He is a Certified Robotic Joint Replacement Surgeon and has been part of over 5,000 orthopaedic surgeries, including 2,000+ joint replacements and 1,000+ arthroscopic procedures.",
      "He completed his MBBS with distinction from Pondicherry University in 2015, trained in Orthopaedics at Manipal Hospital, Bengaluru, and earned his DNB in 2021. He then completed a Clinical Fellowship in Arthroplasty and Arthroscopy at Manipal Hospital (2024), followed by an advanced Fellowship in Adult Reconstruction (Hip & Knee) at Singapore General Hospital (2025), gaining hands-on experience in robotic and computer-navigation-assisted joint replacement.",
      "He holds a Master's-level AO Trauma certification in Pelvi-Acetabular Trauma Surgery (2023), and served as Orthopaedic Consultant for the Royal Challengers Bengaluru medical team during IPL 2023 and 2024. He believes accurate diagnosis begins with meticulous clinical evaluation, with clear communication and compassionate care central to good outcomes. He currently practices at Kauvery Hospital, Vadapalani, and Mahalakshmi Hospital, Ambattur."
    ],
    specialties: ["Robotic & Conventional Joint Replacement", "Revision Joint Replacement", "Knee & Shoulder Arthroscopy", "Shoulder Replacement", "Trauma & Fracture Management", "Spinal Decompression", "Orthobiologics (PRP)", "Image-Guided Pain Relief"]
  },

  // Real, verifiable achievements and training milestones
  AWARDS: [
    { title: "Fellowship in Adult Reconstruction (Hip & Knee)", org: "Singapore General Hospital — 2025" },
    { title: "Certified Robotic Joint Replacement Surgeon", org: "Bangkok & Singapore — 2025" },
    { title: "AO Trauma Masters — Pelvi-Acetabular Trauma Surgery", org: "AO Trauma Association, Bengaluru — 2023" },
    { title: "Clinical Fellowship in Arthroplasty & Arthroscopy", org: "Manipal Hospital, Bengaluru — 2024" },
    { title: "Orthopaedic Consultant, Medical Emergency Team", org: "Royal Challengers Bengaluru (IPL) — 2023 & 2024" },
    { title: "5,000+ Orthopaedic Surgeries", org: "2,000+ Joint Replacements · 1,000+ Arthroscopic Procedures" }
  ],

  // Published research — replace url values with real DOI/journal links once available
  PRESS: [
    { outlet: "Int. J. of Orthopaedics Sciences, 2022; 8(3): 109-110", title: "Stress fracture of the clavicle in a case of Frozen Shoulder: Case report and Review", url: "#" },
    { outlet: "Int. J. of Orthopaedics Sciences, 2023; 9(1): 324-327", title: "Multiple Hole Drilling in Osteonecrosis of Femoral Head — A Promising and Better Method of Core Decompression in the Asian Population", url: "#" },
    { outlet: "Int. J. of Case Reports in Orthopaedics, 2023; 5(1): 86-89", title: "Oncological and Functional Outcome in a Rare Case of Clear Cell Chondrosarcoma of the Proximal Femur", url: "#" },
    { outlet: "Int. J. of Orthopaedics Sciences, 2024; 10(1): 182-191", title: "Functional Outcomes of High Tibial Osteotomy for Symptomatic Medial Compartment Osteoarthritis in Middle-Aged Patients", url: "#" },
    { outlet: "Int. J. of Orthopaedics Sciences, 2025; 11(4): 123-131", title: "Functional Outcome of Single vs Double Hamstring Tendon ACL Reconstruction With and Without Internal Bracing", url: "#" },
    { outlet: "Int. J. of Orthopaedics Sciences, 2025; 11(4): 165-174", title: "Intramedullary Nailing vs Plate Fixation in Mid-Shaft Clavicle Fractures — A Comparative Study", url: "#" }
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
    "Dr. Sudarsana Gopalan N (Orthopaedic Consultant)",
    "Physiotherapy Team"
  ],

  // Booking reference prefix shown to patients (e.g. DSC-20260728-4821)
  REFERENCE_PREFIX: "DSC",

  // Default language for the EN / தமிழ் toggle: "en" or "ta"
  DEFAULT_LANGUAGE: "en"
};
