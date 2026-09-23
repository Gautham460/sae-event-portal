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

    if (!regs || regs.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No attendee registrations matching criteria.</td></tr>';
      return;
    }

    tbody.innerHTML = regs.map(reg => `
      <tr id="row-reg-${reg.id}">
        <td>
          <code style="font-family:var(--font-mono); font-weight:700; color:var(--blue-primary); background:var(--blue-soft); padding:0.2rem 0.4rem; border-radius:3px;">
            ${reg.ticket_code}
          </code>
        </td>
        <td>
          <div style="font-weight:700; color:var(--navy-dark);">${reg.full_name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${reg.email} &bull; ${reg.phone}</div>
          <div style="font-size:0.72rem; color:var(--blue-accent); font-weight:600;">${reg.team_name || 'Individual'}</div>
        </td>
        <td style="font-size:0.85rem;">${reg.college}</td>
        <td>
          <div style="font-weight:600; font-size:0.85rem;">${reg.event_title || 'Collegiate Event'}</div>
          <div style="font-size:0.72rem; color:var(--text-muted);">${reg.ticket_tier}</div>
        </td>
        <td style="font-family:var(--font-mono); font-weight:700; color:var(--blue-primary);">
          &#8377; ${(reg.amount_paid || 0).toLocaleString('en-IN')}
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
  const btnRegs = document.getElementById('admin-tab-regs');
  const btnMembers = document.getElementById('admin-tab-members');

  if (tabName === 'members') {
    if (panelRegs) panelRegs.style.display = 'none';
    if (panelMembers) panelMembers.style.display = 'block';
    if (btnRegs) btnRegs.classList.remove('active');
    if (btnMembers) btnMembers.classList.add('active');
    loadAdminMemberships();
  } else {
    if (panelRegs) panelRegs.style.display = 'block';
    if (panelMembers) panelMembers.style.display = 'none';
    if (btnRegs) btnRegs.classList.add('active');
    if (btnMembers) btnMembers.classList.remove('active');
    loadAdminRegistrations();
  }
}

async function loadAdminMemberships() {
  const tbody = document.getElementById('admin-members-tbody');
  if (!tbody) return;

  const tierFilter = document.getElementById('admin-member-tier-filter')?.value;
  const search = document.getElementById('admin-member-search-input')?.value.trim();

  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">Loading collegiate membership roster...</td></tr>';

  try {
    const params = {};
    if (tierFilter && tierFilter !== 'All') params.tier = tierFilter;
    if (search) params.search = search;

    const res = await API.getMemberships(params);
    const members = res.data;

    if (!members || members.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No members matching current criteria.</td></tr>';
      return;
    }

    tbody.innerHTML = members.map(m => `
      <tr id="row-mem-${m.id}">
        <td>
          <code style="font-family:var(--font-mono); font-weight:700; color:var(--blue-primary); background:var(--blue-soft); padding:0.2rem 0.4rem; border-radius:3px;">
            ${m.membership_id}
          </code>
        </td>
        <td>
          <div style="font-weight:700; color:var(--navy-dark);">${m.full_name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${m.email} &bull; ${m.phone}</div>
          <div style="font-size:0.72rem; color:var(--text-muted);">Roll: <strong>${m.student_id || 'N/A'}</strong></div>
        </td>
        <td style="font-size:0.85rem;">
          <div style="font-weight:600;">${m.department}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${m.year}</div>
        </td>
        <td>
          <div style="font-weight:700; font-size:0.85rem; color:var(--blue-accent);">${m.preferred_division}</div>
          <div style="font-size:0.72rem; color:var(--text-muted);">${m.subsystem}</div>
        </td>
        <td>
          <div style="font-weight:600; font-size:0.82rem;">${m.tier}</div>
          <div style="font-family:var(--font-mono); font-weight:700; color:var(--blue-primary); font-size:0.85rem;">&#8377; ${m.amount_paid}</div>
        </td>
        <td>
          <span class="checkin-badge ${m.status.includes('Active') ? 'checked' : 'pending'}" id="mem-status-badge-${m.id}">
            ${m.status}
          </span>
        </td>
        <td>
          <button class="btn btn-sm ${m.status.includes('Active') ? 'btn-secondary' : 'btn-primary'}"
                  id="btn-mem-status-${m.id}"
                  onclick="handleToggleMemberStatus('${m.id}', '${m.status}')">
            ${m.status.includes('Active') ? 'Mark In Review' : 'Approve & Verify'}
          </button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    if (err.message && err.message.toLowerCase().includes('unauthorized')) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:#EF4444;">🔒 Admin session expired. Please sign in again.</td></tr>`;
      handleAdminLogout();
    } else {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:#EF4444;">Error loading members: ${err.message}</td></tr>`;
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
