document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('apptForm');
  if (!form) return;

  const statusEl = document.getElementById('formStatus');
  const waBtn = document.getElementById('sendWhatsapp');
  const emailBtn = document.getElementById('sendEmail');

  /* ---------------- Slot picker ---------------- */
  const dayPicker = document.getElementById('dayPicker');
  const slotGrid = document.getElementById('slotGrid');
  const slotSummary = document.getElementById('slotSummary');
  const providerSelect = document.getElementById('fprovider');
  const moreDateInput = document.getElementById('fmoredate');
  let selectedDate = null;
  let selectedTime = null;

  const MORNING = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM'];
  const EVENING = ['4:00 PM','4:30 PM','5:00 PM','5:30 PM','6:00 PM','6:30 PM'];
  const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  // Populate provider dropdown from config
  if (providerSelect && SITE_CONFIG.PROVIDERS) {
    SITE_CONFIG.PROVIDERS.forEach(p => {
      const opt = document.createElement('option');
      opt.textContent = p;
      providerSelect.appendChild(opt);
    });
  }
  function currentProvider(){ return providerSelect ? providerSelect.value : ''; }

  function buildDayPicker(){
    if (!dayPicker) return;
    dayPicker.innerHTML = '';
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getTime() + i*24*60*60*1000);
      const chip = document.createElement('div');
      chip.className = 'day-chip' + (i === 0 ? ' selected' : '');
      chip.innerHTML = `<span class="dow">${i === 0 ? 'Today' : DOW[d.getDay()]}</span><span class="dnum">${d.getDate()}</span>`;
      chip.dataset.iso = d.toISOString().slice(0,10);
      chip.addEventListener('click', () => {
        dayPicker.querySelectorAll('.day-chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        if (moreDateInput) moreDateInput.value = '';
        selectedDate = chip.dataset.iso;
        selectedTime = null;
        buildSlotGrid(d);
        updateSlotSummary();
      });
      dayPicker.appendChild(chip);
      if (i === 0) { selectedDate = chip.dataset.iso; buildSlotGrid(d); }
    }
  }

  // "Pick another date" — for dates beyond the 7-day quick picker
  if (moreDateInput) {
    const today = new Date();
    moreDateInput.min = today.toISOString().slice(0,10);
    const maxD = new Date(today.getTime() + 90*24*60*60*1000);
    moreDateInput.max = maxD.toISOString().slice(0,10);
    moreDateInput.addEventListener('change', () => {
      if (!moreDateInput.value) return;
      dayPicker.querySelectorAll('.day-chip').forEach(c => c.classList.remove('selected'));
      selectedDate = moreDateInput.value;
      selectedTime = null;
      buildSlotGrid(new Date(moreDateInput.value + 'T00:00:00'));
      updateSlotSummary();
    });
  }

  if (providerSelect) {
    providerSelect.addEventListener('change', () => {
      if (selectedDate) buildSlotGrid(new Date(selectedDate + 'T00:00:00'));
    });
  }

  function buildSlotGrid(dateObj){
    if (!slotGrid) return;
    slotGrid.innerHTML = '<div class="slot-loading">Checking availability…</div>';
    const isSunday = dateObj.getDay() === 0;
    const slots = isSunday ? MORNING.slice(0,4) : [...MORNING, ...EVENING];
    const iso = dateObj.toISOString().slice(0,10);

    function render(takenTimes, isLive){
      slotGrid.innerHTML = '';
      slots.forEach((time) => {
        const full = takenTimes.includes(time);
        const chip = document.createElement('div');
        chip.className = 'slot-chip' + (full ? ' full' : '');
        chip.textContent = time;
        if (!full) {
          chip.addEventListener('click', () => {
            slotGrid.querySelectorAll('.slot-chip').forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');
            selectedTime = time;
            updateSlotSummary();
          });
        }
        slotGrid.appendChild(chip);
      });
      const note = document.getElementById('slotLiveNote');
      if (note) note.style.display = isLive ? 'none' : 'block';
    }

    if (SITE_CONFIG.GOOGLE_SCRIPT_URL) {
      const url = `${SITE_CONFIG.GOOGLE_SCRIPT_URL}?action=slots&date=${encodeURIComponent(iso)}&provider=${encodeURIComponent(currentProvider())}`;
      fetch(url).then(r => r.json()).then(res => {
        render(res.taken || [], true);
      }).catch(() => {
        // backend unreachable — fall back to demo pattern so the UI still works
        const seed = dateObj.getDate();
        render(slots.filter((_, idx) => (seed + idx) % 5 === 0), false);
      });
    } else {
      // No backend connected — deterministic demo pattern, clearly flagged as illustrative
      const seed = dateObj.getDate();
      render(slots.filter((_, idx) => (seed + idx) % 5 === 0), false);
    }
  }

  function updateSlotSummary(){
    if (!slotSummary) return;
    if (selectedDate && selectedTime) {
      const d = new Date(selectedDate);
      slotSummary.textContent = `Selected: ${d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })} at ${selectedTime}`;
    } else {
      slotSummary.textContent = 'Please choose a day and a time slot above.';
    }
  }

  buildDayPicker();
  updateSlotSummary();

  /* ---------------- More options toggle (progressive disclosure) ---------------- */
  const moreToggle = document.getElementById('moreOptionsToggle');
  const moreOptions = document.getElementById('moreOptions');
  if (moreToggle && moreOptions) {
    moreToggle.addEventListener('click', () => {
      const isOpen = moreOptions.classList.toggle('open');
      moreToggle.textContent = isOpen
        ? '− Hide extra options'
        : '+ More options (choose a doctor, pick a different date, add a note)';
    });
  }

  /* ---------------- Form helpers ---------------- */
  function showStatus(text, ok){
    statusEl.textContent = text;
    statusEl.className = 'form-status show ' + (ok ? 'ok' : 'err');
  }

  function readForm(){
    return {
      name: document.getElementById('fname').value.trim(),
      phone: document.getElementById('fphone').value.trim(),
      email: document.getElementById('femail') ? document.getElementById('femail').value.trim() : '',
      provider: providerSelect ? providerSelect.value : '',
      concern: document.getElementById('fconcern').value,
      message: document.getElementById('fmsg').value.trim(),
      date: selectedDate,
      time: selectedTime
    };
  }

  function validate(data){
    if (!data.name) return "Please enter your name.";
    if (!data.phone || data.phone.replace(/\D/g,'').length < 10) return "Please enter a valid phone number.";
    if (!data.date || !data.time) return "Please choose a preferred day and time slot.";
    return null;
  }

  function buildMessageText(data){
    let text = `New appointment request\n\nName: ${data.name}\nPhone: ${data.phone}\n`;
    if (data.email) text += `Email: ${data.email}\n`;
    text += `Preferred: ${formatDate(data.date)} at ${data.time}\n`;
    if (data.provider) text += `Provider: ${data.provider}\n`;
    text += `Concern: ${data.concern}\n`;
    if (data.message) text += `Details: ${data.message}\n`;
    return text;
  }

  function formatDate(iso){
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
  }

  function generateRef(){
    const code = Math.random().toString(36).slice(2,7).toUpperCase();
    return `DSG-${code}`;
  }

  // Books the slot on the backend (if configured) and waits for the result,
  // so we can tell the patient if someone else just took that exact slot.
  // Falls back to "assume ok" if no backend is connected or it's unreachable —
  // booking never gets blocked by a flaky network, only by a genuinely taken slot.
  async function submitBooking(data, channel){
    if (!SITE_CONFIG.GOOGLE_SCRIPT_URL) {
      return { status: 'ok', ref: generateRef() };
    }
    try {
      const res = await fetch(SITE_CONFIG.GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // avoids CORS preflight
        body: JSON.stringify({ ...data, channel, ref: generateRef() })
      });
      const result = await res.json();
      return result;
    } catch (err) {
      console.warn('Could not reach booking backend, proceeding without live slot-lock:', err);
      return { status: 'ok', ref: generateRef() };
    }
  }

  function showReceipt(data, ref, channel){
    const overlay = document.getElementById('receiptOverlay');
    if (!overlay) return;
    document.getElementById('receiptRef').textContent = ref;
    document.getElementById('receiptName').textContent = data.name;
    document.getElementById('receiptDateTime').textContent = `${formatDate(data.date)}, ${data.time}`;
    document.getElementById('receiptConcern').textContent = data.concern;
    document.getElementById('receiptChannel').textContent = channel;
    const providerRow = document.getElementById('receiptProviderRow');
    if (providerRow) {
      if (data.provider && !data.provider.startsWith('No preference')) {
        document.getElementById('receiptProvider').textContent = data.provider;
        providerRow.style.display = 'flex';
      } else {
        providerRow.style.display = 'none';
      }
    }
    const emailNote = document.getElementById('receiptEmailNote');
    if (emailNote) {
      emailNote.style.display = (data.email && SITE_CONFIG.GOOGLE_SCRIPT_URL) ? 'block' : 'none';
    }
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  const receiptClose = document.getElementById('receiptClose');
  if (receiptClose) {
    receiptClose.addEventListener('click', () => {
      document.getElementById('receiptOverlay').classList.remove('open');
      document.body.style.overflow = '';
    });
  }

  waBtn.addEventListener('click', async () => {
    const data = readForm();
    const err = validate(data);
    if (err) { showStatus(err, false); return; }
    waBtn.disabled = true; emailBtn.disabled = true;
    showStatus('Checking availability…', true);
    const result = await submitBooking(data, 'WhatsApp');
    waBtn.disabled = false; emailBtn.disabled = false;
    if (result.status === 'taken') {
      showStatus("That slot was just booked by someone else — please pick another time.", false);
      buildSlotGrid(new Date(selectedDate + 'T00:00:00'));
      selectedTime = null;
      updateSlotSummary();
      return;
    }
    const ref = result.ref || generateRef();
    window.open(`https://wa.me/${SITE_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessageText(data) + `\nBooking Ref: ${ref}`)}`, '_blank');
    showStatus('Request sent! Opening WhatsApp…', true);
    showReceipt(data, ref, 'WhatsApp');
  });

  emailBtn.addEventListener('click', async () => {
    const data = readForm();
    const err = validate(data);
    if (err) { showStatus(err, false); return; }
    waBtn.disabled = true; emailBtn.disabled = true;
    showStatus('Checking availability…', true);
    const result = await submitBooking(data, 'Email');
    waBtn.disabled = false; emailBtn.disabled = false;
    if (result.status === 'taken') {
      showStatus("That slot was just booked by someone else — please pick another time.", false);
      buildSlotGrid(new Date(selectedDate + 'T00:00:00'));
      selectedTime = null;
      updateSlotSummary();
      return;
    }
    const ref = result.ref || generateRef();
    const subject = encodeURIComponent('Appointment Request - ' + data.name + ' [' + ref + ']');
    window.location.href = `mailto:${SITE_CONFIG.EMAIL}?subject=${subject}&body=${encodeURIComponent(buildMessageText(data) + `\nBooking Ref: ${ref}`)}`;
    showStatus('Request sent! Opening your email app…', true);
    showReceipt(data, ref, 'Email');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    waBtn.click();
  });
});
