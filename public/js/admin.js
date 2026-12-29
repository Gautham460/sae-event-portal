/**
 * Admin Management & Operations Portal
 * Role-Based Access Control & Authenticated Session Handler
 */

function updateAdminNavVisibility() {
  const adminLi = document.getElementById('nav-admin-li');
  const loggedBadge = document.getElementById('admin-logged-badge');
  const isAuth = API.isAdminAuthenticated();

  if (adminLi) {
    adminLi.style.display = isAuth ? 'inline-block' : 'none';
  }
  if (loggedBadge) {
    loggedBadge.style.display = isAuth ? 'inline-flex' : 'none';
  }
}

async function handleAdminLogin(event) {
  event.preventDefault();

  const userInput = document.getElementById('admin-user-input');
  const passInput = document.getElementById('admin-pass-input');
  const submitBtn = event.target.querySelector('button[type="submit"]');

  const username = userInput ? userInput.value.trim() : '';
  const password = passInput ? passInput.value : '';

  if (!username || !password) {
    showToast('Please enter both administrator username and passcode', 'error');
    return;
  }

  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Verifying Credentials...';

  try {
    const res = await API.loginAdmin(username, password);
    showToast(res.message || 'Authentication successful! Welcome, Organizer.', 'success');

    // Reveal dashboard and update nav
    document.getElementById('admin-auth-gate').style.display = 'none';
    document.getElementById('admin-dashboard-content').style.display = 'block';
    updateAdminNavVisibility();

    // Clear password input for security
    if (passInput) passInput.value = '';

    await loadAdminDashboard();
  } catch (err) {
    showToast(err.message || 'Access Denied: Invalid credentials.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

async function handleAdminLogout() {
  await API.logoutAdmin();
  showToast('Organizer session ended. Signed out securely.', 'info');

  const gate = document.getElementById('admin-auth-gate');
  const content = document.getElementById('admin-dashboard-content');
  const passInput = document.getElementById('admin-pass-input');

  if (gate) gate.style.display = 'block';
  if (content) content.style.display = 'none';
  if (passInput) passInput.value = '';

  updateAdminNavVisibility();
  if (typeof switchView === 'function') {
    switchView('home');
  }
}

async function loadAdminDashboard() {
  const gate = document.getElementById('admin-auth-gate');
  const content = document.getElementById('admin-dashboard-content');

  // Verify authentication first
  if (!API.isAdminAuthenticated()) {
    if (gate) gate.style.display = 'block';
    if (content) content.style.display = 'none';
    updateAdminNavVisibility();
    return;
  }

  // User is authenticated
  if (gate) gate.style.display = 'none';
  if (content) content.style.display = 'block';
  updateAdminNavVisibility();

  try {
    const statsRes = await API.getStats();
    const stats = statsRes.data;

    if (document.getElementById('adm-total-events')) document.getElementById('adm-total-events').textContent = stats.total_events || 0;
    if (document.getElementById('adm-total-regs')) document.getElementById('adm-total-regs').textContent = stats.total_registrations || 0;
    if (document.getElementById('adm-total-members')) document.getElementById('adm-total-members').textContent = stats.total_members || 0;
    if (document.getElementById('adm-checked-in')) document.getElementById('adm-checked-in').textContent = stats.checked_in_count || 0;
    if (document.getElementById('adm-capacity')) document.getElementById('adm-capacity').textContent = `${stats.capacity_utilization || 0}%`;

    // Populate event filter
    const eventsRes = await API.getEvents();
    const select = document.getElementById('admin-event-filter');
    if (select) {
      const currentValue = select.value;
      select.innerHTML = '<option value="All">All Events</option>';
      eventsRes.data.forEach(evt => {
        const opt = document.createElement('option');
        opt.value = evt.id;
        opt.textContent = evt.title;
        select.appendChild(opt);
      });
      select.value = currentValue;
    }

    await loadAdminRegistrations();
    await loadAdminMemberships();
  } catch (err) {
    console.error('Error loading admin dashboard:', err);
    if (err.message && err.message.toLowerCase().includes('unauthorized')) {
      showToast('Admin session expired. Please authenticate again.', 'error');
      handleAdminLogout();
    }
  }
}

let currentAdminRegistrations = [];
let currentAdminMembers = [];

async function loadAdminRegistrations() {
  const tbody = document.getElementById('admin-registrations-tbody');
  if (!tbody) return;

  const eventFilter = document.getElementById('admin-event-filter')?.value;
  const search = document.getElementById('admin-search-input')?.value.trim();

  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading attendee roster...</td></tr>';

  try {
    const params = {};
    if (eventFilter && eventFilter !== 'All') params.event_id = eventFilter;
    if (search) params.search = search;

    const res = await API.getRegistrations(params);
    const regs = res.data;
    currentAdminRegistrations = regs || [];

    if (!regs || regs.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No attendee registrations matching criteria.</td></tr>';
      return;
    }

    tbody.innerHTML = regs.map(reg => `
      <tr id="row-reg-${reg.id}">
        <td>
          <div style="font-weight:700; color:var(--navy-dark);">${reg.full_name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${reg.email} &bull; ${reg.phone}</div>
          <div style="font-size:0.72rem; color:var(--blue-accent); font-weight:600;">${reg.team_name_division || reg.team_name || 'Individual'}</div>
          ${reg.area_of_interest ? `<div style="margin-top:0.35rem;"><span style="background:#DBEAFE; color:#1E40AF; font-size:0.68rem; font-weight:700; padding:0.15rem 0.5rem; border-radius:10px;">🎯 ${reg.area_of_interest}</span></div>` : ''}
          ${reg.experience ? `<div style="font-size:0.72rem; color:#334155; margin-top:0.3rem; background:#F8FAFC; padding:0.25rem 0.45rem; border-radius:4px; border:1px solid #E2E8F0;" title="${reg.experience}"><strong>Exp:</strong> ${reg.experience}</div>` : ''}
          ${reg.past_activities ? `<div style="font-size:0.7rem; color:#475569; margin-top:0.2rem; background:#F8FAFC; padding:0.2rem 0.45rem; border-radius:4px; border:1px solid #E2E8F0;" title="${reg.past_activities}"><strong>Past:</strong> ${reg.past_activities}</div>` : ''}
        </td>
        <td style="font-size:0.85rem;">${reg.college}</td>
        <td>
          <div style="font-weight:600; font-size:0.85rem;">${reg.event_title || 'Collegiate Event'}</div>
          <div style="font-size:0.72rem; color:var(--text-muted);">${reg.pass_category || reg.ticket_tier || 'Pass'}</div>
        </td>
        <td>
          <div style="font-family:var(--font-mono); font-weight:800; color:var(--blue-primary); font-size:0.92rem; letter-spacing:0.04em; background:var(--blue-soft); padding:0.25rem 0.55rem; border-radius:5px; display:inline-block; border:1px solid rgba(0,98,255,0.2);">
            ${reg.candidate_id || reg.unique_id || reg.pass_code || reg.ticket_code || reg.id || 'N/A'}
          </div>
        </td>
        <td>
          <span style="background:#ECFDF5; color:#065F46; font-size:0.72rem; padding:0.22rem 0.5rem; border-radius:4px; font-weight:700; display:inline-flex; align-items:center; gap:0.25rem;">
            ✓ Registered Attendee
          </span>
          <div style="font-size:0.68rem; color:var(--text-muted); margin-top:0.2rem;">Complimentary Access (&#8377;0)</div>
        </td>
        <td>
          <span class="checkin-badge ${reg.checked_in ? 'checked' : 'pending'}" id="badge-${reg.id}">
            ${reg.checked_in ? '✓ Checked In' : '⌛ Pending'}
          </span>
        </td>
        <td>
          <button class="btn btn-sm ${reg.checked_in ? 'btn-secondary' : 'btn-primary'}" 
                  id="btn-checkin-${reg.id}" 
                  onclick="handleToggleCheckIn('${reg.id}')">
            ${reg.checked_in ? 'Undo Check-In' : 'Check In Attendee'}
          </button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    if (err.message && err.message.toLowerCase().includes('unauthorized')) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:#EF4444;">🔒 Admin session expired. Please sign in again.</td></tr>`;
      handleAdminLogout();
    } else {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:#EF4444;">Error loading attendee records: ${err.message}</td></tr>`;
    }
  }
}

async function handleToggleCheckIn(regId) {
  const btn = document.getElementById(`btn-checkin-${regId}`);
  if (btn) btn.disabled = true;

  try {
    const res = await API.toggleCheckIn(regId);
    const updated = res.data;

    showToast(res.message, 'success');

    // Update UI dynamically without full page refresh
    const badge = document.getElementById(`badge-${regId}`);
    if (badge) {
      badge.className = `checkin-badge ${updated.checked_in ? 'checked' : 'pending'}`;
      badge.innerHTML = updated.checked_in ? '✓ Checked In' : '⌛ Pending';
    }

    if (btn) {
      btn.className = `btn btn-sm ${updated.checked_in ? 'btn-secondary' : 'btn-primary'}`;
      btn.textContent = updated.checked_in ? 'Undo Check-In' : 'Check In Attendee';
      btn.disabled = false;
    }

    // Refresh KPI counters
    const statsRes = await API.getStats();
    if (document.getElementById('adm-checked-in')) {
      document.getElementById('adm-checked-in').textContent = statsRes.data.checked_in_count || 0;
    }
  } catch (err) {
    showToast(err.message || 'Failed to update attendee check-in state', 'error');
    if (btn) btn.disabled = false;
  }
}

function openCreateEventModal() {
  document.getElementById('create-event-form').reset();
  const dateInput = document.getElementById('ce-date');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 7);
    dateInput.value = tomorrow.toISOString().split('T')[0];
  }
  openModal('modal-create-event');
}

async function handleCreateEvent(event) {
  event.preventDefault();

  const title = document.getElementById('ce-title').value.trim();
  const category = document.getElementById('ce-category').value;
  const badge = document.getElementById('ce-badge').value.trim() || 'New';
  const date = document.getElementById('ce-date').value;
  const time = document.getElementById('ce-time').value.trim();
  const venue = document.getElementById('ce-venue').value.trim();
  const fee = Number(document.getElementById('ce-fee').value);
  const maxCapacity = Number(document.getElementById('ce-capacity').value);
  const description = document.getElementById('ce-description').value.trim();

  const submitBtn = event.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Publishing...';

  try {
    const payload = {
      title,
      category,
      badge,
      date,
      end_date: date,
      time,
      venue,
      fee,
      max_capacity: maxCapacity,
      current_capacity: 0,
      description,
      banner_url: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
      status: "Registration Open",
      tiers: [
        { name: "Standard Delegate Entry", price: fee, description: "Full event delegate access" },
        { name: "VIP Trackside Access", price: Math.round(fee * 1.5), description: "Paddock tour & event merchandise" }
      ]
    };

    const res = await API.createEvent(payload);
    showToast('New event created and added to catalog!', 'success');
    closeModal('modal-create-event');

    // Reload lists
    if (typeof loadAllEvents === 'function') loadAllEvents();
    if (typeof loadAdminDashboard === 'function') loadAdminDashboard();
  } catch (err) {
    showToast(err.message || 'Failed to create event', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Publish Event to Catalog →';
  }
}

async function exportRegistrationsCSV() {
  try {
    showToast('Preparing attendee export...', 'info');
    const token = API.getAdminToken();
    const res = await fetch('/api/registrations/export/csv', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!res.ok) {
      if (res.status === 401) {
        throw new Error('Unauthorized session. Please authenticate.');
      }
      throw new Error('Export download failed');
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SAE_FISAT_Registrations_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    showToast('Attendee roster CSV downloaded!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function exportMembersCSV() {
  try {
    showToast('Preparing membership roster export...', 'info');
    const token = API.getAdminToken();
    const res = await fetch('/api/memberships/export/csv', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!res.ok) {
      if (res.status === 401) {
        throw new Error('Unauthorized session. Please authenticate.');
      }
      throw new Error('Export download failed');
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SAE_FISAT_Collegiate_Members_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    showToast('Collegiate Member Roster CSV downloaded!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function switchAdminTab(tabName) {
  const panelRegs = document.getElementById('admin-panel-regs');
  const panelMembers = document.getElementById('admin-panel-members');
  const panelTeams = document.getElementById('admin-panel-teams');
  const panelEvents = document.getElementById('admin-panel-events');
  const panelEmails = document.getElementById('admin-panel-emails');
  const panelExecom = document.getElementById('admin-panel-execom');

  const btnRegs = document.getElementById('admin-tab-regs');
  const btnMembers = document.getElementById('admin-tab-members');
  const btnTeams = document.getElementById('admin-tab-teams');
  const btnEvents = document.getElementById('admin-tab-events');
  const btnEmails = document.getElementById('admin-tab-emails');
  const btnExecom = document.getElementById('admin-tab-execom');

  [panelRegs, panelMembers, panelTeams, panelEvents, panelEmails, panelExecom].forEach(p => { if (p) p.style.display = 'none'; });
  [btnRegs, btnMembers, btnTeams, btnEvents, btnEmails, btnExecom].forEach(b => { if (b) b.classList.remove('active'); });

  if (tabName === 'members') {
    if (panelMembers) panelMembers.style.display = 'block';
    if (btnMembers) btnMembers.classList.add('active');
    loadAdminMemberships();
  } else if (tabName === 'teams') {
    if (panelTeams) panelTeams.style.display = 'block';
    if (btnTeams) btnTeams.classList.add('active');
    if (typeof loadAdminTeams === 'function') loadAdminTeams();
  } else if (tabName === 'events') {
    if (panelEvents) panelEvents.style.display = 'block';
    if (btnEvents) btnEvents.classList.add('active');
    if (typeof loadAdminEvents === 'function') loadAdminEvents();
  } else if (tabName === 'execom') {
    if (panelExecom) panelExecom.style.display = 'block';
    if (btnExecom) btnExecom.classList.add('active');
    loadAdminExecom();
  } else if (tabName === 'emails') {
    if (panelEmails) panelEmails.style.display = 'block';
    if (btnEmails) btnEmails.classList.add('active');
    loadAdminEmails();
  } else {
    if (panelRegs) panelRegs.style.display = 'block';
    if (btnRegs) btnRegs.classList.add('active');
    loadAdminRegistrations();
  }
}

async function loadAdminEmails() {
  const tbody = document.getElementById('admin-emails-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:2rem; color:var(--text-muted);">Fetching email dispatch records...</td></tr>';

  try {
    const token = API.getAdminToken();
    const res = await fetch('/api/admin/emails/outbox', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await res.json();
    const emails = data.data || [];

    if (emails.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:2rem; color:var(--text-muted);">No emails dispatched yet. New registrations will automatically log here and sync with saefisat@gmail.com.</td></tr>';
      return;
    }

    tbody.innerHTML = emails.map(e => `
      <tr>
        <td style="font-family:var(--font-mono); font-size:0.75rem; color:var(--text-muted); white-space:nowrap;">
          ${new Date(e.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
        </td>
        <td>
          <div style="font-weight:700; color:var(--navy-dark); font-size:0.85rem;">
            ${e.to === 'saefisat@gmail.com' ? '🛡️ saefisat@gmail.com (Headquarters Alert)' : `👤 ${e.to}`}
          </div>
          <div style="font-size:0.72rem; color:var(--text-muted);">${e.from}</div>
        </td>
        <td>
          <div style="font-weight:600; font-size:0.85rem; color:var(--blue-accent);">${e.subject}</div>
        </td>
        <td>
          <span style="font-size:0.72rem; background:var(--blue-soft); color:var(--blue-primary); padding:0.2rem 0.5rem; border-radius:4px; font-weight:700; display:inline-block;">
            ${e.type || 'Automated Alert'}
          </span>
          ${e.reference_id ? `<div style="font-family:var(--font-mono); font-size:0.7rem; color:var(--text-muted); margin-top:0.2rem;">Ref: ${e.reference_id}</div>` : ''}
        </td>
        <td>
          <span class="checkin-badge checked" style="font-size:0.72rem;">
            ✓ ${e.status}
          </span>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:2rem; color:#EF4444;">Error loading emails: ${err.message}</td></tr>`;
  }
}

async function loadAdminMemberships() {
  const tbody = document.getElementById('admin-members-tbody');
  if (!tbody) return;

  const tierFilter = document.getElementById('admin-member-tier-filter')?.value;
  const search = document.getElementById('admin-member-search-input')?.value.trim();

  tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading collegiate membership roster...</td></tr>';

  try {
    const params = {};
    if (tierFilter && tierFilter !== 'All') params.tier = tierFilter;
    if (search) params.search = search;

    const res = await API.getMemberships(params);
    const members = res.data;
    currentAdminMembers = members || [];

    if (!members || members.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:2rem; color:var(--text-muted);">No members matching current criteria.</td></tr>';
      return;
    }

    tbody.innerHTML = members.map(m => `
      <tr id="row-mem-${m.id}">
        <td>
          <div style="font-weight:700; color:var(--navy-dark);">${m.full_name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${m.email} &bull; ${m.phone}</div>
        </td>
        <td>
          ${m.sae_id ? `
            <div>
              <code style="font-family:var(--font-mono); font-weight:800; color:var(--blue-primary); background:var(--blue-soft); padding:0.25rem 0.55rem; border-radius:4px; font-size:0.88rem; letter-spacing:0.04em; border:1px solid rgba(0,98,255,0.2); display:inline-block;">
                ${m.sae_id}
              </code>
            </div>
            <button class="btn btn-sm btn-outline" style="font-size:0.7rem; padding:0.2rem 0.5rem; margin-top:0.35rem;" onclick="openAssignSaeIdModal('${m.id}')">
              ✏️ Edit SAE ID
            </button>
          ` : `
            <div style="background:#FEF3C7; color:#92400E; font-size:0.72rem; padding:0.22rem 0.5rem; border-radius:4px; font-weight:700; border:1px dashed #F59E0B; margin-bottom:0.35rem; display:inline-block;">
              ⚠️ Pending Chairman Entry
            </div>
            <div>
              <button class="btn btn-sm btn-primary" style="font-size:0.75rem; padding:0.3rem 0.65rem; font-weight:700; background:var(--blue-primary); color:#fff; display:inline-flex; align-items:center; gap:0.25rem;" onclick="openAssignSaeIdModal('${m.id}')">
                ➕ Enter SAE 9-ID
              </button>
            </div>
          `}
        </td>
        <td>
          <span style="font-family:var(--font-mono); font-weight:600; font-size:0.85rem; color:var(--navy-dark);">
            ${m.student_id || 'N/A'}
          </span>
        </td>
        <td style="font-size:0.85rem;">
          <div style="font-weight:600;">${m.department}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${m.year}</div>
        </td>
        <td>
          <div style="font-weight:700; font-size:0.85rem; color:var(--blue-accent);">SAE Chapter Member</div>
          <div style="font-size:0.72rem; color:var(--text-muted);">${m.preferred_division && !m.preferred_division.includes('FRC') ? m.preferred_division : 'Full Chapter &bull; Universal 9 Divisions'}</div>
        </td>
        <td>
          ${m.payment_screenshot ? `
            <button class="proof-view-btn" onclick="openPaymentProofModal('${m.id}', 'membership')">
              📸 View Proof
            </button>
            ${m.transaction_id ? `<div style="font-size:0.68rem; font-family:var(--font-mono); color:var(--text-muted); margin-top:0.25rem;">UTR: ${m.transaction_id}</div>` : ''}
          ` : `
            <span style="background:#FEF3C7; color:#92400E; font-size:0.72rem; padding:0.2rem 0.5rem; border-radius:4px; font-weight:700; display:inline-block;">Pending Receipt</span>
            ${m.transaction_id ? `<div style="font-size:0.68rem; font-family:var(--font-mono); color:var(--text-muted); margin-top:0.25rem;">UTR: ${m.transaction_id}</div>` : ''}
          `}
          <div style="font-family:var(--font-mono); font-weight:700; color:var(--blue-primary); font-size:0.8rem; margin-top:0.25rem;">&#8377; ${m.amount_paid}</div>
        </td>
        <td>
          <span class="checkin-badge ${m.status.includes('Active') ? 'checked' : 'pending'}" id="mem-status-badge-${m.id}">
            ${m.status}
          </span>
        </td>
        <td>
          <div style="display:flex; flex-direction:column; gap:0.35rem;">
            <button class="btn btn-sm ${m.status.includes('Active') ? 'btn-secondary' : 'btn-primary'}"
                    id="btn-mem-status-${m.id}"
                    onclick="handleToggleMemberStatus('${m.id}', '${m.status}')">
              ${m.status.includes('Active') ? 'Mark In Review' : 'Approve & Verify'}
            </button>
            <button class="btn btn-sm btn-outline" style="font-size:0.72rem; padding:0.22rem 0.45rem;" onclick="openAssignSaeIdModal('${m.id}')">
              ${m.sae_id ? '🆔 Update ID' : '➕ Assign SAE ID'}
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    if (err.message && err.message.toLowerCase().includes('unauthorized')) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:2rem; color:#EF4444;">🔒 Admin session expired. Please sign in again.</td></tr>`;
      handleAdminLogout();
    } else {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:2rem; color:#EF4444;">Error loading members: ${err.message}</td></tr>`;
    }
  }
}

async function handleToggleMemberStatus(memberId, currentStatus) {
  const btn = document.getElementById(`btn-mem-status-${memberId}`);
  if (btn) btn.disabled = true;

  const nextStatus = currentStatus.includes('Active') ? 'Pending Review' : 'Active / Verified';

  try {
    const res = await API.updateMembershipStatus(memberId, nextStatus);
    showToast(res.message, 'success');

    // Update UI badge and button
    const badge = document.getElementById(`mem-status-badge-${memberId}`);
    if (badge) {
      badge.className = `checkin-badge ${nextStatus.includes('Active') ? 'checked' : 'pending'}`;
      badge.textContent = nextStatus;
    }

    if (btn) {
      btn.className = `btn btn-sm ${nextStatus.includes('Active') ? 'btn-secondary' : 'btn-primary'}`;
      btn.textContent = nextStatus.includes('Active') ? 'Mark In Review' : 'Approve & Verify';
      btn.setAttribute('onclick', `handleToggleMemberStatus('${memberId}', '${nextStatus}')`);
      btn.disabled = false;
    }

    const statsRes = await API.getStats();
    if (document.getElementById('adm-total-members')) {
      document.getElementById('adm-total-members').textContent = statsRes.data.total_members || 0;
    }
  } catch (err) {
    showToast(err.message || 'Failed to update member status', 'error');
    if (btn) btn.disabled = false;
  }
}

async function handleResetDatabase() {
  if (!confirm('Are you sure you want to reset the database to the initial collegiate sample dataset?')) {
    return;
  }

  try {
    await API.resetDatabase();
    showToast('Database reset to collegiate seed dataset!', 'success');
    if (typeof initApp === 'function') initApp();
    if (typeof loadAdminDashboard === 'function') loadAdminDashboard();
  } catch (err) {
    showToast(err.message || 'Failed to reset database', 'error');
  }
}

// Check auth state on initial script execution
document.addEventListener('DOMContentLoaded', () => {
  updateAdminNavVisibility();
});


// Open Modal for Chairman to Enter or Edit Official 9-Digit SAE ID
function openAssignSaeIdModal(memberId) {
  const member = currentAdminMembers.find(m => m.id === memberId || m.membership_id === memberId);
  if (!member) {
    showToast('Member details not found. Please refresh list.', 'error');
    return;
  }

  document.getElementById('msae-member-id').value = member.id;
  document.getElementById('msae-input-id').value = member.sae_id || '';
  
  const statusSelect = document.getElementById('msae-status');
  if (statusSelect) {
    statusSelect.value = (member.status && member.status.includes('Active')) ? 'Active / Verified' : 'Active / Verified';
  }

  const emailCheck = document.getElementById('msae-send-email');
  if (emailCheck) emailCheck.checked = true;

  const summary = document.getElementById('msae-member-summary');
  if (summary) {
    summary.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.5rem;">
        <div>
          <strong style="color:var(--navy-dark); font-size:1.02rem;">${member.full_name}</strong>
          <div style="color:var(--text-muted); font-size:0.78rem;">${member.email} &bull; ${member.phone}</div>
        </div>
        <span class="checkin-badge ${member.status.includes('Active') ? 'checked' : 'pending'}" style="font-size:0.72rem;">
          ${member.status}
        </span>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.5rem; font-size:0.78rem; border-top:1px solid #E2E8F0; padding-top:0.45rem; margin-top:0.45rem;">
        <div><strong>Student Roll:</strong> <span style="font-family:var(--font-mono); color:var(--blue-primary); font-weight:700;">${member.student_id || 'N/A'}</span></div>
        <div><strong>Department:</strong> ${member.department} (${member.year})</div>
        <div><strong>Chapter Scope:</strong> Universal 9 Divisions</div>
        <div><strong>Current SAE ID:</strong> ${member.sae_id ? `<code style="font-family:var(--font-mono); font-weight:800; color:var(--blue-primary); background:var(--blue-soft); padding:0.15rem 0.4rem; border-radius:3px;">${member.sae_id}</code>` : '<span style="color:#D97706; font-weight:700;">⚠️ Not Yet Entered</span>'}</div>
      </div>
    `;
  }

  const modalTitle = document.getElementById('msae-modal-title');
  if (modalTitle) {
    modalTitle.textContent = member.sae_id ? `Edit SAE 9-ID for ${member.full_name}` : `Enter SAE 9-ID for ${member.full_name}`;
  }

  openModal('modal-assign-sae-id');
  setTimeout(() => {
    const input = document.getElementById('msae-input-id');
    if (input) {
      input.focus();
      if (input.value) input.select();
    }
  }, 100);
}

async function handleSaveMemberSaeId(event) {
  event.preventDefault();

  const memberId = document.getElementById('msae-member-id').value;
  const inputEl = document.getElementById('msae-input-id');
  const rawId = inputEl ? inputEl.value.trim() : '';
  const cleanId = rawId.replace(/\D/g, '');
  const status = document.getElementById('msae-status')?.value || 'Active / Verified';
  const sendEmail = document.getElementById('msae-send-email')?.checked ?? true;

  if (!cleanId || cleanId.length < 5) {
    showToast('Please enter a valid official SAE India Member ID (at least 7-9 digits from saeindia.org).', 'error');
    if (inputEl) inputEl.focus();
    return;
  }

  const saveBtn = document.getElementById('btn-save-sae-id');
  const origText = saveBtn ? saveBtn.innerHTML : 'Saving...';
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = 'Saving & Syncing Portal...';
  }

  try {
    const res = await API.updateMemberSaeId(memberId, cleanId, status, sendEmail);
    showToast(`✓ Official SAE ID '${cleanId}' assigned to ${res.data?.full_name || 'member'}!`, 'success');
    closeModal('modal-assign-sae-id');

    // Reload memberships and registrations tables and stats
    await loadAdminMemberships();
    if (typeof loadAdminRegistrations === 'function') loadAdminRegistrations();
    if (typeof loadStats === 'function') loadStats();
  } catch (err) {
    showToast(err.message || 'Failed to assign SAE ID', 'error');
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = origText;
    }
  }
}

// Load Teams in Admin
async function loadAdminTeams() {
  const tbody = document.getElementById('admin-teams-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading competition teams...</td></tr>';

  try {
    const res = await API.getTeams();
    let teams = res.data || [];
    const search = (document.getElementById('admin-teams-search')?.value || '').toLowerCase().trim();

    if (search) {
      teams = teams.filter(function(t) {
        return (t.name || '').toLowerCase().includes(search) ||
               (t.lead_name || '').toLowerCase().includes(search) ||
               (t.vehicle_type || '').toLowerCase().includes(search);
      });
    }

    if (teams.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:2rem; color:var(--text-muted);">No teams found matching search.</td></tr>';
      return;
    }

    tbody.innerHTML = teams.map(function(t) {
      return `
        <tr id="row-team-${t.id}">
          <td>
            <div style="font-weight:700; color:var(--navy-dark);">${t.name}</div>
            <div style="font-size:0.75rem; color:var(--text-muted);">${t.competition || ''}</div>
          </td>
          <td>
            <span class="checkin-badge checked" style="font-size:0.72rem;">${t.vehicle_type || t.category_badge}</span>
          </td>
          <td>
            <div style="font-weight:700; color:var(--blue-primary);">${t.lead_name}</div>
          </td>
          <td>
            <a href="mailto:${t.lead_contact}" style="font-size:0.82rem; color:var(--blue-accent); text-decoration:none;">${t.lead_contact}</a>
          </td>
          <td>
            <span style="font-family:var(--font-mono); font-weight:700; font-size:0.95rem; color:var(--navy-dark);">${t.members_count}</span> Engineers
          </td>
          <td>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              <button class="btn btn-sm btn-primary" onclick="openTeamRosterModal('${t.id}')" style="padding:0.3rem 0.65rem; font-size:0.75rem;">
                👥 Members (${t.members_count || 0})
              </button>
              <button class="btn btn-sm btn-secondary" onclick="openEditTeamModal('${t.id}')" style="padding:0.3rem 0.65rem; font-size:0.75rem;">
                ✏️ Edit
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:2rem; color:#EF4444;">Failed to load teams: ' + err.message + '</td></tr>';
  }
}

// Team Member Roster Modal Handlers
let currentRosterTeamId = null;

async function openTeamRosterModal(teamId) {
  currentRosterTeamId = teamId;
  try {
    const teamRes = await API.getTeamById(teamId);
    const team = teamRes.data;

    document.getElementById('trm-modal-title').textContent = `${team.name} — Member Roster`;
    document.getElementById('trm-team-subtitle').textContent = `Division: ${team.vehicle_type} (${team.competition}) • Team Lead: ${team.lead_name} (${team.lead_contact})`;
    document.getElementById('trm-team-id').value = team.id;

    await loadTeamRosterMembers(teamId);
    openModal('modal-team-roster');
  } catch (err) {
    showToast('Failed to open roster: ' + err.message, 'error');
  }
}

async function loadTeamRosterMembers(teamId) {
  const container = document.getElementById('trm-members-list');
  if (!container) return;
  container.innerHTML = '<div style="text-align:center; padding:1.5rem; color:#64748B;">Loading members...</div>';

  try {
    const res = await API.getTeamMembers(teamId);
    const members = res.data || [];

    if (members.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:1.75rem 1rem; background:#F8FAFC; border:1px dashed #CBD5E1; border-radius:8px; color:#64748B;">
          <div style="font-size:1.6rem; margin-bottom:0.35rem;">👥</div>
          <strong style="color:var(--navy-dark); font-size:0.9rem;">No members in this roster yet.</strong>
          <p style="font-size:0.78rem; margin:0.25rem 0 0;">Add your first member using the form below, or have candidates apply online.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="font-size:0.82rem; font-weight:800; color:var(--navy-dark); margin-bottom:0.6rem; display:flex; justify-content:space-between; align-items:center;">
        <span>Official Active Roster (${members.length} Engineers)</span>
        <span style="font-size:0.72rem; color:var(--text-muted); font-weight:400;">Each member has an assigned unique candidate ID</span>
      </div>
      <div style="max-height: 250px; overflow-y: auto; display:flex; flex-direction:column; gap:0.55rem; padding-right:0.3rem;">
        ${members.map(m => `
          <div style="background:#fff; border:1px solid #E2E8F0; border-radius:6px; padding:0.75rem 0.9rem; display:flex; justify-content:space-between; align-items:center; gap:0.75rem;">
            <div>
              <div style="font-weight:700; color:var(--navy-dark); font-size:0.92rem;">
                ${m.name}
                <span style="font-size:0.72rem; color:#1D4ED8; background:#DBEAFE; padding:0.15rem 0.5rem; border-radius:10px; font-weight:700; margin-left:0.4rem;">${m.unique_id || 'TM-ID'}</span>
              </div>
              <div style="font-size:0.78rem; color:#0062FF; font-weight:600; margin-top:0.15rem;">
                🛠️ ${m.role || 'Division Engineer'}
              </div>
              <div style="font-size:0.74rem; color:#64748B; margin-top:0.15rem;">
                ${m.department || ''} &bull; ${m.academic_year || ''} ${m.email ? `&bull; ✉️ ${m.email}` : ''} ${m.phone ? `&bull; 📞 ${m.phone}` : ''}
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-outline" onclick="handleRemoveTeamMember('${teamId}', '${m.id}')" style="color:#EF4444; border-color:#FECACA; padding:0.25rem 0.6rem; font-size:0.75rem;" title="Remove from Roster">
              🗑️
            </button>
          </div>
        `).join('')}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div style="color:#EF4444; padding:1rem;">Failed to load members: ${err.message}</div>`;
  }
}

async function handleAddTeamMember(event) {
  event.preventDefault();
  const teamId = document.getElementById('trm-team-id').value;
  const name = document.getElementById('trm-input-name').value.trim();
  const role = document.getElementById('trm-input-role').value.trim();
  const dept = document.getElementById('trm-input-dept').value;
  const year = document.getElementById('trm-input-year').value;
  const email = document.getElementById('trm-input-email').value.trim();
  const phone = document.getElementById('trm-input-phone').value.trim();

  if (!name || !role) {
    showToast('Please enter member name and subsystem role.', 'error');
    return;
  }

  const btn = event.target.querySelector('button[type="submit"]');
  btn.disabled = true;

  try {
    const res = await API.addTeamMember(teamId, {
      name,
      role,
      department: dept,
      academic_year: year,
      email,
      phone
    });

    showToast(`✓ Added ${name} to roster! Unique ID: ${res.data.unique_id}`, 'success');
    event.target.reset();
    await loadTeamRosterMembers(teamId);
    if (typeof loadAdminTeams === 'function') loadAdminTeams();
  } catch (err) {
    showToast(err.message || 'Failed to add member', 'error');
  } finally {
    btn.disabled = false;
  }
}

async function handleRemoveTeamMember(teamId, memberId) {
  if (!confirm('Are you sure you want to remove this member from the team roster?')) return;
  try {
    await API.removeTeamMember(teamId, memberId);
    showToast('Member removed from team roster.', 'success');
    await loadTeamRosterMembers(teamId);
    if (typeof loadAdminTeams === 'function') loadAdminTeams();
  } catch (err) {
    showToast(err.message || 'Failed to remove member', 'error');
  }
}

// Edit Team Modal Handlers
let currentEditTeamData = null;

async function openEditTeamModal(teamId) {
  try {
    const res = await API.getTeamById(teamId);
    const team = res.data;
    currentEditTeamData = team;

    document.getElementById('et-team-id').value = team.id;
    document.getElementById('et-team-name').value = team.name;
    document.getElementById('et-lead-name').value = team.lead_name;
    document.getElementById('et-lead-contact').value = team.lead_contact;
    document.getElementById('et-members-count').value = team.members_count;
    document.getElementById('et-modal-title').textContent = 'Edit ' + team.name + ' Details';

    openModal('modal-edit-team');
  } catch (err) {
    showToast('Failed to open team details: ' + err.message, 'error');
  }
}

async function handleSaveTeam(event) {
  event.preventDefault();
  const id = document.getElementById('et-team-id').value;
  const name = document.getElementById('et-team-name').value.trim();
  const leadName = document.getElementById('et-lead-name').value.trim();
  const leadContact = document.getElementById('et-lead-contact').value.trim();
  const membersCount = Number(document.getElementById('et-members-count').value);

  const submitBtn = event.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    const payload = {
      name: name,
      lead_name: leadName,
      lead_contact: leadContact,
      members_count: membersCount
    };

    await API.updateTeam(id, payload);
    showToast('Team ' + name + ' updated successfully!', 'success');
    closeModal('modal-edit-team');

    // Refresh views
    loadAdminTeams();
    if (typeof loadTeams === 'function') loadTeams();
    if (typeof loadStats === 'function') loadStats();
  } catch (err) {
    showToast(err.message || 'Failed to update team', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Changes & Update Portal →';
  }
}

// Load Events in Admin
async function loadAdminEvents() {
  const tbody = document.getElementById('admin-events-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading event catalog...</td></tr>';

  try {
    const res = await API.getEvents();
    let events = res.data || [];
    const search = (document.getElementById('admin-events-search')?.value || '').toLowerCase().trim();

    if (search) {
      events = events.filter(function(e) {
        return (e.title || '').toLowerCase().includes(search) ||
               (e.team || '').toLowerCase().includes(search) ||
               (e.venue || '').toLowerCase().includes(search);
      });
    }

    tbody.innerHTML = events.map(function(e) {
      const spotsLeft = Math.max(0, (e.max_capacity || 0) - (e.current_capacity || 0));
      const isFull = spotsLeft === 0;

      return `
        <tr id="row-evt-${e.id}">
          <td>
            <div style="font-weight:700; color:var(--navy-dark);">${e.title}</div>
            <div style="font-size:0.75rem; color:var(--text-muted);">${e.category}</div>
          </td>
          <td>
            <span class="badge" style="background:var(--blue-soft); color:var(--blue-primary); font-weight:700;">${e.team || 'Collegiate'}</span>
          </td>
          <td>
            <div style="font-size:0.85rem; font-weight:600;">${e.date}</div>
            <div style="font-size:0.75rem; color:var(--text-muted);">${e.venue.split(',')[0]}</div>
          </td>
          <td>
            <span style="font-family:var(--font-mono); font-weight:700; color:var(--blue-primary); font-size:0.95rem;">${e.current_capacity} / ${e.max_capacity}</span>
            <span style="font-size:0.75rem; color:var(--text-muted);">${isFull ? '(Full)' : '(" + spotsLeft + " left)'}</span>
          </td>
          <td>
            <span class="checkin-badge ${isFull ? 'pending' : 'checked'}">${e.status || (isFull ? 'Fully Booked' : 'Open')}</span>
          </td>
          <td>
            <button class="btn btn-sm btn-secondary" onclick="openEditEventModal('${e.id}')">
              ⚙️ Capacity
            </button>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:2rem; color:#EF4444;">Failed to load events: ' + err.message + '</td></tr>';
  }
}

// Edit Event Capacity Handlers
async function openEditEventModal(eventId) {
  try {
    const res = await API.getEventById(eventId);
    const evt = res.data;

    document.getElementById('ee-event-id').value = evt.id;
    document.getElementById('ee-event-title').value = evt.title;
    document.getElementById('ee-current-capacity').value = evt.current_capacity || 0;
    document.getElementById('ee-max-capacity').value = evt.max_capacity || 100;
    document.getElementById('ee-status').value = evt.status || 'Registration Open';

    openModal('modal-edit-event');
  } catch (err) {
    showToast('Failed to open event: ' + err.message, 'error');
  }
}

async function handleSaveEvent(event) {
  event.preventDefault();
  const id = document.getElementById('ee-event-id').value;
  const currentCapacity = Number(document.getElementById('ee-current-capacity').value);
  const maxCapacity = Number(document.getElementById('ee-max-capacity').value);
  const status = document.getElementById('ee-status').value;

  const submitBtn = event.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    const payload = {
      current_capacity: currentCapacity,
      max_capacity: maxCapacity,
      status: status
    };

    await API.updateEvent(id, payload);
    showToast('Event capacity updated!', 'success');
    closeModal('modal-edit-event');

    loadAdminEvents();
    if (typeof loadAllEvents === 'function') loadAllEvents();
    if (typeof loadFeaturedEvents === 'function') loadFeaturedEvents();
    if (typeof loadStats === 'function') loadStats();
  } catch (err) {
    showToast(err.message || 'Failed to update event', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Capacity & Update Portal →';
  }
}

// Payment Screenshot Proof Viewer Modal Handler
function openPaymentProofModal(id, type = 'registration') {
  let record = null;
  if (type === 'registration') {
    record = currentAdminRegistrations.find(r => r.id === id);
  } else {
    record = currentAdminMembers.find(m => m.id === id);
  }

  if (!record) {
    showToast('Record not found', 'error');
    return;
  }

  const titleEl = document.getElementById('proof-modal-title');
  const bodyEl = document.getElementById('proof-modal-body');

  if (titleEl) {
    titleEl.innerHTML = `🛡️ Payment Verification: ${record.full_name || 'Attendee'}`;
  }

  const isReg = (type === 'registration');
  const screenshotSrc = record.payment_screenshot || '';
  const utrCode = record.transaction_id || 'Not specified';
  const amount = isReg ? (record.amount_paid || 0) : (record.amount_paid || 650);
  const tier = isReg ? (record.ticket_tier || 'Delegate Pass') : (record.tier || 'Collegiate Membership');
  const subInfo = isReg ? (record.event_title || 'Collegiate Event') : (record.preferred_division || 'Division');
  const affiliation = isReg 
    ? `${record.college || 'N/A'} &bull; SAE 9-ID: ${record.sae_id || 'N/A'}` 
    : `${record.department || ''} &bull; Roll: ${record.student_id || 'N/A'} &bull; SAE 9-ID: ${record.sae_id || 'N/A'}`;

  if (bodyEl) {
    bodyEl.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.75rem; margin-bottom:1.25rem; background:var(--blue-soft); padding:0.9rem; border-radius:8px; border:1px solid rgba(0,98,255,0.15);">
        <div>
          <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700; text-transform:uppercase;">Delegate / Member</div>
          <div style="font-weight:700; color:var(--navy-dark); font-size:0.95rem;">${record.full_name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${affiliation}</div>
        </div>
        <div>
          <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700; text-transform:uppercase;">Category &amp; Amount</div>
          <div style="font-weight:700; color:var(--blue-primary); font-size:1.1rem; font-family:var(--font-mono);">&#8377; ${amount.toLocaleString('en-IN')}</div>
          <div style="font-size:0.75rem; color:var(--navy-dark); font-weight:600;">${subInfo} &bull; ${tier}</div>
        </div>
        <div>
          <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700; text-transform:uppercase;">UPI Reference / UTR Number</div>
          <div style="display:flex; align-items:center; gap:0.4rem; margin-top:0.2rem;">
            <code style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700; color:var(--navy-dark); background:#fff; padding:0.2rem 0.5rem; border-radius:4px; border:1px solid #CBD5E1;">
              ${utrCode}
            </code>
            ${record.transaction_id ? `<button type="button" class="btn btn-sm" style="padding:0.2rem 0.5rem; font-size:0.7rem;" onclick="copyUpiId('${record.transaction_id}')">📋 Copy</button>` : ''}
          </div>
        </div>
        <div>
          <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700; text-transform:uppercase;">Payment Status</div>
          <div style="margin-top:0.2rem;">
            <span class="checkin-badge ${screenshotSrc ? 'checked' : 'pending'}">
              ${screenshotSrc ? '✓ Receipt Attached' : (amount > 0 ? '⚠️ Pending Receipt' : '✓ Free Pass')}
            </span>
          </div>
        </div>
      </div>

      <!-- Screenshot Viewer -->
      <div style="text-align:center;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
          <span style="font-size:0.82rem; font-weight:700; color:var(--navy-dark);">Official Payment Screenshot</span>
          ${screenshotSrc ? `
            <a href="${screenshotSrc}" download="SAE_Payment_Proof_${record.id}.jpg" class="btn btn-sm btn-outline" style="font-size:0.75rem; padding:0.25rem 0.6rem;">
              &darr; Download Full Image
            </a>
          ` : ''}
        </div>
        
        <div class="proof-modal-image-wrap">
          ${screenshotSrc ? `
            <img src="${screenshotSrc}" alt="Uploaded UPI Payment Proof Screenshot" />
          ` : `
            <div style="padding:3.5rem 1rem; color:#94A3B8;">
              <div style="font-size:2.8rem; margin-bottom:0.6rem;">⚠️</div>
              <div style="font-size:1rem; font-weight:700; color:#E2E8F0;">No payment screenshot file was attached to this record.</div>
              <div style="font-size:0.82rem; margin-top:0.4rem; color:#94A3B8;">Attendee provided UTR / Ref: <strong style="color:#60A5FA;">${utrCode}</strong></div>
            </div>
          `}
        </div>
      </div>

      <div style="display:flex; justify-content:flex-end; gap:0.75rem; margin-top:1.25rem;">
        <button class="btn btn-secondary" onclick="closeModal('modal-payment-proof')">
          Close Preview
        </button>
        ${isReg ? `
          <button class="btn btn-primary" onclick="closeModal('modal-payment-proof'); handleToggleCheckIn('${record.id}')">
            ${record.checked_in ? 'Undo Check-In' : '✓ Check-In Attendee Now'}
          </button>
        ` : `
          <button class="btn btn-primary" onclick="closeModal('modal-payment-proof'); handleToggleMemberStatus('${record.id}', '${record.status}')">
            ${record.status.includes('Active') ? 'Mark In Review' : '✓ Approve & Verify Member'}
          </button>
        `}
      </div>
    `;
  }

  openModal('modal-payment-proof');
}

// =========================================================================
// EXECOM 25 QR PROFILES & MANAGEMENT
// =========================================================================
let cachedExecomMembers = [];

async function loadAdminExecom() {
  const tbody = document.getElementById('admin-execom-tbody');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading Execom QR profiles...</td></tr>';

  try {
    const search = document.getElementById('admin-execom-search')?.value || '';
    const res = await API.getExecomMembers(search ? { search } : {});
    const list = res.data || [];
    cachedExecomMembers = list;

    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:2rem; color:var(--text-muted);">No Execom members matched your search.</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(m => {
      const slot = String(m.slot_number || 1).padStart(2, '0');
      const slug = m.slug || m.id;
      const profileUrl = `/execom/${encodeURIComponent(slug)}`;
      const qrPng = `/api/execom/${encodeURIComponent(m.id)}/qr.png?v=2`;
      const qrSvg = `/api/execom/${encodeURIComponent(m.id)}/qr.svg?v=2`;
      const avatarHtml = m.photo_url
        ? `<img src="${m.photo_url}" alt="${m.name}" style="width:44px; height:44px; border-radius:50%; object-fit:cover; border:2px solid #0062FF;" />`
        : `<div style="width:44px; height:44px; border-radius:50%; background:linear-gradient(135deg,#0062FF,#00B4D8); color:#fff; font-weight:800; display:flex; align-items:center; justify-content:center;">#${slot}</div>`;

      return `
        <tr>
          <td style="font-family:var(--font-mono); font-weight:700;">#${slot}</td>
          <td>
            <div style="display:flex; align-items:center; gap:0.7rem;">
              ${avatarHtml}
              <div>
                <div style="font-weight:700; color:var(--navy-dark);">${m.name}</div>
                <div style="font-size:0.75rem; color:#0062FF; font-weight:600;">${m.role}</div>
                <div style="font-size:0.7rem; color:#64748B;">${m.department || ''} ${m.year ? '&bull; ' + m.year : ''}</div>
              </div>
            </div>
          </td>
          <td style="font-size:0.78rem;">
            <div>${m.phone ? `📞 <strong>${m.phone}</strong>` : '<span style="color:#94A3B8;">No phone</span>'}</div>
            <div style="margin-top:0.2rem;">${m.instagram ? `<a href="${m.instagram}" target="_blank" style="color:#BE185D; font-weight:600;">📸 Instagram</a>` : '<span style="color:#94A3B8;">No Instagram</span>'}</div>
            <div style="margin-top:0.2rem;">${m.linkedin ? `<a href="${m.linkedin}" target="_blank" style="color:#0A66C2; font-weight:600;">💼 LinkedIn</a>` : '<span style="color:#94A3B8;">No LinkedIn</span>'}</div>
          </td>
          <td>
            <div style="display:flex; align-items:center; gap:0.6rem;">
              <img src="${qrPng}" alt="QR" style="width:52px; height:52px; border:1px solid #E2E8F0; border-radius:6px; background:#fff;" />
              <div style="display:flex; flex-direction:column; gap:0.25rem;">
                <a href="${profileUrl}" target="_blank" style="font-size:0.74rem; font-weight:700; color:#0062FF;">🔗 Open Page</a>
                <div style="display:flex; gap:0.35rem;">
                  <a href="${qrPng}&download=1" class="btn btn-sm btn-outline" style="padding:0.15rem 0.45rem; font-size:0.68rem;">PNG</a>
                  <a href="${qrSvg}&download=1" class="btn btn-sm btn-outline" style="padding:0.15rem 0.45rem; font-size:0.68rem;">SVG</a>
                </div>
              </div>
            </div>
          </td>
          <td>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
              <button class="btn btn-sm btn-primary" onclick="openEditExecomModal('${m.id}')" style="padding:0.3rem 0.65rem; font-size:0.75rem;">
                ✏️ Edit
              </button>
              <button class="btn btn-sm btn-outline" onclick="handleDeleteExecom('${m.id}')" style="color:#EF4444; border-color:#FECACA; padding:0.3rem 0.55rem; font-size:0.75rem;" title="Delete">
                🗑️
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:2rem; color:#EF4444;">Failed to load Execom: ${err.message}</td></tr>`;
  }
}

function openEditExecomModal(id) {
  const m = cachedExecomMembers.find(x => x.id === id);
  if (!m) return;
  document.getElementById('ex-modal-title').textContent = `Edit Execom #${String(m.slot_number || 1).padStart(2, '0')} — ${m.name}`;
  document.getElementById('ex-id').value = m.id;
  document.getElementById('ex-slot').value = m.slot_number || 1;
  document.getElementById('ex-name').value = m.name || '';
  document.getElementById('ex-role').value = m.role || '';
  document.getElementById('ex-phone').value = m.phone || '';
  document.getElementById('ex-dept').value = m.department || '';
  document.getElementById('ex-year').value = m.year || '';
  document.getElementById('ex-instagram').value = m.instagram || '';
  document.getElementById('ex-linkedin').value = m.linkedin || '';
  document.getElementById('ex-email').value = m.email || '';
  document.getElementById('ex-photo-url').value = (m.photo_url && !m.photo_url.startsWith('data:')) ? m.photo_url : '';
  document.getElementById('ex-photo-data').value = m.photo_url || '';
  document.getElementById('ex-photo-file').value = '';
  document.getElementById('ex-photo-preview').src = m.photo_url || '/images/sae-fisat-icon.png';
  openModal('modal-edit-execom');
}

function openAddExecomModal() {
  const nextSlot = cachedExecomMembers.length + 1;
  document.getElementById('ex-modal-title').textContent = 'Add New Execom Member';
  document.getElementById('edit-execom-form').reset();
  document.getElementById('ex-id').value = '';
  document.getElementById('ex-slot').value = nextSlot;
  document.getElementById('ex-photo-data').value = '';
  document.getElementById('ex-photo-preview').src = '/images/sae-fisat-icon.png';
  openModal('modal-edit-execom');
}

function handleExecomPhotoUpload(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 480;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
        else { w = Math.round((w * maxDim) / h); h = maxDim; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      document.getElementById('ex-photo-data').value = dataUrl;
      document.getElementById('ex-photo-preview').src = dataUrl;
      showToast('Photo loaded & compressed for QR card!', 'success');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function handleSaveExecom(event) {
  event.preventDefault();
  const id = document.getElementById('ex-id').value;
  const payload = {
    slot_number: Number(document.getElementById('ex-slot').value) || 1,
    name: document.getElementById('ex-name').value.trim(),
    role: document.getElementById('ex-role').value.trim(),
    phone: document.getElementById('ex-phone').value.trim(),
    department: document.getElementById('ex-dept').value.trim(),
    year: document.getElementById('ex-year').value.trim(),
    instagram: document.getElementById('ex-instagram').value.trim(),
    linkedin: document.getElementById('ex-linkedin').value.trim(),
    email: document.getElementById('ex-email').value.trim(),
    photo_url: document.getElementById('ex-photo-data').value.trim() || document.getElementById('ex-photo-url').value.trim()
  };

  try {
    if (id) {
      await API.updateExecomMember(id, payload);
      showToast(`✓ Updated ${payload.name}!`, 'success');
    } else {
      await API.createExecomMember(payload);
      showToast(`✓ Added ${payload.name} to Execom QR roster!`, 'success');
    }
    closeModal('modal-edit-execom');
    await loadAdminExecom();
  } catch (err) {
    showToast(err.message || 'Failed to save Execom member.', 'error');
  }
}

function openBulkExecomModal() {
  document.getElementById('bulk-execom-text').value = '';
  openModal('modal-bulk-execom');
}

async function handleBulkExecomImport(event) {
  event.preventDefault();
  const raw = document.getElementById('bulk-execom-text').value.trim();
  if (!raw) return;

  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const members = lines.map((line, idx) => {
    const sep = line.includes('\t') ? '\t' : ',';
    const cols = line.split(sep).map(c => c.trim());
    return {
      slot_number: idx + 1,
      name: cols[0] || `Execom Member ${idx + 1}`,
      role: cols[1] || 'Executive Committee Member',
      phone: cols[2] || '',
      instagram: cols[3] || '',
      linkedin: cols[4] || '',
      department: cols[5] || 'SAE FISAT Chapter',
      year: cols[6] || '',
      photo_url: cols[7] || ''
    };
  });

  try {
    const res = await API.bulkImportExecom(members);
    closeModal('modal-bulk-execom');
    showToast(`✓ Imported ${res.count || members.length} Execom profiles!`, 'success');
    await loadAdminExecom();
  } catch (err) {
    showToast(err.message || 'Bulk import failed.', 'error');
  }
}

async function handleDeleteExecom(id) {
  if (!confirm('Remove this Execom member profile?')) return;
  try {
    await API.deleteExecomMember(id);
    showToast('Execom member removed.', 'success');
    await loadAdminExecom();
  } catch (err) {
    showToast(err.message || 'Failed to remove member.', 'error');
  }
}

function exportExecomJson() {
  const blob = new Blob([JSON.stringify(cachedExecomMembers, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'SAE_Execom_25_Members.json';
  a.click();
}


