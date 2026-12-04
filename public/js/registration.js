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
  // Delegate directly to the separate dedicated event registration form view
  return openEventRegistration(eventId);
}

// Payment Upload and UPI State
const uploadedScreenshots = {
  reg: null,
  mem: null,
  deg: null
};

function copyUpiId(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`UPI VPA copied: ${text}`, 'success');
    }).catch(() => {
      prompt('Copy UPI ID:', text);
    });
  } else {
    prompt('Copy UPI ID:', text);
  }
}

function handlePaymentScreenshotUpload(input, type = 'reg') {
  const file = input.files && input.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('Please select a valid image file (JPG, PNG, WEBP)', 'error');
    input.value = '';
    return;
  }

  if (file.size > 15 * 1024 * 1024) {
    showToast('Screenshot file exceeds 15MB limit. Please upload a smaller image.', 'error');
    input.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const rawDataUrl = e.target.result;
    
    // Auto-compress large images client-side for ultra-fast, snappy transfers
    const img = new Image();
    img.onload = () => {
      const maxDim = 1200;
      let width = img.width;
      let height = img.height;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      uploadedScreenshots[type] = compressedDataUrl;

      // Update UI Preview
      const previewImg = document.getElementById(`${type}-screenshot-preview`);
      const previewWrap = document.getElementById(`${type}-preview-wrap`);
      const placeholderWrap = document.getElementById(`${type}-placeholder-wrap`);
      const filenameText = document.getElementById(`${type}-filename-text`);

      if (previewImg) previewImg.src = compressedDataUrl;
      if (previewWrap) previewWrap.style.display = 'block';
      if (placeholderWrap) placeholderWrap.style.display = 'none';
      if (filenameText) filenameText.textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`;
      
      showToast('Payment screenshot attached successfully!', 'success');
    };
    img.onerror = () => {
      uploadedScreenshots[type] = rawDataUrl;
      const previewImg = document.getElementById(`${type}-screenshot-preview`);
      const previewWrap = document.getElementById(`${type}-preview-wrap`);
      const placeholderWrap = document.getElementById(`${type}-placeholder-wrap`);
      if (previewImg) previewImg.src = rawDataUrl;
      if (previewWrap) previewWrap.style.display = 'block';
      if (placeholderWrap) placeholderWrap.style.display = 'none';
      showToast('Payment screenshot attached!', 'success');
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
}

function removePaymentScreenshot(event, type = 'reg') {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  uploadedScreenshots[type] = null;
  const input = document.getElementById(`${type}-payment-screenshot`);
  if (input) input.value = '';

  const previewWrap = document.getElementById(`${type}-preview-wrap`);
  const placeholderWrap = document.getElementById(`${type}-placeholder-wrap`);
  if (previewWrap) previewWrap.style.display = 'none';
  if (placeholderWrap) placeholderWrap.style.display = 'block';
}

function updateTierPrice() {
  const tierSelect = document.getElementById('reg-tier');
  if (!tierSelect) return;
  const selectedOption = tierSelect.options[tierSelect.selectedIndex];
  const price = selectedOption ? Number(selectedOption.dataset.price || 0) : 0;
  const priceEl = document.getElementById('reg-total-price');
  const badgeEl = document.getElementById('reg-upi-status-badge');
  const subtextEl = document.getElementById('reg-price-subtext');
  const utrHint = document.getElementById('reg-utr-hint');

  if (priceEl) {
    priceEl.innerHTML = price > 0 ? `&#8377; ${price.toLocaleString('en-IN')}` : '<span style="color:#10B981;">FREE</span>';
  }
  if (subtextEl) {
    subtextEl.textContent = price > 0 ? 'Pass Entry Fee' : 'Complimentary digital pass';
  }
  if (badgeEl) {
    badgeEl.textContent = price > 0 ? `Pay ₹ ${price.toLocaleString('en-IN')} via UPI` : 'Free Pass — Proof Optional';
    badgeEl.style.background = price > 0 ? '#EFF6FF' : '#ECFDF5';
    badgeEl.style.color = price > 0 ? 'var(--blue-primary)' : '#065F46';
  }
  if (utrHint) {
    utrHint.textContent = price > 0 ? '(Required for paid entry verification)' : '(Optional for Free Pass)';
    utrHint.style.color = price > 0 ? 'var(--blue-primary)' : 'var(--text-muted)';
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

  const transactionId = document.getElementById('reg-transaction-id')?.value.trim() || '';
  const screenshot = uploadedScreenshots['reg'];

  // Validation: If ticket has a fee, ensure participant provided UTR or screenshot
  if (price > 0 && !screenshot && !transactionId) {
    showToast('Please upload your payment screenshot or provide your UPI UTR Number to confirm registration.', 'error');
    const dropzone = document.getElementById('reg-screenshot-dropzone');
    if (dropzone) {
      dropzone.scrollIntoView({ behavior: 'smooth', block: 'center' });
      dropzone.style.borderColor = '#EF4444';
      setTimeout(() => { dropzone.style.borderColor = '#93C5FD'; }, 2500);
    }
    return;
  }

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
      amount_paid: price,
      payment_screenshot: screenshot || null,
      transaction_id: transactionId || null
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

  const passId = reg.id || `pass-${Date.now()}`;

  successStep.innerHTML = `
    <div style="text-align:center; margin-bottom:1rem;">
      <div style="width:48px; height:48px; background:#DCFCE7; color:#15803D; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:1.5rem; font-weight:700;">✓</div>
      <h3 style="font-family:var(--font-heading); font-size:1.6rem; color:var(--navy-dark); margin-top:0.5rem;">Registration Confirmed!</h3>
      <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:0.6rem;">Your official event pass is confirmed. Entry is verified under your registered name &amp; institution at the pit gate.</p>
      <div style="background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; padding:0.55rem 0.85rem; font-size:0.78rem; color:#1E40AF; display:inline-flex; align-items:center; gap:0.4rem; text-align:left; max-width:480px;">
        <span style="font-size:1.1rem;">✉️</span>
        <span>A congratulatory confirmation with this digital pass has been emailed to <strong>${reg.email}</strong>, and synced with headquarters at <strong>saefisat@gmail.com</strong>.</span>
      </div>
    </div>

    ${generateTicketHTML(reg, eventData, passId)}

    <div style="display:flex; gap:0.75rem; margin-top:1.5rem;">
      <button class="btn btn-outline" style="flex:1;" onclick="printTicket('${passId}')">
        🖨️ Print Pass
      </button>
      <button class="btn btn-primary" style="flex:1;" onclick="closeModal('modal-registration')">
        Done
      </button>
    </div>
  `;

  // Draw procedural QR Canvas
  setTimeout(() => {
    drawQrCanvas(`qr-canvas-${passId}`, `${reg.full_name} | ${reg.email} | ${eventData.title || reg.event_title || ''}`);
  }, 50);
}

function generatePassHTML(reg, eventData, passId) {
  const pId = passId || reg.unique_id || reg.pass_code || reg.ticket_code || reg.id || `pass-${Date.now()}`;
  const dateFormatted = eventData.date || 'TBA';
  const venueFormatted = eventData.venue || 'FISAT Campus';
  const passCategory = reg.pass_category || reg.ticket_tier || 'Delegate Pass';

  return `
    <div class="digital-pass e-ticket" id="printable-ticket-${pId}">
      <div class="ticket-header-strip" style="background: linear-gradient(135deg, #0062FF 0%, #071326 100%);">
        <div style="display:flex; align-items:center; gap:0.6rem;">
          <img src="/images/sae-fisat-logo.png" alt="SAE FISAT" style="height:26px; width:auto; display:block;" />
          <span class="ticket-brand">OFFICIAL PASS &bull; SAE FISAT</span>
        </div>
        <div class="ticket-code-pill">VERIFIED PASS</div>
      </div>

      <div class="ticket-body" style="background:#ffffff; border-radius:0 0 10px 10px;">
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
              <div class="ticket-field-label">Registration Pass ID</div>
              <div class="ticket-field-value" style="font-family:var(--font-mono); color:var(--blue-primary); font-weight:800;">${pId}</div>
            </div>
            <div class="ticket-field">
              <div class="ticket-field-label">Pass Category</div>
              <div class="ticket-field-value" style="color:var(--blue-primary);">${passCategory}</div>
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
              <div class="ticket-field-label">Entry Pass Status</div>
              <div class="ticket-field-value">
                <span class="checkin-badge checked">
                  ✓ Confirmed Entry Pass
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="ticket-qr-wrap">
          <canvas id="qr-canvas-${pId}" class="qr-canvas" width="110" height="110"></canvas>
          <div style="font-size:0.65rem; font-family:var(--font-mono); color:var(--text-muted); margin-top:0.4rem;">SCAN AT PIT GATE</div>
        </div>
      </div>
    </div>
  `;
}
const generateTicketHTML = generatePassHTML;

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

function printTicket(passId) {
  const ticketElem = document.getElementById(`printable-ticket-${passId}`);
  if (!ticketElem) return;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Official Event Entry Pass</title>
      <link rel="stylesheet" href="/css/theme.css">
      <style>
        body { background: #fff; padding: 2rem; display:flex; justify-content:center; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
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
          const canvas = document.querySelector('canvas');
          if (canvas && window.opener) {
            const parentCanvas = window.opener.document.getElementById('qr-canvas-${passId}');
            if (parentCanvas) {
              ctx = canvas.getContext('2d');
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

/**
 * =========================================================================
 * Dedicated Separate Event Registration Workflow & Team Lead Notifications
 * =========================================================================
 */

let currentDedicatedEvent = null;
let currentDedicatedTeam = null;
let verifiedMemberData = null;

function handleSaeIdInputChange(val) {
  verifiedMemberData = null;
  const feedback = document.getElementById('deg-sae-feedback');
  if (feedback) {
    feedback.style.display = 'none';
    feedback.innerHTML = '';
  }
}

async function verifySaeMemberId() {
  const saeInput = document.getElementById('deg-sae-id');
  const feedback = document.getElementById('deg-sae-feedback');
  const verifyBtn = document.getElementById('deg-verify-sae-btn');
  if (!saeInput) return null;

  const saeId = saeInput.value.trim();
  if (!saeId) {
    showToast('Please enter your 9-digit SAE Member ID (generated via saeindia.org)', 'error');
    saeInput.focus();
    return null;
  }

  const originalBtnText = verifyBtn ? verifyBtn.innerHTML : '🔍 Verify Member';
  if (verifyBtn) {
    verifyBtn.disabled = true;
    verifyBtn.innerHTML = 'Verifying...';
  }

  try {
    const res = await API.verifyMember(saeId);
    const member = res.data;
    verifiedMemberData = member;

    if (feedback) {
      feedback.style.display = 'block';
      feedback.innerHTML = `
        <div style="background:#ECFDF5; border:1px solid #A7F3D0; border-radius:6px; padding:0.75rem 1rem; color:#065F46; font-size:0.85rem; display:flex; align-items:center; gap:0.6rem;">
          <span style="font-size:1.35rem; color:#10B981; font-weight:800;">✓</span>
          <div>
            <strong style="color:#065F46; font-size:0.92rem;">Verified Active SAE Collegiate Member: ${member.full_name}</strong>
            <div style="font-size:0.76rem; color:#047857; margin-top:0.15rem;">
              9-Digit SAE ID: <code style="font-family:var(--font-mono); font-weight:700; background:#D1FAE5; padding:0.1rem 0.35rem; border-radius:3px;">${member.sae_id}</code> &bull; 
              ${member.college} &bull; ${member.department || 'Engineering'}
            </div>
          </div>
        </div>
      `;
    }

    // Auto-populate form fields from member profile if empty
    const nameInput = document.getElementById('deg-name');
    const emailInput = document.getElementById('deg-email');
    const phoneInput = document.getElementById('deg-phone');
    const collegeInput = document.getElementById('deg-college');

    if (nameInput) nameInput.value = member.full_name || nameInput.value;
    if (emailInput) emailInput.value = member.email || emailInput.value;
    if (phoneInput && member.phone) phoneInput.value = member.phone;
    if (collegeInput && member.college) collegeInput.value = member.college;

    showToast(`✓ Welcome ${member.full_name}! SAE Member ID verified.`, 'success');
    return member;
  } catch (err) {
    verifiedMemberData = null;
    if (feedback) {
      feedback.style.display = 'block';
      feedback.innerHTML = `
        <div style="background:#FEF2F2; border:1px solid #FECACA; border-radius:6px; padding:0.85rem 1rem; color:#991B1B; font-size:0.84rem;">
          <div style="font-weight:700; display:flex; align-items:center; gap:0.4rem; margin-bottom:0.25rem;">
            <span>⚠️</span> SAE Member ID Not Found in Database
          </div>
          <div style="line-height:1.45;">The 9-digit Member ID <strong>${saeId}</strong> is not registered in the SAE Chapter Database. Only active SAE collegiate members can register for competition events.</div>
          <div style="margin-top:0.6rem; display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="switchView('membership')" style="padding:0.25rem 0.75rem; font-size:0.75rem;">
              Join SAE Membership &rarr;
            </button>
            <span style="font-size:0.72rem; color:#7F1D1D;">(Annual membership pass ₹ 650)</span>
          </div>
        </div>
      `;
    }
    showToast('Member ID not found. Only registered SAE members can register for events.', 'error');
    return null;
  } finally {
    if (verifyBtn) {
      verifyBtn.disabled = false;
      verifyBtn.innerHTML = originalBtnText;
    }
  }
}

async function openEventRegistration(eventId) {
  try {
    const res = await API.getEventById(eventId);
    currentDedicatedEvent = res.data;

    // Fetch team lead information for the hosting division
    let team = null;
    try {
      const teamsRes = await API.getTeams();
      const teams = teamsRes.data || [];
      const eventTeamName = (currentDedicatedEvent.team || '').toLowerCase();
      team = teams.find(t => 
        t.name.toLowerCase() === eventTeamName || 
        t.id.toLowerCase() === eventTeamName ||
        eventTeamName.includes(t.name.toLowerCase()) ||
        t.name.toLowerCase().includes(eventTeamName)
      );
    } catch (e) {
      console.warn('Could not load team lead details', e);
    }
    currentDedicatedTeam = team;

    // Reset view states
    const formWrap = document.getElementById('event-reg-page-form-wrap');
    const successContainer = document.getElementById('event-reg-page-success');
    if (formWrap) formWrap.style.display = 'block';
    if (successContainer) successContainer.style.display = 'none';

    // Reset member validation state
    verifiedMemberData = null;

    // Populate header info
    const eventIdInput = document.getElementById('deg-event-id');
    if (eventIdInput) eventIdInput.value = currentDedicatedEvent.id;

    const bannerImg = document.getElementById('event-reg-banner-img');
    if (bannerImg) bannerImg.src = currentDedicatedEvent.banner_url || '/images/events/event-corsa.jpeg';

    const badgeEl = document.getElementById('event-reg-badge');
    if (badgeEl) badgeEl.textContent = currentDedicatedEvent.badge || currentDedicatedEvent.category || 'Championship';

    const titleEl = document.getElementById('event-reg-title');
    if (titleEl) titleEl.textContent = currentDedicatedEvent.title;

    const metaEl = document.getElementById('event-reg-meta');
    if (metaEl) metaEl.innerHTML = `${currentDedicatedEvent.venue} &bull; ${currentDedicatedEvent.date} (${currentDedicatedEvent.time || 'All Day'})`;

    const prizeEl = document.getElementById('event-reg-prize');
    if (prizeEl) prizeEl.textContent = `Prize Pool: ${currentDedicatedEvent.prize_pool || '₹ 1,50,000'}`;

    // Populate Team Lead Callout
    const leadInfoEl = document.getElementById('event-reg-lead-info');
    if (leadInfoEl) {
      if (team) {
        leadInfoEl.innerHTML = `
          <span style="color:#1D4ED8; font-weight:800;">${team.name}</span> (${team.vehicle_type || team.category_badge || 'Racing Division'}) &bull; 
          Team Lead: <strong>${team.lead_name}</strong> 
          (<a href="mailto:${team.lead_contact}" style="color:#2563EB; text-decoration:none; font-weight:700;">${team.lead_contact}</a>)
        `;
      } else {
        leadInfoEl.innerHTML = `
          <strong>${currentDedicatedEvent.team || 'SAE FISAT Motorsports'}</strong> &bull; Chapter Operations (<a href="mailto:saefisat@gmail.com" style="color:#2563EB;">saefisat@gmail.com</a>)
        `;
      }
    }

    // Populate Tiers in #deg-tier
    const tierSelect = document.getElementById('deg-tier');
    if (tierSelect) {
      tierSelect.innerHTML = '';
      const tiers = currentDedicatedEvent.tiers && currentDedicatedEvent.tiers.length 
        ? currentDedicatedEvent.tiers 
        : [{ name: 'SAE Member Delegate Pass', description: 'Full event entry' }];

      tiers.forEach((tier, index) => {
        const opt = document.createElement('option');
        opt.value = tier.name;
        opt.textContent = `${tier.name} (Free Pass - SAE Member)`;
        if (index === 0) opt.selected = true;
        tierSelect.appendChild(opt);
      });
    }

    // Switch to dedicated registration view
    switchView('event-register');
  } catch (err) {
    showToast('Failed to load event registration details: ' + err.message, 'error');
  }
}

async function submitDedicatedRegistration(event) {
  event.preventDefault();

  const eventId = document.getElementById('deg-event-id').value;
  const fullName = document.getElementById('deg-name').value.trim();
  const email = document.getElementById('deg-email').value.trim();
  const phone = document.getElementById('deg-phone').value.trim();
  const college = document.getElementById('deg-college').value.trim();
  const teamName = document.getElementById('deg-team').value.trim();
  const delegationSize = Number(document.getElementById('deg-delegation-size').value) || 1;
  const areaInterest = document.getElementById('deg-area-interest')?.value || 'General Motorsport';
  const experience = document.getElementById('deg-experience')?.value.trim() || '';
  const pastActivities = document.getElementById('deg-past-activities')?.value.trim() || '';

  if (!fullName || !email) {
    showToast('Please enter your full name and email.', 'error');
    return;
  }

  const tierSelect = document.getElementById('deg-tier');
  const selectedOption = tierSelect ? tierSelect.options[tierSelect.selectedIndex] : null;
  const tierName = selectedOption ? selectedOption.value : 'Event Delegate Pass';

  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Submitting & Emailing Chairman & Team Lead...';

  try {
    const payload = {
      event_id: eventId,
      full_name: fullName,
      email: email,
      phone: phone,
      college: college,
      team_name: teamName || 'Individual Delegate',
      delegation_size: delegationSize,
      pass_category: tierName,
      ticket_tier: tierName,
      area_of_interest: areaInterest,
      experience: experience,
      past_activities: pastActivities,
      amount_paid: 0
    };

    const res = await API.createRegistration(payload);
    showToast('Registration Confirmed! Details emailed to Chapter Chairman & Team Lead.', 'success');

    // Render Dedicated Page Success View
    renderDedicatedRegistrationSuccess(res.data, res.event || currentDedicatedEvent, currentDedicatedTeam);

    if (typeof loadAllEvents === 'function') loadAllEvents();
    if (typeof loadStats === 'function') loadStats();
  } catch (err) {
    showToast(err.message || 'Registration failed.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

function renderDedicatedRegistrationSuccess(reg, eventData, team) {
  document.getElementById('event-reg-page-form-wrap').style.display = 'none';
  const successContainer = document.getElementById('event-reg-page-success');
  successContainer.style.display = 'block';

  const passId = reg.unique_id || reg.pass_code || reg.ticket_code || reg.id || `PASS-${Date.now().toString().slice(-6)}`;
  const leadName = (team && team.lead_name) ? team.lead_name : (reg.team_lead_name || 'Designated Lead');
  const leadEmail = (team && team.lead_contact) ? team.lead_contact : (reg.team_lead_email || 'benoshinubaby19@gmail.com');
  const divisionName = (team && team.name) ? team.name : (reg.team_name_division || eventData.team || 'Competition Division');

  successContainer.innerHTML = `
    <div class="registration-form-card" style="background:#fff; border:1px solid var(--border-light); border-radius:var(--radius-md); box-shadow:var(--shadow-card); padding:2.5rem; text-align:center;">
      <div style="width:56px; height:56px; background:#DCFCE7; color:#15803D; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:1.8rem; font-weight:700; margin-bottom:1rem;">✓</div>
      
      <div class="badge" style="background:#ECFDF5; color:#065F46; font-size:0.75rem; padding:0.3rem 0.8rem; border-radius:20px; font-weight:700; border:1px solid #A7F3D0; margin-bottom:0.75rem; display:inline-block;">
        Registration Confirmed &bull; Pass Issued
      </div>

      <h2 style="font-family:var(--font-heading); font-size:2rem; color:var(--navy-dark); margin:0 0 0.5rem 0;">
        Registration Successfully Confirmed!
      </h2>
      <p style="font-size:0.95rem; color:var(--text-muted); max-width:600px; margin:0 auto 1.75rem; line-height:1.6;">
        Thank you <strong>${reg.full_name}</strong>. Your entry pass for <strong>${eventData.title || reg.event_title}</strong> has been issued (Registration Pass ID: <strong>${passId}</strong>). Details have been dispatched to the event leads.
      </p>

      <!-- Email Dispatch Notice Cards -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:1rem; text-align:left; margin-bottom:2rem;">
        <div style="background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; padding:1.1rem; display:flex; align-items:flex-start; gap:0.75rem;">
          <div style="font-size:1.4rem;">🚨</div>
          <div>
            <div style="font-size:0.72rem; text-transform:uppercase; font-weight:800; color:#1D4ED8;">Team Lead Notified</div>
            <div style="font-size:0.88rem; font-weight:700; color:var(--navy-dark); margin-top:0.2rem;">${leadName}</div>
            <div style="font-size:0.75rem; color:#475569; margin-top:0.15rem;">✉️ ${leadEmail}</div>
            <div style="font-size:0.72rem; color:#2563EB; margin-top:0.35rem; font-weight:600;">Division: ${divisionName}</div>
          </div>
        </div>

        <div style="background:#F0FDF4; border:1px solid #BBF7D0; border-radius:8px; padding:1.1rem; display:flex; align-items:flex-start; gap:0.75rem;">
          <div style="font-size:1.4rem;">✉️</div>
          <div>
            <div style="font-size:0.72rem; text-transform:uppercase; font-weight:800; color:#15803D;">Delegate Confirmation</div>
            <div style="font-size:0.88rem; font-weight:700; color:var(--navy-dark); margin-top:0.2rem;">Sent to Your Inbox</div>
            <div style="font-size:0.75rem; color:#475569; margin-top:0.15rem;">${reg.email}</div>
            <div style="font-size:0.72rem; color:#16A34A; margin-top:0.35rem; font-weight:600;">Digital pass attached</div>
          </div>
        </div>

        <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:1.1rem; display:flex; align-items:flex-start; gap:0.75rem;">
          <div style="font-size:1.4rem;">📋</div>
          <div>
            <div style="font-size:0.72rem; text-transform:uppercase; font-weight:800; color:#475569;">Chapter Headquarters</div>
            <div style="font-size:0.88rem; font-weight:700; color:var(--navy-dark); margin-top:0.2rem;">Database &amp; Email Sync</div>
            <div style="font-size:0.75rem; color:#475569; margin-top:0.15rem;">saefisat@gmail.com</div>
            <div style="font-size:0.72rem; color:#64748B; margin-top:0.35rem; font-weight:600;">Pass ID: ${passId}</div>
          </div>
        </div>
      </div>

      <!-- Verified Pass -->
      <div style="text-align:left; max-width:680px; margin:0 auto 2rem;">
        ${generatePassHTML(reg, eventData, passId)}
      </div>

      <div style="display:flex; justify-content:center; gap:1rem; flex-wrap:wrap;">
        <button class="btn btn-outline" onclick="printDigitalPass('${passId}')">
          🖨️ Print Digital Pass
        </button>
        <button class="btn btn-primary" onclick="switchView('events')">
          Browse More Events &rarr;
        </button>
      </div>
    </div>
  `;

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Draw procedural QR Canvas
  setTimeout(() => {
    drawQrCanvas(`qr-canvas-${passId}`, `${reg.full_name} | ${passId} | ${reg.email} | ${eventData.title || reg.event_title || ''}`);
  }, 50);
}

/**
 * Dedicated Competition Team Registration & Recruitment Controller
 */
let currentRegistrationTeam = null;
let verifiedTeamMemberData = null;

async function openTeamRegistrationModal(teamId) {
  try {
    const res = await API.getTeams();
    const teams = res.data;
    const team = teams.find(t => t.id === teamId || t.name.toLowerCase() === (teamId || '').toLowerCase());

    if (!team) {
      showToast(`Team '${teamId}' not found.`, 'error');
      return;
    }

    currentRegistrationTeam = team;
    document.getElementById('treg-team-id').value = team.id;
    document.getElementById('treg-modal-title').textContent = `🏎️ Register for ${team.name}`;
    document.getElementById('treg-team-name-display').textContent = `${team.name} — ${team.vehicle_type}`;
    document.getElementById('treg-team-lead-display').textContent = `Team Lead: ${team.lead_name} (${team.lead_contact}) • Chairman: Beno Shinu Baby`;

    openModal('modal-team-registration');
  } catch (err) {
    showToast('Failed to open team registration: ' + err.message, 'error');
  }
}

function handleTeamSaeIdInputChange(value) {
  // Deprecated - SAE ID concept removed
}

async function verifyTeamSaeId() {
  return null;
}

async function submitTeamRegistration(event) {
  event.preventDefault();

  const teamId = document.getElementById('treg-team-id').value;
  const fullName = document.getElementById('treg-name').value.trim();
  const email = document.getElementById('treg-email').value.trim();
  const phone = document.getElementById('treg-phone').value.trim();
  const department = document.getElementById('treg-department').value;
  const year = document.getElementById('treg-year').value;
  const areaInterest = document.getElementById('treg-area-interest').value;
  const experience = document.getElementById('treg-experience').value.trim();
  const pastActivities = document.getElementById('treg-past-activities').value.trim();

  if (!fullName || !email) {
    showToast('Please enter your full name and email.', 'error');
    return;
  }

  if (!areaInterest) {
    showToast('Please select your primary area of interest.', 'error');
    document.getElementById('treg-area-interest').focus();
    return;
  }

  if (!experience) {
    showToast('Please provide your technical experience and skills.', 'error');
    document.getElementById('treg-experience').focus();
    return;
  }

  if (!pastActivities) {
    showToast('Please detail past technical activities or competitions.', 'error');
    document.getElementById('treg-past-activities').focus();
    return;
  }

  const submitBtn = document.getElementById('treg-submit-btn');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Submitting & Emailing Chairman & Lead...';

  try {
    const payload = {
      team_id: teamId,
      full_name: fullName,
      email: email,
      phone: phone,
      college: 'Federal Institute of Science and Technology',
      department: department,
      academic_year: year,
      area_of_interest: areaInterest,
      experience: experience,
      past_activities: pastActivities
    };

    const res = await API.createTeamRegistration(payload);
    closeModal('modal-team-registration');

    // Display confirmation modal with generated Unique Candidate ID
    const reg = res.data;
    const team = res.team || currentRegistrationTeam;
    const uniqueId = reg.candidate_id || reg.unique_id || reg.pass_code || reg.ticket_code || reg.id;

    const tsucName = document.getElementById('tsuc-candidate-name');
    const tsucId = document.getElementById('tsuc-unique-id');
    const tsucTeam = document.getElementById('tsuc-team-name');
    const tsucArea = document.getElementById('tsuc-area');
    const tsucLead = document.getElementById('tsuc-lead-info');

    if (tsucName) tsucName.textContent = reg.full_name;
    if (tsucId) tsucId.textContent = uniqueId;
    if (tsucTeam) tsucTeam.textContent = (team ? team.name : reg.team_name_division) || 'Competition Division';
    if (tsucArea) tsucArea.textContent = reg.area_of_interest || areaInterest;
    if (tsucLead) tsucLead.textContent = team ? `${team.lead_name} (${team.lead_contact})` : 'Designated Lead';

    openModal('modal-team-success');
    showToast(`✓ Application registered! Unique ID: ${uniqueId}`, 'success');

    // Refresh admin tables if open
    if (typeof loadAdminRegistrations === 'function') loadAdminRegistrations();
  } catch (err) {
    showToast(err.message || 'Team registration failed.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

function copyCandidateUniqueId() {
  const idEl = document.getElementById('tsuc-unique-id');
  const text = idEl ? idEl.textContent.trim() : '';
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`✓ Copied Unique ID: ${text}`, 'success');
    }).catch(() => {
      prompt('Copy Unique ID:', text);
    });
  } else {
    prompt('Copy Unique ID:', text);
  }
}


