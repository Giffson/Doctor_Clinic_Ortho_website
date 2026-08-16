document.addEventListener('DOMContentLoaded', () => {
  const lock = document.getElementById('adminLock');
  const wrap = document.getElementById('adminWrap');
  const pwInput = document.getElementById('adminPassword');
  const pwBtn = document.getElementById('adminUnlock');
  const pwError = document.getElementById('adminLockError');

  function getSession(key){
    try { return sessionStorage.getItem(key); } catch (err) { return null; }
  }
  function setSession(key, val){
    try { sessionStorage.setItem(key, val); } catch (err) { /* private-browsing etc — ignore, just re-ask next load */ }
  }

  function unlock(){
    setSession('docsugo_admin_ok', '1');
    lock.style.display = 'none';
    wrap.classList.add('show');
    loadAppointments();
  }

  if (getSession('docsugo_admin_ok') === '1') {
    unlock();
  }

  pwBtn.addEventListener('click', () => {
    if (pwInput.value === SITE_CONFIG.ADMIN_PASSWORD) {
      unlock();
    } else {
      pwError.textContent = 'Incorrect password. Please try again.';
    }
  });
  pwInput.addEventListener('keydown', e => { if (e.key === 'Enter') pwBtn.click(); });

  let allRows = [];

  async function loadAppointments(){
    const tbody = document.getElementById('adminTbody');
    const emptyState = document.getElementById('adminEmpty');
    const noteBox = document.getElementById('adminNote');

    if (!SITE_CONFIG.GOOGLE_SCRIPT_URL) {
      noteBox.style.display = 'block';
      noteBox.innerHTML = 'No booking backend is connected yet, so there is nothing to show here. Open <code>assets/config.js</code> and set <code>GOOGLE_SCRIPT_URL</code> — see README.md for the 5-minute setup. Until then, appointments still reach you instantly by WhatsApp and Email.';
      emptyState.style.display = 'block';
      renderStats([]);
      return;
    }

    try {
      const res = await fetch(`${SITE_CONFIG.GOOGLE_SCRIPT_URL}?action=list`);
      const rows = await res.json();
      allRows = Array.isArray(rows) ? rows.reverse() : [];
      renderStats(allRows);
      renderTable(allRows);
    } catch (err) {
      noteBox.style.display = 'block';
      noteBox.innerHTML = 'Could not load appointment data. Please check that the Google Apps Script Web App is deployed with access set to "Anyone", and that the URL in <code>assets/config.js</code> is correct.';
      emptyState.style.display = 'block';
    }
  }

  function renderStats(rows){
    const total = rows.length;
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7*24*60*60*1000);
    const thisWeek = rows.filter(r => new Date(r.Timestamp || r.timestamp) >= weekAgo).length;
    const counts = {};
    rows.forEach(r => {
      const c = r.Concern || r.concern || 'Other';
      counts[c] = (counts[c] || 0) + 1;
    });
    const topConcern = Object.keys(counts).sort((a,b) => counts[b]-counts[a])[0] || '—';
    const whatsappCount = rows.filter(r => (r.Channel || r.channel) === 'WhatsApp').length;

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statWeek').textContent = thisWeek;
    document.getElementById('statTop').textContent = topConcern;
    document.getElementById('statWa').textContent = total ? Math.round((whatsappCount/total)*100) + '%' : '—';
  }

  function renderTable(rows){
    const tbody = document.getElementById('adminTbody');
    const emptyState = document.getElementById('adminEmpty');
    tbody.innerHTML = '';
    if (!rows.length){
      emptyState.style.display = 'block';
      return;
    }
    emptyState.style.display = 'none';
    rows.forEach(r => {
      const name = r.Name || r.name || '';
      const phone = r.Phone || r.phone || '';
      const date = r['Preferred Date'] || r.date || '—';
      const provider = r.Provider || r.provider || '';
      const concern = r.Concern || r.concern || '—';
      const message = r.Message || r.message || '';
      const timestamp = r.Timestamp || r.timestamp || '';
      const ref = r.Reference || r.ref || '—';
      const waNum = (phone || '').replace(/\D/g,'');

      // "Preferred Date" is stored as "YYYY-MM-DD at H:MM AM/PM" — split it back out for the release call
      let releaseDate = '', releaseTime = '';
      const m = /^(\d{4}-\d{2}-\d{2}) at (.+)$/.exec(date);
      if (m) { releaseDate = m[1]; releaseTime = m[2]; }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${formatDate(timestamp)}</td>
        <td><strong>${escapeHtml(name)}</strong><br><span style="font-family:'IBM Plex Mono',monospace;font-size:.72rem;color:var(--ink-soft);">${escapeHtml(ref)}</span></td>
        <td>${escapeHtml(phone)}</td>
        <td>${escapeHtml(date)}${provider ? `<br><span style="font-size:.75rem;color:var(--ink-soft);">${escapeHtml(provider)}</span>` : ''}</td>
        <td><span class="concern-pill">${escapeHtml(concern)}</span></td>
        <td>${escapeHtml(message).slice(0,80)}</td>
        <td>
          <div class="row-actions">
            <a class="wa" title="WhatsApp" target="_blank" rel="noopener" href="https://wa.me/${waNum}"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 20l1-5.4A8.5 8.5 0 1 1 21 11.5Z"/></svg></a>
            <a class="call" title="Call" href="tel:+${waNum}"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .6 3a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c1 .3 2 .5 3 .6a2 2 0 0 1 1.7 2Z"/></svg></a>
            ${(releaseDate && SITE_CONFIG.GOOGLE_SCRIPT_URL) ? `<button type="button" class="release" title="Free this slot (cancel / no-show)" data-ref="${escapeHtml(ref)}" data-date="${releaseDate}" data-time="${escapeHtml(releaseTime)}" data-provider="${escapeHtml(provider)}"><svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg></button>` : ''}
          </div>
        </td>`;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('button.release').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Free this time slot? It will become available again for other patients to book.')) return;
        btn.disabled = true;
        try {
          await fetch(SITE_CONFIG.GOOGLE_SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'release', ref: btn.dataset.ref, date: btn.dataset.date, time: btn.dataset.time, provider: btn.dataset.provider })
          });
          btn.closest('.row-actions').innerHTML += '<span style="font-size:.72rem;color:var(--whatsapp);font-weight:700;margin-left:4px;">Freed ✓</span>';
          btn.remove();
        } catch (err) {
          alert('Could not reach the booking backend. Please check your connection and try again.');
          btn.disabled = false;
        }
      });
    });
  }

  function formatDate(v){
    if (!v) return '—';
    const d = new Date(v);
    if (isNaN(d)) return String(v);
    return d.toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
  }
  function escapeHtml(s){
    return String(s || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }

  document.getElementById('adminSearch').addEventListener('input', applyFilters);
  document.getElementById('adminConcernFilter').addEventListener('change', applyFilters);

  function applyFilters(){
    const q = document.getElementById('adminSearch').value.toLowerCase();
    const concern = document.getElementById('adminConcernFilter').value;
    const filtered = allRows.filter(r => {
      const name = (r.Name || r.name || '').toLowerCase();
      const phone = (r.Phone || r.phone || '').toLowerCase();
      const rowConcern = r.Concern || r.concern || '';
      const matchesText = !q || name.includes(q) || phone.includes(q);
      const matchesConcern = !concern || rowConcern === concern;
      return matchesText && matchesConcern;
    });
    renderTable(filtered);
  }

  document.getElementById('adminExport').addEventListener('click', () => {
    if (!allRows.length) return;
    const headers = ['Timestamp','Name','Phone','Preferred Date','Concern','Message','Channel','Reference','Email'];
    const csvRows = [headers.join(',')];
    allRows.forEach(r => {
      const row = [
        r.Timestamp || r.timestamp || '',
        r.Name || r.name || '',
        r.Phone || r.phone || '',
        r['Preferred Date'] || r.date || '',
        r.Concern || r.concern || '',
        r.Message || r.message || '',
        r.Channel || r.channel || '',
        r.Reference || r.ref || '',
        r.Email || r.email || ''
      ].map(v => `"${String(v).replace(/"/g,'""')}"`);
      csvRows.push(row.join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'appointments.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('adminRefresh').addEventListener('click', loadAppointments);
  document.getElementById('adminPrint').addEventListener('click', () => window.print());
});
