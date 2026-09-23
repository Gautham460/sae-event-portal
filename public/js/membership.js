/**
 * SAE Collegiate Membership & Joining Platform Logic
 */

let selectedMembershipTier = {
  name: 'Collegiate Membership',
  fee: 650
};

function selectMembershipTier(tierName, fee) {
  selectedMembershipTier = { name: tierName, fee: Number(fee) };
  
  // Highlight card
  document.querySelectorAll('.membership-tier-card').forEach(card => {
    card.classList.remove('selected');
    if (card.dataset.tier === tierName) {
      card.classList.add('selected');
    }
  });

  // Update tier select dropdown
  const select = document.getElementById('mem-tier-select');
  if (select) {
    select.value = tierName;
  }

  // Update total fee preview
  const feeDisplay = document.getElementById('mem-fee-display');
  if (feeDisplay) {
    feeDisplay.innerHTML = `&#8377; ${fee.toLocaleString('en-IN')}`;
  }

  // Smooth scroll to application form
  const formSec = document.getElementById('membership-application-section');
  if (formSec) {
    formSec.scrollIntoView({ behavior: 'smooth' });
  }
}

function handleTierDropdownChange() {
  const select = document.getElementById('mem-tier-select');
  const selectedOpt = select.options[select.selectedIndex];
  const fee = Number(selectedOpt.dataset.fee || 650);
  selectMembershipTier(selectedOpt.value, fee);
}

async function submitMembershipApplication(event) {
  event.preventDefault();

  const fullName = document.getElementById('mem-name').value.trim();
  const email = document.getElementById('mem-email').value.trim();
  const phone = document.getElementById('mem-phone').value.trim();
  const studentId = document.getElementById('mem-roll').value.trim();
  const college = document.getElementById('mem-college').value.trim();
  const department = document.getElementById('mem-department').value;
  const year = document.getElementById('mem-year').value;
  const preferredDivision = document.getElementById('mem-division').value;
  const subsystem = document.getElementById('mem-subsystem').value;
  const skills = document.getElementById('mem-skills').value.trim();

  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalHtml = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Submitting & Generating ID Card...';

  try {
    const payload = {
      full_name: fullName,
      email: email,
      phone: phone,
      student_id: studentId,
      college: college,
      department: department,
      year: year,
      preferred_division: preferredDivision,
      subsystem: subsystem,
      tier: selectedMembershipTier.name,
      amount_paid: selectedMembershipTier.fee,
      skills_interest: skills
    };

    const res = await API.createMembership(payload);
    const member = res.data;

    showToast('Welcome to SAE FISAT! Official Membership Card Issued.', 'success');

    // Render the digital member card
    renderIssuedMemberCard(member);

    // Refresh stats
    if (typeof loadStats === 'function') loadStats();
  } catch (err) {
    showToast(err.message || 'Membership application failed.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalHtml;
  }
}

function renderIssuedMemberCard(member) {
  const cardContainer = document.getElementById('issued-card-result');
  const formWrap = document.getElementById('membership-form-wrap');
  
  if (formWrap) formWrap.style.display = 'none';
  if (cardContainer) {
    cardContainer.style.display = 'block';
    cardContainer.innerHTML = `
      <div style="text-align:center; margin-bottom:1.5rem;">
        <div style="width:52px; height:52px; background:#DCFCE7; color:#15803D; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:1.75rem; font-weight:700;">✓</div>
        <h3 style="font-family:var(--font-heading); font-size:2rem; color:var(--navy-dark); margin-top:0.65rem;">Membership Confirmed!</h3>
        <p style="font-size:0.9rem; color:var(--text-muted); max-width:540px; margin:0 auto;">
          Welcome aboard, <strong>${member.full_name}</strong>! Your official SAEINDIA FISAT Collegiate Membership ID Card is active and verified.
        </p>
      </div>

      ${generateMemberCardHTML(member)}

      <div style="display:flex; justify-content:center; gap:1rem; margin-top:2rem; flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="printMemberCard('${member.membership_id}')">
          🖨️ Print / Save ID Card
        </button>
        <button class="btn btn-outline" onclick="resetMembershipForm()">
          + Register Another Member
        </button>
      </div>
    `;

    setTimeout(() => {
      drawMemberQrCanvas(`member-qr-${member.membership_id}`, member.membership_id);
    }, 60);

    cardContainer.scrollIntoView({ behavior: 'smooth' });
  }
}

function generateMemberCardHTML(member) {
  return `
    <div class="member-id-card" id="printable-card-${member.membership_id}">
      <div class="card-chip"></div>
      
      <div class="card-top-strip">
        <div style="display:flex; align-items:center; gap:0.75rem;">
          <img src="/images/sae-fisat-logo.png" alt="SAE FISAT" style="height:32px; width:auto; display:block; filter:drop-shadow(0 1px 3px rgba(0,0,0,0.08));" />
          <div style="border-left:1px solid rgba(0,98,255,0.25); padding-left:0.65rem;">
            <div class="card-org-title">SAEINDIA COLLEGIATE CHAPTER</div>
            <div class="card-org-sub">FISAT Hormis Nagar &bull; Kerala</div>
          </div>
        </div>
        <div class="card-status-badge">${member.status || 'Active / Verified'}</div>
      </div>

      <div class="card-main-grid">
        <div class="card-photo-avatar">
          <div class="avatar-initials">${(member.full_name || 'S').charAt(0).toUpperCase()}</div>
          <span class="card-badge-pill">${member.tier}</span>
        </div>

        <div class="card-details">
          <div class="card-member-name">${member.full_name}</div>
          <div class="card-member-id">ID: <code>${member.membership_id}</code></div>

          <div class="card-meta-grid">
            <div>
              <span class="card-lbl">Department & Year</span>
              <span class="card-val">${member.department} &bull; ${member.year}</span>
            </div>
            <div>
              <span class="card-lbl">Student Roll No</span>
              <span class="card-val">${member.student_id || 'N/A'}</span>
            </div>
            <div>
              <span class="card-lbl">Racing Division</span>
              <span class="card-val highlight">${member.preferred_division}</span>
            </div>
            <div>
              <span class="card-lbl">Specialized Subsystem</span>
              <span class="card-val">${member.subsystem || 'Chassis Dynamics'}</span>
            </div>
          </div>
        </div>

        <div class="card-qr-section">
          <canvas id="member-qr-${member.membership_id}" width="96" height="96" style="border-radius:4px; background:#fff; padding:4px;"></canvas>
          <div class="card-validity">VALID THRU: <strong>${member.valid_until || '2027-08-31'}</strong></div>
        </div>
      </div>

      <div class="card-bottom-strip">
        <span>AUTHORISED COLLEGIATE CHAPTER MEMBER</span>
        <span>FISAT / SAE-INDIA FEDERATION</span>
      </div>
    </div>
  `;
}

function drawMemberQrCanvas(canvasId, text) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const modules = 21;
  const cellSize = size / modules;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#071326';

  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  function drawFinderPattern(startX, startY) {
    ctx.fillRect(startX * cellSize, startY * cellSize, 7 * cellSize, 7 * cellSize);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect((startX + 1) * cellSize, (startY + 1) * cellSize, 5 * cellSize, 5 * cellSize);
    ctx.fillStyle = '#071326';
    ctx.fillRect((startX + 2) * cellSize, (startY + 2) * cellSize, 3 * cellSize, 3 * cellSize);
  }

  drawFinderPattern(0, 0);
  drawFinderPattern(modules - 7, 0);
  drawFinderPattern(0, modules - 7);

  let rng = Math.abs(hash);
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      const isTopLeft = r < 8 && c < 8;
      const isTopRight = r < 8 && c >= modules - 8;
      const isBottomLeft = r >= modules - 8 && c < 8;
      if (!isTopLeft && !isTopRight && !isBottomLeft) {
        rng = (rng * 9301 + 49297) % 233280;
        if ((rng / 233280) > 0.48) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      }
    }
  }
}

function printMemberCard(membershipId) {
  const cardElem = document.getElementById(`printable-card-${membershipId}`);
  if (!cardElem) return;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>SAE Membership ID Card - ${membershipId}</title>
      <link rel="stylesheet" href="/css/theme.css">
      <style>
        body { background: #fff; padding: 2.5rem; display:flex; justify-content:center; }
        .member-id-card { box-shadow: none; border: 2px solid #0062FF; }
        @media print {
          body { padding: 0; }
        }
      </style>
    </head>
    <body>
      ${cardElem.outerHTML}
      <script>
        setTimeout(() => {
          const canvas = document.querySelector('canvas');
          if (canvas && window.opener) {
            const parent = window.opener.document.getElementById('member-qr-${membershipId}');
            if (parent) {
              const ctx = canvas.getContext('2d');
              ctx.drawImage(parent, 0, 0);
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

function resetMembershipForm() {
  document.getElementById('membership-application-form').reset();
  document.getElementById('issued-card-result').style.display = 'none';
  document.getElementById('membership-form-wrap').style.display = 'block';
  selectMembershipTier('Collegiate Membership', 650);
}

// Self-Service Lookup for Member ID Card
async function handleMemberLookup() {
  const input = document.getElementById('lookup-member-input');
  const query = input.value.trim();
  const resultWrap = document.getElementById('member-lookup-result-wrap');

  if (!query) {
    showToast('Please enter Member ID, Email, or Roll No.', 'info');
    return;
  }

  resultWrap.innerHTML = '<div style="padding:1.5rem; color:var(--text-muted); text-align:center;">Verifying membership records...</div>';

  try {
    const res = await API.lookupMembership(query);
    const member = res.data;

    resultWrap.innerHTML = `
      <div style="text-align:left; margin-bottom:1rem;">
        <span style="font-size:0.8rem; font-weight:700; color:var(--badge-success);">✓ VERIFIED ACTIVE SAE COLLEGIATE MEMBER</span>
      </div>
      ${generateMemberCardHTML(member)}
      <div style="margin-top:1.5rem; display:flex; justify-content:center; gap:1rem;">
        <button class="btn btn-outline" onclick="printMemberCard('${member.membership_id}')">
          🖨️ Print / Download ID Card
        </button>
      </div>
    `;

    drawMemberQrCanvas(`member-qr-${member.membership_id}`, member.membership_id);
  } catch (err) {
    resultWrap.innerHTML = `
      <div style="background:#FEE2E2; border:1px solid #F87171; border-radius:var(--radius-sm); padding:1.25rem; color:#991B1B; text-align:left;">
        <strong style="display:block; margin-bottom:0.25rem;">Member Record Not Found</strong>
        No active membership matches <strong>${query}</strong>. Please check your spelling or apply below for new membership.
      </div>
    `;
  }
}
