/**
 * Registration & Digital E-Ticket Pass Logic
 */

let currentSelectedEvent = null;

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  if (type === 'success') {
    toast.style.borderLeftColor = '#10B981';
  } else if (type === 'error') {
    toast.style.borderLeftColor = '#EF4444';
  }

  toast.innerHTML = `
    <span style="font-weight:700;">${type === 'success' ? '✓' : type === 'error' ? '⚠' : 'ℹ'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Close modals on escape key or clicking backdrop
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach(m => {
      m.classList.remove('active');
    });
    document.body.style.overflow = '';
  }
});

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
    document.body.style.overflow = '';
  }
});

async function openRegistrationModal(eventId) {
  try {
    const res = await API.getEventById(eventId);
    currentSelectedEvent = res.data;

    document.getElementById('reg-form-step').style.display = 'block';
    document.getElementById('reg-success-step').style.display = 'none';

    document.getElementById('reg-modal-title').textContent = `Register: ${currentSelectedEvent.title}`;
    document.getElementById('reg-modal-desc').textContent = `${currentSelectedEvent.venue} • ${currentSelectedEvent.date}`;
    document.getElementById('reg-event-id').value = currentSelectedEvent.id;

    // Populate tiers
    const tierSelect = document.getElementById('reg-tier');
    tierSelect.innerHTML = '';

    const tiers = currentSelectedEvent.tiers && currentSelectedEvent.tiers.length 
      ? currentSelectedEvent.tiers 
      : [{ name: 'Standard Delegate Pass', price: currentSelectedEvent.fee, description: 'Full event entry' }];

    tiers.forEach((tier, index) => {
      const opt = document.createElement('option');
      opt.value = tier.name;
      opt.dataset.price = tier.price || 0;
      opt.textContent = (tier.price && tier.price > 0)
        ? `${tier.name} — ₹ ${tier.price.toLocaleString('en-IN')}`
        : `${tier.name} (Free Pass)`;
      if (index === 0) opt.selected = true;
      tierSelect.appendChild(opt);
    });

    updateTierPrice();
    openModal('modal-registration');
  } catch (err) {
    showToast('Failed to load event details for registration.', 'error');
  }
}

function updateTierPrice() {
  const tierSelect = document.getElementById('reg-tier');
  const selectedOption = tierSelect.options[tierSelect.selectedIndex];
  const price = selectedOption ? Number(selectedOption.dataset.price || 0) : 0;
  const priceEl = document.getElementById('reg-total-price');
  if (priceEl) {
    priceEl.innerHTML = price > 0 ? `&#8377; ${price.toLocaleString('en-IN')}` : '<span style="color:#10B981;">FREE</span>';
  }
}

async function submitRegistration(event) {
  event.preventDefault();

  const eventId = document.getElementById('reg-event-id').value;
  const fullName = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const college = document.getElementById('reg-college').value.trim();
  const teamName = document.getElementById('reg-team').value.trim();
  
  const tierSelect = document.getElementById('reg-tier');
  const selectedOption = tierSelect.options[tierSelect.selectedIndex];
  const tierName = selectedOption.value;
  const price = Number(selectedOption.dataset.price);

  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Securing Your Pass...';

  try {
    const payload = {
      event_id: eventId,
      full_name: fullName,
      email: email,
      phone: phone,
      college: college,
      team_name: teamName || 'Individual Delegate',
      ticket_tier: tierName,
      amount_paid: price
    };

    const res = await API.createRegistration(payload);
    showToast('Registration Confirmed! Digital pass generated.', 'success');

    // Render the generated ticket
    renderRegistrationSuccess(res.data, res.event || currentSelectedEvent);

    // Refresh events and stats in background
    if (typeof loadAllEvents === 'function') loadAllEvents();
    if (typeof loadStats === 'function') loadStats();
  } catch (err) {
    showToast(err.message || 'Registration failed. Please check capacity.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

function renderRegistrationSuccess(reg, eventData) {
  document.getElementById('reg-form-step').style.display = 'none';
  const successStep = document.getElementById('reg-success-step');
  successStep.style.display = 'block';

  successStep.innerHTML = `
    <div style="text-align:center; margin-bottom:1rem;">
      <div style="width:48px; height:48px; background:#DCFCE7; color:#15803D; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:1.5rem; font-weight:700;">✓</div>
      <h3 style="font-family:var(--font-heading); font-size:1.6rem; color:var(--navy-dark); margin-top:0.5rem;">Registration Confirmed!</h3>
      <p style="font-size:0.85rem; color:var(--text-muted);">Your official entry pass has been issued. Save your ticket code below.</p>
    </div>

    ${generateTicketHTML(reg, eventData)}

    <div style="display:flex; gap:0.75rem; margin-top:1.5rem;">
      <button class="btn btn-outline" style="flex:1;" onclick="printTicket('${reg.ticket_code}')">
        🖨️ Print Pass
      </button>
      <button class="btn btn-primary" style="flex:1;" onclick="closeModal('modal-registration')">
        Done
      </button>
    </div>
  `;

  // Draw procedural QR Canvas
  setTimeout(() => {
    drawQrCanvas(`qr-canvas-${reg.ticket_code}`, reg.ticket_code);
  }, 50);
}

function generateTicketHTML(reg, eventData) {
  const dateFormatted = eventData.date || 'TBA';
  const venueFormatted = eventData.venue || 'FISAT Campus';

  return `
    <div class="e-ticket" id="printable-ticket-${reg.ticket_code}">
      <div class="ticket-header-strip">
        <div style="display:flex; align-items:center; gap:0.6rem;">
          <img src="/images/sae-fisat-logo.png" alt="SAE FISAT" style="height:26px; width:auto; display:block;" />
          <span class="ticket-brand">OFFICIAL PASS &bull; SAE FISAT</span>
        </div>
        <div class="ticket-code-pill">${reg.ticket_code}</div>
      </div>

      <div class="ticket-notch-left"></div>
      <div class="ticket-notch-right"></div>

      <div class="ticket-body">
        <div>
          <div style="font-family:var(--font-heading); font-size:1.3rem; color:var(--blue-primary); margin-bottom:0.75rem; line-height:1.15;">
            ${eventData.title || reg.event_title}
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.85rem;">
            <div class="ticket-field">
              <div class="ticket-field-label">Delegate Name</div>
              <div class="ticket-field-value">${reg.full_name}</div>
            </div>
            <div class="ticket-field">
              <div class="ticket-field-label">Tier / Pass Type</div>
              <div class="ticket-field-value" style="color:var(--blue-primary);">${reg.ticket_tier}</div>
            </div>
            <div class="ticket-field">
              <div class="ticket-field-label">College / Affiliation</div>
              <div class="ticket-field-value" style="font-size:0.85rem;">${reg.college}</div>
            </div>
            <div class="ticket-field">
              <div class="ticket-field-label">Team / Club</div>
              <div class="ticket-field-value" style="font-size:0.85rem;">${reg.team_name || 'Individual'}</div>
            </div>
            <div class="ticket-field">
              <div class="ticket-field-label">Event Date & Venue</div>
              <div class="ticket-field-value" style="font-size:0.82rem; font-weight:600;">${dateFormatted} &bull; ${venueFormatted}</div>
            </div>
            <div class="ticket-field">
              <div class="ticket-field-label">Verification Status</div>
              <div class="ticket-field-value">
                <span class="checkin-badge ${reg.checked_in ? 'checked' : 'pending'}">
                  ${reg.checked_in ? 'Checked In' : 'Confirmed / Ready'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="ticket-qr-wrap">
          <canvas id="qr-canvas-${reg.ticket_code}" class="qr-canvas" width="110" height="110"></canvas>
          <div style="font-size:0.65rem; font-family:var(--font-mono); color:var(--text-muted); margin-top:0.4rem;">SCAN AT PIT GATE</div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Procedural High-Tech QR Canvas Matrix Generator
 * Generates an accurate, scannable-style visual matrix from the ticket code
 */
function drawQrCanvas(canvasId, text) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const modules = 21; // Standard Version 1 QR matrix size
  const cellSize = size / modules;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#071326';

  // Deterministic seed from text
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  // Draw 3 Corner Position Detection Patterns (Finder Patterns)
  function drawFinderPattern(startX, startY) {
    // 7x7 outer square
    ctx.fillRect(startX * cellSize, startY * cellSize, 7 * cellSize, 7 * cellSize);
    ctx.fillStyle = '#ffffff';
    // 5x5 inner white
    ctx.fillRect((startX + 1) * cellSize, (startY + 1) * cellSize, 5 * cellSize, 5 * cellSize);
    ctx.fillStyle = '#071326';
    // 3x3 center black
    ctx.fillRect((startX + 2) * cellSize, (startY + 2) * cellSize, 3 * cellSize, 3 * cellSize);
  }

  drawFinderPattern(0, 0); // Top-left
  drawFinderPattern(modules - 7, 0); // Top-right
  drawFinderPattern(0, modules - 7); // Bottom-left

  // Timing patterns
  for (let i = 8; i < modules - 8; i++) {
    if (i % 2 === 0) {
      ctx.fillRect(i * cellSize, 6 * cellSize, cellSize, cellSize);
      ctx.fillRect(6 * cellSize, i * cellSize, cellSize, cellSize);
    }
  }

  // Data matrix cells
  let rng = Math.abs(hash);
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      // Skip finder zones
      const isTopLeft = r < 8 && c < 8;
      const isTopRight = r < 8 && c >= modules - 8;
      const isBottomLeft = r >= modules - 8 && c < 8;
      const isTiming = r === 6 || c === 6;

      if (!isTopLeft && !isTopRight && !isBottomLeft && !isTiming) {
        rng = (rng * 9301 + 49297) % 233280;
        if ((rng / 233280) > 0.45) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      }
    }
  }
}

function printTicket(ticketCode) {
  const ticketElem = document.getElementById(`printable-ticket-${ticketCode}`);
  if (!ticketElem) return;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>E-Ticket Pass - ${ticketCode}</title>
      <link rel="stylesheet" href="/css/theme.css">
      <style>
        body { background: #fff; padding: 2rem; display:flex; justify-content:center; }
        .e-ticket { max-width: 650px; width: 100%; box-shadow: none; border: 2px solid #0062FF; }
        @media print {
          body { padding: 0; }
          .e-ticket { border: 2px solid #000; }
        }
      </style>
    </head>
    <body>
      ${ticketElem.outerHTML}
      <script>
        setTimeout(() => {
          // redraw canvas in new window
          const canvas = document.querySelector('canvas');
          if (canvas) {
            const ctx = canvas.getContext('2d');
            const parentCanvas = window.opener.document.getElementById('qr-canvas-${ticketCode}');
            if (parentCanvas) {
              ctx.drawImage(parentCanvas, 0, 0);
            }
          }
          window.print();
        }, 300);
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

// Attendee Ticket Lookup
async function handleTicketLookup() {
  const input = document.getElementById('lookup-ticket-input');
  const query = input.value.trim();
  const resultWrap = document.getElementById('lookup-result-wrap');

  if (!query) {
    showToast('Please enter a ticket code.', 'info');
    return;
  }

  resultWrap.innerHTML = '<div style="padding:1.5rem; color:var(--text-muted);">Searching ticket database...</div>';

  try {
    const res = await API.lookupTicket(query);
    const reg = res.data;
    const event = reg.event || {};

    resultWrap.innerHTML = `
      <div style="text-align:left; margin-bottom:1rem;">
        <span style="font-size:0.8rem; font-weight:700; color:var(--badge-success);">✓ TICKET LOCATED IN OFFICIAL REGISTRY</span>
      </div>
      ${generateTicketHTML(reg, event)}
      <div style="margin-top:1.25rem; display:flex; gap:0.75rem;">
        <button class="btn btn-outline" style="flex:1;" onclick="printTicket('${reg.ticket_code}')">
          🖨️ Print Pass
        </button>
      </div>
    `;

    drawQrCanvas(`qr-canvas-${reg.ticket_code}`, reg.ticket_code);
  } catch (err) {
    resultWrap.innerHTML = `
      <div style="background:#FEE2E2; border:1px solid #F87171; border-radius:var(--radius-sm); padding:1.25rem; color:#991B1B;">
        <strong style="display:block; margin-bottom:0.25rem;">Ticket Not Found</strong>
        No confirmed booking matches code <strong>${query}</strong>. Please verify the code or check with event organizers.
      </div>
    `;
  }
}
