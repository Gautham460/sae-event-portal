/**
 * Main Application & View Controller
 */

let allEventsCache = [];
let currentCategoryFilter = 'All';

// View Router
function switchView(viewName) {
  // Update Nav Buttons
  document.querySelectorAll('.nav-item-btn').forEach(btn => btn.classList.remove('active'));
  const activeNav = document.getElementById(`nav-${viewName}`) || (viewName === 'event-register' ? document.getElementById('nav-events') : null);
  if (activeNav) activeNav.classList.add('active');

  // Switch Sections
  document.querySelectorAll('.view-section').forEach(sec => sec.style.display = 'none');
  const targetSec = document.getElementById(`view-${viewName}`);
  if (targetSec) {
    targetSec.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Load section-specific data
  if (viewName === 'events') {
    loadAllEvents();
  } else if (viewName === 'teams') {
    loadTeams();
  } else if (viewName === 'membership') {
    if (typeof selectMembershipTier === 'function') {
      selectMembershipTier('Collegiate Membership', 650);
    }
  } else if (viewName === 'schedule') {
    loadSchedule();
  } else if (viewName === 'admin') {
    loadAdminDashboard();
  } else if (viewName === 'about') {
    // About view is static with rich collegiate history and milestones
  } else if (viewName === 'home') {
    loadFeaturedEvents();
    loadStats();
  }
}

// Dynamic Countdown Timer to the Next Upcoming Championship
let countdownTimerId = null;

function initCountdown(nextEvent) {
  if (countdownTimerId) {
    clearInterval(countdownTimerId);
  }

  // If nextEvent is not provided, pick first from cache
  if (!nextEvent && allEventsCache && allEventsCache.length > 0) {
    nextEvent = allEventsCache[0];
  }

  const targetDateStr = nextEvent && nextEvent.date ? (nextEvent.date + 'T08:30:00+05:30') : '2026-10-04T08:30:00+05:30';
  const targetDate = new Date(targetDateStr).getTime();

  // Populate dynamic event card info
  if (nextEvent) {
    const titleEl = document.getElementById('cd-event-title');
    if (titleEl) titleEl.textContent = nextEvent.title;

    const subEl = document.getElementById('cd-event-subtitle');
    if (subEl) {
      subEl.innerHTML = nextEvent.venue.split(',')[0] + ' &bull; Starts ' + nextEvent.date;
    }

    const badgeEl = document.getElementById('cd-category-badge');
    if (badgeEl) badgeEl.textContent = nextEvent.badge || nextEvent.category || 'Flagship';

    const spotEl = document.getElementById('cd-spot-limit');
    if (spotEl) {
      const isFull = (nextEvent.current_capacity || 0) >= (nextEvent.max_capacity || 1);
      spotEl.innerHTML = nextEvent.current_capacity + ' / ' + nextEvent.max_capacity + ' Filled ' + (isFull ? '<span style="color:#EF4444; font-weight:700;">(Full)</span>' : '');
    }

    const actionBtn = document.getElementById('cd-action-btn');
    if (actionBtn) {
      const isFull = (nextEvent.current_capacity || 0) >= (nextEvent.max_capacity || 1);
      actionBtn.onclick = function() { openEventRegistration(nextEvent.id); };
      actionBtn.disabled = isFull;
      actionBtn.textContent = isFull ? 'Sold Out' : 'Register for Event &rarr;';
    }
  }

  function update() {
    const now = new Date().getTime();
    const diff = targetDate - now;

    if (diff <= 0) {
      if (document.getElementById('cd-days')) document.getElementById('cd-days').textContent = '00';
      if (document.getElementById('cd-hours')) document.getElementById('cd-hours').textContent = '00';
      if (document.getElementById('cd-mins')) document.getElementById('cd-mins').textContent = '00';
      if (document.getElementById('cd-secs')) document.getElementById('cd-secs').textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    const pad = function(n) { return String(n).padStart(2, '0'); };

    if (document.getElementById('cd-days')) document.getElementById('cd-days').textContent = pad(days);
    if (document.getElementById('cd-hours')) document.getElementById('cd-hours').textContent = pad(hours);
    if (document.getElementById('cd-mins')) document.getElementById('cd-mins').textContent = pad(mins);
    if (document.getElementById('cd-secs')) document.getElementById('cd-secs').textContent = pad(secs);
  }

  update();
  countdownTimerId = setInterval(update, 1000);
}

// Dynamically populate membership division dropdown
function populateMembershipDivisions(teams) {
  const sel = document.getElementById('mem-division');
  if (!sel || !teams || !teams.length) return;
  const currentVal = sel.value;
  sel.innerHTML = teams.map(function(t) {
    const optLabel = t.name + ' — ' + (t.vehicle_type || t.category_badge);
    return '<option value="' + optLabel + '">' + optLabel + '</option>';
  }).join('');
  if (currentVal && teams.some(function(t) { return currentVal.includes(t.name); })) {
    sel.value = currentVal;
  }
}

// Load Home Stats
async function loadStats() {
  try {
    const res = await API.getStats();
    const stats = res.data;

    // Racing Teams
    const teamsCountEl = document.getElementById('stat-teams-count');
    if (teamsCountEl) {
      teamsCountEl.textContent = String(stats.total_teams || 9).padStart(2, '0');
    }

    // Events Count
    const evtCountEl = document.getElementById('stat-events-count');
    if (evtCountEl) {
      evtCountEl.textContent = String(stats.total_events || 9).padStart(2, '0');
    }

    // Registrations Count
    const regCountEl = document.getElementById('stat-regs-count');
    if (regCountEl) {
      regCountEl.textContent = ((stats.total_registrations || 0) + 1850) + '+';
    }

    // Calculate total active student engineers across all 9 teams
    const teamsRes = await API.getTeams();
    if (teamsRes && teamsRes.data) {
      const totalEngineers = teamsRes.data.reduce(function(sum, t) { return sum + (Number(t.members_count) || 0); }, 0);
      const engEl = document.getElementById('stat-engineers-count');
      if (engEl) engEl.textContent = String(totalEngineers);

      const aboutMembersEl = document.getElementById('about-members-count');
      if (aboutMembersEl) aboutMembersEl.textContent = totalEngineers + '+ Members';

      const aboutTeamsEl = document.getElementById('about-teams-count');
      if (aboutTeamsEl) aboutTeamsEl.textContent = teamsRes.data.length + ' Divisions';

      // Populate membership dropdown
      populateMembershipDivisions(teamsRes.data);
    }
  } catch (err) {
    console.warn('Could not load stats', err);
  }
}

// Load Featured Events on Home Page
async function loadFeaturedEvents() {
  const container = document.getElementById('featured-events-grid');
  if (!container) return;

  try {
    const res = await API.getEvents();
    allEventsCache = res.data;

    // Dynamically bind the upcoming flagship to hero countdown
    if (allEventsCache && allEventsCache.length > 0) {
      initCountdown(allEventsCache[0]);
    }

    const featured = allEventsCache.slice(0, 3);
    container.innerHTML = featured.map(renderEventCard).join('');
  } catch (err) {
    container.innerHTML = '<div style="grid-column:1/-1; padding:2rem; text-align:center; color:#EF4444;">Failed to load events: ' + err.message + '</div>';
  }
}

// Load All Events with Filters
async function loadAllEvents() {
  const container = document.getElementById('all-events-grid');
  if (!container) return;

  container.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:3rem; color:var(--text-muted);">Loading competition catalog...</div>';

  try {
    const params = {};
    if (currentCategoryFilter !== 'All') {
      params.category = currentCategoryFilter;
    }
    const search = document.getElementById('event-search-input')?.value.trim();
    if (search) {
      params.search = search;
    }

    const res = await API.getEvents(params);
    allEventsCache = res.data;

    if (allEventsCache.length === 0) {
      container.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:3rem; color:var(--text-muted);">No events found matching current criteria.</div>';
      return;
    }

    container.innerHTML = allEventsCache.map(renderEventCard).join('');
  } catch (err) {
    container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:3rem; color:#EF4444;">Error loading events: ${err.message}</div>`;
  }
}

function filterEventsByCategory(category) {
  currentCategoryFilter = category;
  document.querySelectorAll('#event-category-filters .filter-pill-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === category);
  });
  loadAllEvents();
}

function handleEventSearch() {
  loadAllEvents();
}

function renderEventCard(evt) {
  const percentFilled = Math.min(100, Math.round(((evt.current_capacity || 0) / (evt.max_capacity || 100)) * 100));
  const spotsLeft = Math.max(0, (evt.max_capacity || 100) - (evt.current_capacity || 0));

  return `
    <article class="event-card" id="card-${evt.id}">
      <div class="event-img-wrap">
        <img src="${evt.banner_url}" alt="${evt.title}" class="event-img" loading="lazy" />
        <span class="event-badge">${evt.badge || evt.status}</span>
        <span class="event-category-tag">${evt.category}</span>
      </div>

      <div class="event-card-body">
        <div class="event-card-meta">
          <span>📅 ${evt.date}</span>
          <span>📍 ${evt.venue.split(',')[0]}</span>
        </div>

        <h3 class="event-card-title">${evt.title}</h3>
        <p class="event-card-desc">${evt.description}</p>

        <div class="capacity-wrap">
          <div class="capacity-head">
            <span>Registration Capacity</span>
            <span><strong>${evt.current_capacity} / ${evt.max_capacity}</strong> (${spotsLeft} left)</span>
          </div>
          <div class="capacity-track">
            <div class="capacity-fill" style="width: ${percentFilled}%;"></div>
          </div>
        </div>

        <div class="event-card-footer">
          <div class="event-fee">
            <span class="fee-sub">Entry</span>
            <span class="fee-val" style="color:var(--emerald, #10B981); font-weight:700;">Free Entry</span>
          </div>

          <div style="display:flex; gap:0.5rem;">
            <button class="btn btn-secondary btn-sm" onclick="openEventDetails('${evt.id}')">
              Details
            </button>
            <button class="btn btn-primary btn-sm" onclick="openEventRegistration('${evt.id}')" ${spotsLeft === 0 ? 'disabled' : ''}>
              ${spotsLeft === 0 ? 'Sold Out' : 'Register &rarr;'}
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

// Event Details Modal
async function openEventDetails(eventId) {
  try {
    const res = await API.getEventById(eventId);
    const evt = res.data;
    const body = document.getElementById('ed-modal-body');
    document.getElementById('ed-modal-title').textContent = evt.title;

    body.innerHTML = `
      <div style="position:relative; height:240px; border-radius:var(--radius-sm); overflow:hidden; margin-bottom:1.5rem;">
        <img src="${evt.banner_url}" style="width:100%; height:100%; object-fit:cover;" alt="${evt.title}" />
        <div style="position:absolute; bottom:1rem; left:1rem; background:rgba(7,19,38,0.85); backdrop-filter:blur(8px); padding:0.4rem 0.85rem; border-radius:var(--radius-sm); color:#fff; font-size:0.8rem; font-weight:700;">
          Prize Pool: <span style="color:#60A5FA;">${evt.prize_pool || '₹ 1,50,000'}</span>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-bottom:1.25rem;">
        <div style="background:var(--bg-subtle); padding:0.75rem 1rem; border-radius:var(--radius-sm); border:1px solid var(--border-light);">
          <div style="font-size:0.72rem; text-transform:uppercase; color:var(--text-muted); font-weight:700;">Date & Time</div>
          <div style="font-size:0.9rem; font-weight:700; color:var(--navy-dark);">${evt.date} &bull; ${evt.time}</div>
        </div>
        <div style="background:var(--bg-subtle); padding:0.75rem 1rem; border-radius:var(--radius-sm); border:1px solid var(--border-light);">
          <div style="font-size:0.72rem; text-transform:uppercase; color:var(--text-muted); font-weight:700;">Track / Venue</div>
          <div style="font-size:0.9rem; font-weight:700; color:var(--navy-dark);">${evt.venue}</div>
        </div>
      </div>

      <h4 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--navy-dark); margin-bottom:0.5rem;">Event Overview</h4>
      <p style="font-size:0.9rem; color:var(--text-muted); line-height:1.6; margin-bottom:1.5rem;">${evt.description}</p>

      <h4 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--navy-dark); margin-bottom:0.5rem;">Rules & Regulations</h4>
      <ul style="padding-left:1.25rem; font-size:0.85rem; color:var(--text-muted); margin-bottom:1.5rem; line-height:1.6;">
        ${(evt.rules || ['Standard collegiate automotive safety regulations apply.']).map(r => `<li>${r}</li>`).join('')}
      </ul>

      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-light); padding-top:1.25rem;">
        <div>
          <span style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted); font-weight:700;">Entry</span>
          <div style="font-family:var(--font-heading); font-size:1.4rem; font-weight:700; color:var(--emerald, #10B981);">Free Admission</div>
        </div>
        <button class="btn btn-primary" onclick="closeModal('modal-event-details'); openEventRegistration('${evt.id}');">
          Register for Event &rarr;
        </button>
      </div>
    `;

    openModal('modal-event-details');
  } catch (err) {
    showToast('Failed to load event details.', 'error');
  }
}

// Load Competition Teams (Matching SAE FISAT reference style)
async function loadTeams() {
  const container = document.getElementById('teams-container');
  if (!container) return;

  container.innerHTML = '<div style="text-align:center; padding:3rem; color:var(--text-muted);">Loading competition teams roster...</div>';

  try {
    const res = await API.getTeams();
    const teams = res.data;

    container.innerHTML = teams.map((t, index) => {
      const isReversed = index % 2 === 1;

      return `
        <article class="team-card ${isReversed ? 'reversed' : ''}" id="${t.id}">
          <div class="team-media">
            <img src="${t.image_url}" alt="${t.name}" class="team-img" loading="lazy" />
            <div class="team-category-badge">${t.category_badge}</div>
          </div>

          <div class="team-content">
            <h2 class="team-title">${t.name}</h2>
            <div class="team-tagline">${t.tagline}</div>
            <p class="team-desc">${t.description}</p>

            <div class="team-specs-table">
              <div class="spec-row">
                <span class="spec-key">Vehicle</span>
                <span class="spec-val" style="font-weight:700; color:var(--navy-dark);">${t.vehicle_type}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Competition</span>
                <span class="spec-val" style="font-weight:700;">${t.competition}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Competition Dates</span>
                <span class="spec-val highlight" style="font-weight:800; text-transform:uppercase;">${t.month}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Venue / Circuit</span>
                <span class="spec-val" style="font-weight:700; color:var(--navy-dark); font-size:0.85rem;">📍 ${t.location || 'Official National Circuit'}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Team Lead</span>
                <span class="spec-val" style="font-family:var(--font-main); font-size:0.85rem;">
                  <strong style="color:var(--navy-dark); display:block; font-size:0.95rem;">${t.lead_name}</strong>
                  <a href="mailto:${t.lead_contact}" style="color:var(--blue-primary); text-decoration:none; font-weight:600; display:inline-flex; align-items:center; gap:0.35rem; margin-top:0.25rem;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
                    ${t.lead_contact}
                  </a>
                </span>
              </div>
            </div>

            <div class="team-footer-actions" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.85rem;">
              <div class="social-links">
                <a href="${t.socials?.instagram || 'https://www.instagram.com'}" target="_blank" rel="noopener noreferrer" class="social-btn instagram-btn" title="Open Instagram Profile: @${t.socials?.insta_handle || t.name}">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                  </svg>
                  <span>@${t.socials?.insta_handle || 'Instagram'}</span>
                </a>
                <a href="${t.socials?.linkedin || 'https://www.linkedin.com'}" target="_blank" rel="noopener noreferrer" class="social-btn linkedin-btn" title="Open LinkedIn Profile: ${t.socials?.linkedin_name || t.name}">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                    <rect width="4" height="12" x="2" y="9"></rect>
                    <circle cx="4" cy="4" r="2"></circle>
                  </svg>
                  <span>LinkedIn</span>
                </a>
                <a href="mailto:${t.lead_contact}" class="social-btn email-btn" title="Email Team Lead: ${t.lead_contact}">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                  </svg>
                  <span>Email</span>
                </a>
              </div>

              <div style="display:flex; align-items:center; gap:0.85rem; flex-wrap:wrap;">
                <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.04em;">
                  ${t.members_count} Engineers
                </div>
                <button class="btn btn-primary btn-sm" onclick="openTeamRegistrationModal('${t.id}')" style="padding:0.45rem 1rem; font-weight:700; box-shadow:0 2px 8px rgba(0,98,255,0.25);">
                  🏎️ Register / Join ${t.name} &rarr;
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  } catch (err) {
    container.innerHTML = `<div style="text-align:center; padding:3rem; color:#EF4444;">Error loading teams: ${err.message}</div>`;
  }
}

// Load Schedule Timeline (Dynamic Chronological Cards in Previous Portal Style)
async function loadSchedule() {
  const container = document.getElementById('schedule-timeline');
  if (!container) return;

  container.innerHTML = '<div style="text-align:center; padding:3rem; color:var(--text-muted);">Loading competition timeline...</div>';

  try {
    const res = await API.getSchedule();
    const items = res.data;

    if (!items || !items.length) {
      container.innerHTML = '<div style="text-align:center; padding:3rem; color:var(--text-muted);">No timeline items available.</div>';
      return;
    }

    container.innerHTML = items.map(item => {
      const teamName = item.team || item.activity_title.split('—')[0].trim();
      const vehicle = item.vehicle || 'RACE VEHICLE';
      const competition = item.competition || item.activity_title || 'National Championship';
      const month = item.month || item.day;
      const lead = item.speaker_host || 'SAE FISAT';
      const location = item.location || 'National Racing Circuit';
      const dotColor = item.color || '#0062FF';

      return `
        <div class="timeline-item">
          <div class="timeline-dot" style="border-color:${dotColor};"></div>
          <div class="timeline-card">
            <div class="timeline-header">
              <span class="timeline-day" style="color:${dotColor}; border-color:${dotColor}40; background:${dotColor}12;">📅 ${month}</span>
              <span class="timeline-time">🏆 ${competition}</span>
            </div>
            <h4 class="timeline-title">
              <span style="color:${dotColor}; font-style:italic;">${teamName}</span>
              <span class="timeline-vehicle-badge">🏎️ ${vehicle}</span>
            </h4>
            <div class="timeline-location-row" style="margin: 0.35rem 0 0.65rem; font-size: 0.9rem; font-weight: 700; color: var(--navy-dark); display: flex; align-items: center; gap: 0.4rem;">
              <span style="color: #EF4444; font-size: 1rem;">📍</span>
              <span>${location}</span>
            </div>
            <div class="timeline-meta">
              <span class="timeline-meta-item">
                <strong>Championship:</strong> ${competition}
              </span>
              <span class="timeline-meta-item">
                <strong>Vehicle Spec:</strong> ${vehicle}
              </span>
              <span class="timeline-meta-item">
                <strong>Division:</strong> ${lead}
              </span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    container.innerHTML = `<div style="text-align:center; padding:3rem; color:#EF4444;">Error loading timeline: ${err.message}</div>`;
  }
}

// BHARATHAM-STYLE OPENING SCENE LOADER CONTROLLER
let openingLoaderTimer = null;
let openingLoaderDismissed = false;

function dismissOpeningLoader() {
  if (openingLoaderDismissed) return;
  openingLoaderDismissed = true;
  if (openingLoaderTimer) clearInterval(openingLoaderTimer);

  const loader = document.getElementById('sae-opening-loader');
  if (!loader) return;

  const bar = document.getElementById('sae-loader-bar');
  const percentText = document.getElementById('sae-loader-percent');
  const statusText = document.getElementById('sae-loader-status');

  if (bar) bar.style.width = '100%';
  if (percentText) percentText.textContent = '100%';
  if (statusText) statusText.textContent = 'SYSTEMS ONLINE';

  setTimeout(() => {
    loader.classList.add('fade-out');
    setTimeout(() => {
      try { loader.remove(); } catch (e) { loader.style.display = 'none'; }
    }, 1100);
  }, 450);
}

function initOpeningSceneLoader() {
  const loader = document.getElementById('sae-opening-loader');
  if (!loader) return;

  const bar = document.getElementById('sae-loader-bar');
  const percentText = document.getElementById('sae-loader-percent');
  const statusText = document.getElementById('sae-loader-status');

  const milestones = [
    { threshold: 0, text: 'INITIALIZING TELEMETRY...' },
    { threshold: 22, text: 'CALIBRATING 9 RACING DIVISIONS...' },
    { threshold: 52, text: 'VERIFYING SAEINDIA REGISTRY...' },
    { threshold: 80, text: 'WARMING UP ENGINES & PROPULSION...' },
    { threshold: 94, text: 'SYSTEMS READY • LAUNCHING PORTAL...' },
    { threshold: 100, text: 'SYSTEMS ONLINE' }
  ];

  let progress = 0;
  openingLoaderDismissed = false;

  // Escape key skip listener
  const keyHandler = (e) => {
    if (e.key === 'Escape') {
      dismissOpeningLoader();
      window.removeEventListener('keydown', keyHandler);
    }
  };
  window.addEventListener('keydown', keyHandler);

  // Smooth cinematic slow count (~3.8 seconds total)
  openingLoaderTimer = setInterval(() => {
    if (openingLoaderDismissed) return;

    progress = Math.min(100, progress + 1);

    if (bar) bar.style.width = `${progress}%`;
    if (percentText) percentText.textContent = `${progress}%`;

    // Find active milestone
    for (let i = milestones.length - 1; i >= 0; i--) {
      if (progress >= milestones[i].threshold) {
        if (statusText && statusText.textContent !== milestones[i].text) {
          statusText.textContent = milestones[i].text;
        }
        break;
      }
    }

    if (progress >= 100) {
      clearInterval(openingLoaderTimer);
      setTimeout(() => {
        dismissOpeningLoader();
        window.removeEventListener('keydown', keyHandler);
      }, 500);
    }
  }, 36);
}

// Initial Boot
function initApp() {
  initOpeningSceneLoader();
  initCountdown();
  loadFeaturedEvents();
  loadStats();
  if (typeof updateAdminNavVisibility === 'function') {
    updateAdminNavVisibility();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  initApp();
});
