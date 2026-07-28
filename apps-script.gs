/**
 * DOC.SUGO'S ORTHO CARE — APPOINTMENT BOOKING BACKEND
 * ----------------------------------------------------
 * This script turns a Google Sheet into a free booking log AND a real
 * slot-locking system: once a patient books a specific date + time with
 * a specific provider, that slot is marked taken so nobody else can pick
 * it. Staff can free a slot again from the admin dashboard (e.g. if a
 * patient cancels or doesn't show up).
 *
 * Two tabs are created automatically the first time this runs:
 *   "Appointments" — one row per booking request (for staff to read)
 *   "Slots"        — one row per Date+Time+Provider that's been booked
 *                     (used to check/lock availability)
 *
 * SETUP (about 5 minutes) — full step-by-step in README.md:
 *   1. Create a new Google Sheet (sheet.new)
 *   2. Extensions → Apps Script
 *   3. Delete any starter code, paste this whole file in
 *   4. Click Deploy → New deployment → type "Web app"
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   5. Copy the Web App URL it gives you
 *   6. Paste that URL into GOOGLE_SCRIPT_URL in assets/config.js
 *
 * IMPORTANT — SCALE NOTE:
 * Google Sheets is not a real-time database. For a small clinic booking
 * a handful of appointments a day this works well, but it is not built
 * to safely handle many people booking the exact same slot in the same
 * second. If your clinic grows into high concurrent booking volume,
 * move to a proper booking/EHR system.
 */

const SHEET_APPTS = 'Appointments';
const SHEET_SLOTS = 'Slots';

const CLINIC_EMAIL = 'care@docsugoortho.in';   // <-- REPLACE with the real clinic email (blank = no clinic notifications)
const CLINIC_NAME = "Doc.Sugo's Ortho Care";

function getApptsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_APPTS);
  if (!sheet) sheet = ss.insertSheet(SHEET_APPTS);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Name', 'Phone', 'Preferred Date', 'Provider', 'Concern', 'Message', 'Channel', 'Reference', 'Email']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getSlotsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_SLOTS);
  if (!sheet) sheet = ss.insertSheet(SHEET_SLOTS);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Date', 'Time', 'Provider', 'Status', 'Name', 'Phone', 'Reference']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function slotKey_(date, time, provider) {
  return `${date}|${time}|${provider || ''}`;
}

// ---------------------------------------------------------------------
// POST: book a new appointment (also locks the slot), or release a slot
// ---------------------------------------------------------------------
function doPost(e) {
  let data = {};
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ status: 'error', message: 'Invalid data' });
  }

  if (data.action === 'release') {
    return releaseSlot_(data);
  }
  return bookAppointment_(data);
}

function bookAppointment_(data) {
  // Check the slot isn't already taken (best-effort — see scale note above)
  if (data.date && data.time) {
    const taken = isSlotTaken_(data.date, data.time, data.provider);
    if (taken) {
      return json_({ status: 'taken', message: 'That slot was just booked by someone else. Please pick another.' });
    }
  }

  const apptSheet = getApptsSheet_();
  const ref = data.ref || ('DSG-' + Utilities.getUuid().slice(0, 5).toUpperCase());
  const preferred = data.date ? (data.date + (data.time ? ' at ' + data.time : '')) : '';

  apptSheet.appendRow([
    new Date(), data.name || '', data.phone || '', preferred, data.provider || '',
    data.concern || '', data.message || '', data.channel || '', ref, data.email || ''
  ]);

  // Lock the slot so nobody else can take it
  if (data.date && data.time) {
    const slotSheet = getSlotsSheet_();
    slotSheet.appendRow([data.date, data.time, data.provider || '', 'booked', data.name || '', data.phone || '', ref]);
  }

  if (data.email) {
    try {
      MailApp.sendEmail({
        to: data.email,
        subject: `Appointment Request Received — ${ref} — ${CLINIC_NAME}`,
        body:
`Hi ${data.name || 'there'},

Thank you for your appointment request with ${CLINIC_NAME}.

Booking reference: ${ref}
Preferred date/time: ${preferred || 'Not specified'}
Provider: ${data.provider || 'No preference'}
Concern: ${data.concern || 'Not specified'}

Our team will confirm your exact slot by phone or WhatsApp shortly.
If this is urgent, please call the clinic directly.

— ${CLINIC_NAME}`
      });
    } catch (err) { /* sending can fail silently, booking is still saved */ }
  }

  if (CLINIC_EMAIL) {
    try {
      MailApp.sendEmail({
        to: CLINIC_EMAIL,
        subject: `New Appointment Request — ${ref}`,
        body:
`New appointment request received via the website.

Reference: ${ref}
Name: ${data.name || ''}
Phone: ${data.phone || ''}
Email: ${data.email || ''}
Preferred date/time: ${preferred || 'Not specified'}
Provider: ${data.provider || 'No preference'}
Concern: ${data.concern || ''}
Message: ${data.message || ''}
Sent via: ${data.channel || ''}`
      });
    } catch (err) { /* ignore */ }
  }

  return json_({ status: 'ok', ref: ref });
}

// Frees a previously-booked slot (e.g. patient cancelled or didn't show).
// Called from the admin dashboard.
function releaseSlot_(data) {
  const sheet = getSlotsSheet_();
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const matchesRef = data.ref && row[6] === data.ref;
    const matchesSlot = row[0] === data.date && row[1] === data.time && (row[2] || '') === (data.provider || '');
    if (matchesRef || matchesSlot) {
      sheet.getRange(i + 1, 4).setValue('released'); // Status column
    }
  }
  return json_({ status: 'ok' });
}

function isSlotTaken_(date, time, provider) {
  const sheet = getSlotsSheet_();
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row[0] === date && row[1] === time && (row[2] || '') === (provider || '') && row[3] === 'booked') {
      return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------
// GET: list appointments (admin dashboard) or check slot availability
// (booking form, called when the patient picks a day)
// ---------------------------------------------------------------------
function doGet(e) {
  const action = e.parameter.action;

  if (action === 'list') {
    const sheet = getApptsSheet_();
    const values = sheet.getDataRange().getValues();
    const headers = values[0];
    const rows = values.slice(1).map(row => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i]; });
      return obj;
    });
    return json_(rows);
  }

  if (action === 'slots') {
    // Returns which Date+Time combos are already booked for the given date
    // (and provider, if specified), so the booking form can grey them out.
    const date = e.parameter.date;
    const provider = e.parameter.provider || '';
    const sheet = getSlotsSheet_();
    const values = sheet.getDataRange().getValues();
    const taken = [];
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      if (row[0] === date && row[3] === 'booked' && (provider === '' || (row[2] || '') === provider)) {
        taken.push(row[1]); // Time
      }
    }
    return json_({ date: date, provider: provider, taken: taken });
  }

  return ContentService.createTextOutput("Doc.Sugo's Ortho Care booking endpoint is live.");
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
