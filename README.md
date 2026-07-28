# Doc.Sugo's Ortho Care — Website

A 17-page website: Home, About & Doctor, Services, Health & Research (index), 9 individual article pages, Reviews, Contact & Appointment, a private Admin dashboard, and a custom 404 page.

## 1. Files in this folder

```
index.html, about.html, services.html, blog.html, reviews.html, contact.html, admin.html, 404.html
[9 article-slug].html    Individual health/research article pages (e.g. knee-pain-morning-stiffness.html)
robots.txt, sitemap.xml
apps-script.gs             Booking backend + email receipts (Google Apps Script)
assets/
  styles.css                All design — one shared file
  config.js                 ⭐ The ONLY file you need to edit
  main.js                    Navigation, filters, animations, language toggle, doctor/awards/press rendering
  booking.js                  Appointment form, day/time slot picker, success receipt
  chatbot.js                  Quick Help Assistant (rule-based FAQ chat widget)
  admin.js                    Admin dashboard logic
  logo-icon.png, favicon.png, logo-icon-big.png
```

## 2. Before you go live — edit ONE file

Open **`assets/config.js`** and replace the placeholders: `WHATSAPP_NUMBER`, `PHONE_DISPLAY`, `EMAIL`, `ADDRESS`, `GOOGLE_REVIEW_URL`, `ADMIN_PASSWORD`, `DOCTOR`, `AWARDS`, `PRESS`, `SLOTS`.

**Important:** Don't publish medical credentials, awards, or press mentions that can't be verified — replace the placeholder doctor/awards/press content with real, accurate information before going live.

## 3. Articles are real pages now

Each health tip and research article is its own page (e.g. `sarcopenia-falls-older-adults.html`) — not a popup. This means:
- Each article has its own shareable link, page title, meta description, and `Article` structured data for SEO
- Search engines can index and rank each article individually
- The Health & Research page (`blog.html`) filters between "Health Tips" and "🔬 Research" using the real cards already on the page — no extra loading

To add a new article: open `build_pages_v3.py`'s `ARTICLES_DATA` list (if you're comfortable editing Python) or ask your developer to add one — it auto-generates the page, SEO tags, and related-articles links.

## 4. Quick Help Assistant (chatbot)

A chat bubble on the bottom-left (paired with the WhatsApp button on the bottom-right) answers common questions — hours, booking, location, services, pricing — using simple keyword matching in `assets/chatbot.js`. It always discloses it's automated, never gives medical advice, and offers a one-tap link to real WhatsApp for anything it can't answer.

To add more answers: open `assets/chatbot.js` and add entries to the `CHATBOT_QA` array — no coding experience needed beyond copying the existing pattern (a list of keywords + an answer).

## 5. Booking a specific doctor, picking any date, and real slot-locking

The booking form now includes a **"Preferred Doctor / Provider"** dropdown, populated from `PROVIDERS` in `assets/config.js` — add or rename entries there (e.g. add a second physiotherapist) and it updates everywhere automatically. Patients can also **pick any date up to 90 days ahead** using "Or pick another date," not just the 7 quick-pick days.

**Once the Google Sheet backend is connected** (step 6 below), the site does real slot-locking:
- When someone picks a day (and provider), the site asks the backend which times are already booked for that exact day + provider, and greys those out using real data.
- When a patient successfully sends a booking, that Date + Time + Provider is locked in a new **"Slots"** tab in your Google Sheet, so nobody else can book it.
- If two people try to book the same slot at nearly the same moment, the second one sees *"That slot was just booked by someone else — please pick another time"* and their time grid refreshes automatically.
- If a patient cancels or doesn't show up, open `admin.html` and click the small trash icon next to their booking to **free that slot** so someone else can take it.

Without the backend connected, the slot grid still works with a clearly-labelled sample availability pattern — booking itself still always works via WhatsApp/Email either way.

An instant "Request Sent Successfully" confirmation card shows a tracking reference number right after submitting. If the backend is connected and the patient gives an email, they also get a confirmation email automatically.

**Honest scale note:** Google Sheets is a spreadsheet, not a real-time database — well-suited to a single clinic's normal daily booking volume, not hundreds of people booking the same instant. If the clinic grows into that territory, move to a dedicated booking/EHR platform.

## 6. Setting up the free monitoring backend (optional, ~5 minutes)

1. [sheet.new](https://sheet.new) → name it "Doc.Sugo Appointments"
2. **Extensions → Apps Script** → delete sample code → paste in `apps-script.gs`
3. Set `CLINIC_EMAIL` in the script to your real inbox (or leave blank)
4. **Deploy → New deployment → Web app** — Execute as **Me**, access **Anyone** → Deploy → authorize
5. Copy the Web App URL into `GOOGLE_SCRIPT_URL` in `assets/config.js`

The script automatically creates two tabs the first time it runs: **Appointments** (one row per booking, for staff to read) and **Slots** (used internally to lock/free times — you generally won't need to edit this tab by hand, use the admin dashboard's "free this slot" button instead).

## 7. The Admin dashboard (`admin.html`)

Search/filter, weekly stats, CSV export, print, and one-tap WhatsApp/Call per patient. Each booked appointment also has a small trash icon — click it to **free that time slot** (e.g. the patient cancelled or didn't show), making it bookable again immediately. The password is a basic screen lock, not real encryption — don't store sensitive medical records here long-term.

## 8. Language toggle (EN / தமிழ்)

Now works across **every page** — navigation, page headers, section headings, buttons, form labels, footer, the 404 page, and the chatbot UI all switch language and the choice is remembered as you move between pages. Full-length article bodies and the sample patient reviews stay in English by design — extend the `I18N` dictionary in `assets/main.js` (using the same `data-i18n` pattern already on every element) if you want those translated too.

## 9. Micro-animations

Buttons press down on tap, service icons tilt on hover, nav links get an animated underline, day/time slot chips pop when selected, form fields glow softly on focus, the logo gently floats in the hero, and sections fade up into view as you scroll — all respecting `prefers-reduced-motion` for users who've turned off animations at the OS level.

## 10. SEO & performance

Unique title/description/keywords per page (including every article), canonical URLs, Open Graph + Twitter Card tags, `MedicalClinic` + `Physician` + `FAQPage` + `Article` structured data, `robots.txt` + `sitemap.xml` (includes all 9 articles). **Before publishing:** search-replace the placeholder domain `https://www.docsugoortho.in` across the HTML files and `sitemap.xml` with your real domain.

## 11. Hosting the site

Any static host works — plain HTML/CSS/JS, no server required. Upload the whole folder (keep `assets` alongside the HTML files), or drag-and-drop into Netlify/Vercel/GitHub Pages. Most static hosts auto-detect `404.html` as the custom error page.

## 13. Images & photos

The hero section and the 3 research articles now use **real photography** sourced from Pexels, whose license explicitly permits free commercial use with no attribution required — different from generic web images, which usually carry real copyright risk if embedded on a live business site. The 6 health-tip articles keep custom vector illustrations (topically matched, zero licensing risk, instant loading).

If you'd like different photos, search [pexels.com](https://www.pexels.com) or [pixabay.com](https://pixabay.com) (both fully free for commercial use), grab the image's direct URL (right-click → Copy Image Address on the full-size preview), and swap it into the relevant `<img src="...">` in the HTML, or update the `"photo"` field for that article in `build_pages_v3.py`'s `ARTICLES_DATA` if you're regenerating the site from source.

**The doctor's own photo** stays a placeholder frame on `index.html` and `about.html` — that one should always be a real photo of your actual doctor, not stock photography, since it's presented as a specific person's likeness. Swap the placeholder `<div class="doctor-photo-placeholder">` for an `<img>` tag once you have it.

## 12. Before publishing, please replace


- [ ] Phone, email, address, WhatsApp number in `assets/config.js`
- [ ] Doctor name, real qualifications and registration number in `assets/config.js`
- [ ] Awards and press mentions in `assets/config.js` (real and verifiable only)
- [ ] Sample patient reviews on `reviews.html` with real, verified reviews
- [ ] Google Maps embed on `contact.html` with your exact clinic location
- [ ] Admin password in `config.js`
- [ ] Placeholder domain `https://www.docsugoortho.in` once you have a real one
- [ ] Doctor's photo (currently a placeholder frame) on `index.html` and `about.html`


