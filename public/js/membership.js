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
  const skills = document.getElementById('mem-skills')?.value.trim() || '';

  const transactionId = document.getElementById('mem-transaction-id')?.value.trim() || '';
  const saeId = document.getElementById('mem-sae-id')?.value.trim() || null;
  const screenshot = (typeof uploadedScreenshots !== 'undefined' && uploadedScreenshots['mem']) ? uploadedScreenshots['mem'] : null;

  if (!screenshot && !transactionId) {
    showToast('Please upload your chapter dues payment screenshot or provide your UPI UTR Number.', 'error');
    const dropzone = document.getElementById('mem-screenshot-dropzone');
    if (dropzone) {
      dropzone.scrollIntoView({ behavior: 'smooth', block: 'center' });
      dropzone.style.borderColor = '#EF4444';
      setTimeout(() => { dropzone.style.borderColor = '#93C5FD'; }, 2500);
    }
    return;
  }

  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalHtml = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Submitting & Registering Member...';

  try {
    const payload = {
      full_name: fullName,
      email: email,
      phone: phone,
      student_id: studentId,
      college: college,
      department: department,
      year: year,
      sae_id: saeId,
      preferred_division: 'SAE Collegiate Member (Full Chapter Access)',
      subsystem: 'Universal Access (All 9 Engineering Divisions & Labs)',
      tier: selectedMembershipTier.name,
      amount_paid: selectedMembershipTier.fee,
      payment_screenshot: screenshot || null,
      transaction_id: transactionId || null,
      skills_interest: skills
    };

    const res = await API.createMembership(payload);
    const member = res.data;

    showToast('Welcome to SAE FISAT! Official Membership Confirmed.', 'success');

    // Render official membership confirmation
    renderMembershipConfirmation(member);

    // Refresh stats
    if (typeof loadStats === 'function') loadStats();
  } catch (err) {
    showToast(err.message || 'Membership application failed.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalHtml;
  }
}

function renderMembershipConfirmation(member) {
  const container = document.getElementById('issued-card-result');
  const formWrap = document.getElementById('membership-form-wrap');
  
  if (formWrap) formWrap.style.display = 'none';
  if (container) {
    container.style.display = 'block';
    container.innerHTML = `
      <div style="text-align:center; margin-bottom:1.5rem;">
        <div style="width:52px; height:52px; background:#DCFCE7; color:#15803D; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:1.75rem; font-weight:700;">✓</div>
        <h3 style="font-family:var(--font-heading); font-size:2rem; color:var(--navy-dark); margin-top:0.65rem;">Membership Confirmed!</h3>
        <p style="font-size:0.92rem; color:var(--text-muted); max-width:560px; margin:0 auto 0.6rem auto;">
          Welcome aboard, <strong>${member.full_name}</strong>! You are officially registered as an active <strong>SAEINDIA Collegiate Chapter Member</strong> at FISAT.
        </p>
        <div style="background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; padding:0.6rem 0.9rem; font-size:0.8rem; color:#1E40AF; display:inline-flex; align-items:center; gap:0.4rem; text-align:left; max-width:520px;">
          <span style="font-size:1.1rem;">✉️</span>
          <span>Official confirmation record has been emailed to <strong>${member.email}</strong> and synchronized with chapter headquarters at <strong>saefisat@gmail.com</strong>.</span>
        </div>
      </div>

      ${generateMembershipConfirmationHTML(member)}

      <div style="display:flex; justify-content:center; gap:1rem; margin-top:2rem; flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="printMembershipConfirmation('${member.membership_id}')">
          🖨️ Print Registration Confirmation / Receipt
        </button>
        <button class="btn btn-outline" onclick="resetMembershipForm()">
          + Register Another Member
        </button>
      </div>
    `;

    container.scrollIntoView({ behavior: 'smooth' });
  }
}

function generateMembershipConfirmationHTML(member) {
  const regDate = member.created_at ? new Date(member.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : 'September 2026';
  return `
    <div class="membership-confirmation-receipt" id="printable-receipt-${member.membership_id}">
      <div class="receipt-header">
        <div style="display:flex; align-items:center; gap:0.85rem;">
          <img src="/images/sae-fisat-logo.png" alt="SAE FISAT" style="height:38px; width:auto; display:block;" />
          <div>
            <div class="receipt-org-title">SAEINDIA COLLEGIATE CHAPTER</div>
            <div class="receipt-org-sub">Federal Institute of Science and Technology (FISAT) &bull; Hormis Nagar</div>
          </div>
        </div>
        <div class="receipt-status-pill">
          ✓ Active SAE Member
        </div>
      </div>

      <div class="receipt-hero-banner">
        <div style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.08em; color:var(--blue-primary); font-weight:700; margin-bottom:0.25rem;">
          Official Chapter Affiliation Certificate &amp; Dues Receipt
        </div>
        <div style="font-family:var(--font-heading); font-size:1.45rem; font-weight:800; color:var(--navy-dark);">
          ${member.full_name}
        </div>
        <div style="font-size:0.88rem; color:var(--text-muted); margin-top:0.25rem;">
          Student Roll No: <strong style="color:var(--blue-primary); font-family:var(--font-mono);">${member.student_id || 'N/A'}</strong> &bull; ${member.email}
        </div>
      </div>

      <div class="receipt-details-table">
        <div class="receipt-row">
          <span class="receipt-label">Official SAE India 9-Digit ID</span>
          <span class="receipt-val">
            ${member.sae_id 
              ? `<code style="font-family:var(--font-mono); font-weight:800; color:var(--blue-primary); font-size:0.95rem; background:var(--blue-soft); padding:0.2rem 0.55rem; border-radius:4px; border:1px solid rgba(0,98,255,0.2);">${member.sae_id}</code>` 
              : `<span style="background:#FEF3C7; color:#92400E; font-size:0.75rem; padding:0.25rem 0.6rem; border-radius:4px; font-weight:700; border:1px dashed #F59E0B; display:inline-block;">⚠️ Pending Chairman Entry (saeindia.org)</span>`
            }
          </span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">Membership Category</span>
          <span class="receipt-val highlight">SAE Chapter Member (Full Chapter Access)</span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">Engineering Division Scope</span>
          <span class="receipt-val">Universal Access — All 9 Competition Teams &amp; Labs</span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">Institution / College</span>
          <span class="receipt-val">${member.college || 'Federal Institute of Science and Technology'}</span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">Department &amp; Academic Year</span>
          <span class="receipt-val">${member.department} &bull; ${member.year}</span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">Student ID / Roll No</span>
          <span class="receipt-val"><code>${member.student_id || 'N/A'}</code></span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">Annual Membership Dues</span>
          <span class="receipt-val" style="color:var(--blue-primary); font-weight:800;">₹ ${(member.amount_paid || 650).toLocaleString('en-IN')} (Academic Year 2026–2027)</span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">UPI Reference / UTR</span>
          <span class="receipt-val"><code>${member.transaction_id || 'Verified by Admin'}</code></span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">Registration Date</span>
          <span class="receipt-val">${regDate}</span>
        </div>
        <div class="receipt-row">
          <span class="receipt-label">Validity Period</span>
          <span class="receipt-val">Valid through <strong>${member.valid_until || '2027-08-31'}</strong></span>
        </div>
      </div>

      <div class="receipt-privilege-callout">
        <strong style="color:var(--navy-dark); display:block; margin-bottom:0.25rem; font-size:0.85rem;">Chapter Privileges &amp; Team Eligibility:</strong>
        <p style="margin:0; font-size:0.8rem; color:var(--text-muted); line-height:1.45;">
          This official credential certifies that <strong>${member.full_name}</strong> is an authorized member of the SAEINDIA FISAT Collegiate Chapter with unrestricted rights to participate across all 9 competition programs (BAJA, Formula Bharat, Kart, MotoGP, EV, Drones, UAV, HPVC) and access the collegiate FabLab &amp; engineering workshops.
          ${!member.sae_id ? '<br><span style="color:#B45309; font-weight:700; display:inline-block; margin-top:0.4rem;">ℹ️ Official 9-Digit SAE ID: Your official ID will be entered by the Chapter Chairman via the Admin Portal after portal generation on saeindia.org. Once entered, you will automatically receive an email and event registration will be unlocked.</span>' : ''}
        </p>
      </div>

      <div class="receipt-footer">
        <div>SAEINDIA COLLEGIATE CHAPTER &bull; FISAT HORMIS NAGAR &bull; KERALA</div>
        <div>For inquiries: <strong>saefisat@gmail.com</strong> &bull; <strong>+91 73062 74473</strong></div>
      </div>
    </div>
  `;
}

function printMembershipConfirmation(membershipId) {
  const receiptElem = document.getElementById(`printable-receipt-${membershipId}`);
  if (!receiptElem) return;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>SAE Membership Confirmation - ${membershipId}</title>
      <link rel="stylesheet" href="/css/theme.css">
      <style>
        body { background: #fff; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; justify-content: center; }
        .membership-confirmation-receipt { box-shadow: none; border: 1.5px solid #0062FF; max-width: 680px; width: 100%; margin: 0; }
        @media print {
          body { padding: 0; }
          .membership-confirmation-receipt { border: 1px solid #0062FF; }
        }
      </style>
    </head>
    <body>
      ${receiptElem.outerHTML}
      <script>
        setTimeout(() => {
          window.print();
        }, 250);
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

// Self-Service Lookup for Membership Status & Receipt
async function handleMemberLookup() {
  const input = document.getElementById('lookup-member-input');
  const query = input.value.trim();
  const resultWrap = document.getElementById('member-lookup-result-wrap');

  if (!query) {
    showToast('Please enter Email or Student Roll No.', 'info');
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
      ${generateMembershipConfirmationHTML(member)}
      <div style="margin-top:1.5rem; display:flex; justify-content:center; gap:1rem;">
        <button class="btn btn-outline" onclick="printMembershipConfirmation('${member.membership_id}')">
          🖨️ Print Registration Confirmation / Receipt
        </button>
      </div>
    `;
  } catch (err) {
    resultWrap.innerHTML = `
      <div style="background:#FEE2E2; border:1px solid #F87171; border-radius:var(--radius-sm); padding:1.25rem; color:#991B1B; text-align:left;">
        <strong style="display:block; margin-bottom:0.25rem;">Member Record Not Found</strong>
        No active membership matches <strong>${query}</strong>. Please check your spelling or apply below for chapter membership.
      </div>
    `;
  }
}
