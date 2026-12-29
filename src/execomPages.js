const QRCode = require('qrcode');

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBaseUrl(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (host) {
    const proto = req.headers['x-forwarded-proto'] || (host.includes('localhost') || host.startsWith('127.') ? 'http' : 'https');
    return `${proto}://${host}`;
  }
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/+$/, '');
  if (vercelHost) return `https://${vercelHost}`;
  return 'https://sae-event-portal.vercel.app';
}

function getQrBaseUrl(req) {
  if (process.env.QR_BASE_URL) return process.env.QR_BASE_URL.replace(/\/+$/, '');
  if (process.env.APP_URL && !process.env.APP_URL.includes('localhost')) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  if (host && !host.includes('localhost') && !host.startsWith('127.')) {
    const proto = req.headers['x-forwarded-proto'] || 'https';
    return `${proto}://${host}`;
  }
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelHost) return `https://${vercelHost}`;
  return 'https://sae-event-portal.vercel.app';
}

function getInitials(name) {
  return String(name || 'SF')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || 'SF';
}

function extractInstaHandle(instaUrl) {
  if (!instaUrl) return '';
  const cleaned = String(instaUrl).replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '').replace(/^@/, '');
  return cleaned ? `@${cleaned}` : 'Instagram Profile';
}

function sanitizeTel(phone) {
  return String(phone || '').replace(/[^\d+]/g, '');
}

function renderSiteHeader(activePath = 'execom') {
  const showDirectoryNav = activePath === 'execom';
  return `
  <header class="site-header no-print">
    <div class="container nav-wrap">
      <a href="/" class="brand-logo" title="SAE FISAT — Igniting Minds">
        <img src="/images/sae-fisat-logo.png" alt="SAE FISAT — Igniting Minds" class="site-header-logo" />
      </a>
      <nav>
        <ul class="nav-links">
          <li><a href="/" class="nav-item-btn">Home</a></li>
          <li><a href="/#events" class="nav-item-btn">Events</a></li>
          <li><a href="/#teams" class="nav-item-btn">Teams</a></li>
          ${showDirectoryNav ? '<li><a href="/execom" class="nav-item-btn active">Execom QR</a></li>' : ''}
        </ul>
      </nav>
      <div class="nav-actions">
        ${showDirectoryNav ? '<a href="/execom" class="btn btn-outline btn-sm">All 25 QR Cards</a>' : ''}
        <a href="/" class="btn btn-primary btn-sm">SAE Portal &rarr;</a>
      </div>
    </div>
  </header>`;
}

function renderSiteFooter() {
  return `
  <footer class="site-footer no-print" style="margin-top: 3.5rem;">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div style="margin-bottom:1.25rem;">
            <a href="/" style="background:#ffffff; border-radius:8px; padding:6px 14px; display:inline-block; box-shadow:0 4px 14px rgba(0,0,0,0.3);">
              <img src="/images/sae-fisat-logo.png" alt="SAE FISAT — Igniting Minds" style="height:44px; width:auto; display:block;" />
            </a>
            <div style="font-size:0.75rem; color:#60A5FA; letter-spacing:0.12em; text-transform:uppercase; margin-top:0.65rem; font-weight:700;">
              Federal Institute of Science and Technology &bull; Kerala
            </div>
          </div>
          <p style="font-size:0.88rem; color:#94A3B8; line-height:1.6; max-width:320px;">
            The official SAEINDIA collegiate club of FISAT. Fostering future automotive innovators and motorsport engineers.
          </p>
        </div>
        <div>
          <h4 class="footer-col-title">Quick Links</h4>
          <ul class="footer-links">
            <li><a href="/">Home Portal</a></li>
          </ul>
        </div>
        <div>
          <h4 class="footer-col-title">Contact &amp; Venue</h4>
          <p style="font-size:0.85rem; color:#94A3B8; margin-bottom:0.75rem;">
            FISAT Campus, Hormis Nagar, Mookkannoor P.O., Angamaly, Kerala &bull; 683577
          </p>
          <p style="font-size:0.85rem; color:#60A5FA; margin-bottom:0.35rem;"><a href="mailto:saefisat@gmail.com" style="color:#60A5FA;">saefisat@gmail.com</a></p>
          <p style="font-size:0.85rem; color:#94A3B8;"><a href="tel:+917306274473" style="color:#94A3B8;">+91 73062 74473</a></p>
        </div>
      </div>
      <div class="footer-bottom">
        <div>&copy; 2026 SAE FISAT Collegiate Club. All rights reserved.</div>
        <div>SAEINDIA FISAT &bull; Executive Committee</div>
      </div>
    </div>
  </footer>`;
}

function renderExecomProfilePage(member, baseUrl) {
  const qrBase = baseUrl && !baseUrl.includes('localhost') && !baseUrl.includes('127.') ? baseUrl : 'https://sae-event-portal.vercel.app';
  const profileUrl = `${qrBase}/execom/${encodeURIComponent(member.slug || member.id)}`;
  const qrPngUrl = `/api/execom/${encodeURIComponent(member.id)}/qr.png`;
  const qrPngFreshUrl = `${qrPngUrl}?v=2`;
  const vcardUrl = `/api/execom/${encodeURIComponent(member.id)}/vcard`;
  const slotNum = String(member.slot_number || 1).padStart(2, '0');
  const telClean = sanitizeTel(member.phone);
  const waDigits = telClean.replace(/\D/g, '');
  const instaHandle = extractInstaHandle(member.instagram);
  const initials = escapeHtml(getInitials(member.name));
  const isChairman = (member.role || '').toLowerCase().includes('chairman');

  const photoHtml = member.photo_url
    ? `<img src="${escapeHtml(member.photo_url)}" alt="${escapeHtml(member.name)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
       <div style="display:none; width:100%; height:100%; align-items:center; justify-content:center; font-family:var(--font-heading); font-size:4.5rem; font-weight:700; color:#ffffff; letter-spacing:0.06em;">${initials}</div>`
    : `<div style="display:flex; width:100%; height:100%; align-items:center; justify-content:center; flex-direction:column; gap:0.5rem; color:#ffffff;">
         <div style="width:120px; height:120px; border-radius:50%; background:linear-gradient(135deg,#0062FF,#00B4D8); display:flex; align-items:center; justify-content:center; font-family:var(--font-heading); font-size:3rem; font-weight:700; box-shadow:0 10px 30px rgba(0,98,255,0.45); border:3px solid rgba(255,255,255,0.35);">${initials}</div>
         <span style="font-family:var(--font-mono); font-size:0.72rem; color:#93C5FD; letter-spacing:0.12em;">SAE FISAT EXECOM</span>
       </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(member.name)} — SAE FISAT Execom #${slotNum}</title>
  <meta property="og:title" content="${escapeHtml(member.name)} — ${escapeHtml(member.role)}" />
  <meta property="og:description" content="Official SAEINDIA FISAT Collegiate Chapter Executive Committee Profile" />
  ${member.photo_url && !member.photo_url.startsWith('data:') ? `<meta property="og:image" content="${escapeHtml(member.photo_url)}" />` : ''}
  <link rel="icon" type="image/png" href="/images/sae-fisat-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Oswald:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/theme.css" />
  <style>
    .execom-profile-wrap {
      padding: 2.25rem 1rem 3.5rem;
      max-width: 520px;
      margin: 0 auto;
    }
    .execom-profile-wrap .executive-leader-card {
      transform: none;
    }
    .execom-profile-wrap .executive-leader-card:hover {
      transform: translateY(-4px);
    }
    .execom-contact-stack {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin: 1.25rem 0 1.4rem;
    }
    .execom-contact-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      background: var(--blue-soft);
      border: 1px solid rgba(0, 98, 255, 0.16);
      border-radius: var(--radius-md);
      transition: var(--transition);
    }
    .execom-contact-row:hover {
      border-color: var(--blue-primary);
      box-shadow: 0 6px 18px rgba(0, 98, 255, 0.1);
      transform: translateY(-1px);
    }
    .execom-contact-left {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      min-width: 0;
    }
    .execom-icon-pill {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-weight: 700;
    }
    .execom-contact-label {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
    }
    .execom-contact-val {
      font-size: 0.94rem;
      font-weight: 700;
      color: var(--navy-dark);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 220px;
    }
    .execom-qr-strip {
      margin-top: 1.35rem;
      padding-top: 1.15rem;
      border-top: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      gap: 0.9rem;
    }
    .execom-qr-strip img {
      width: 78px;
      height: 78px;
      border-radius: 8px;
      border: 1px solid var(--border-light);
      padding: 4px;
      background: #ffffff;
    }
    @media (max-width: 480px) {
      .execom-profile-wrap { padding: 1.25rem 0.85rem 2.5rem; }
      .execom-contact-val { max-width: 155px; font-size: 0.86rem; }
    }
  </style>
</head>
<body>
  ${renderSiteHeader('profile')}

  <main class="execom-profile-wrap">
    <div style="text-align:center; margin-bottom:1.35rem;">
      <span class="section-tag" style="margin-bottom:0.35rem;">/ Executive Committee Profile</span>
    </div>

    <article class="executive-leader-card ${isChairman ? '' : ''}" style="${isChairman ? 'border-color: rgba(245, 158, 11, 0.45);' : ''}">
      <div class="leader-photo-frame">
        ${photoHtml}
        <div class="leader-photo-gradient"></div>
        <span class="leader-role-badge ${isChairman ? 'badge-chairman' : ''}">
          ${isChairman ? '⭐' : '🏁'} EXECOM #${slotNum} &bull; ${escapeHtml(member.role)}
        </span>
      </div>

      <div class="leader-content">
        <h1 class="leader-name" style="font-size:1.85rem;">${escapeHtml(member.name)}</h1>
        <div class="leader-designation">${escapeHtml(member.role)} &bull; SAE FISAT</div>
        <div style="font-size:0.84rem; color:var(--text-muted);">
          ${escapeHtml(member.department || 'SAEINDIA FISAT Collegiate Chapter')}${member.year ? ` &bull; ${escapeHtml(member.year)}` : ''}
        </div>

        <div class="execom-contact-stack">
          <!-- Mobile Number -->
          ${telClean ? `
            <div class="execom-contact-row">
              <a href="tel:${escapeHtml(telClean)}" class="execom-contact-left">
                <div class="execom-icon-pill" style="background:#DCFCE7; color:#15803D;">📞</div>
                <div>
                  <div class="execom-contact-label">Mobile Number</div>
                  <div class="execom-contact-val">${escapeHtml(member.phone)}</div>
                </div>
              </a>
              <div style="display:flex; gap:0.4rem; flex-shrink:0;">
                ${waDigits ? `<a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener" class="btn btn-sm btn-outline" style="color:#15803D; border-color:#86EFAC; background:#F0FDF4; padding:0.32rem 0.65rem; font-size:0.74rem;">WhatsApp</a>` : ''}
                <a href="tel:${escapeHtml(telClean)}" class="btn btn-sm btn-primary" style="padding:0.32rem 0.7rem; font-size:0.74rem;">Call</a>
              </div>
            </div>
          ` : `
            <div class="execom-contact-row" style="opacity:0.68;">
              <div class="execom-contact-left">
                <div class="execom-icon-pill" style="background:#E2E8F0; color:#64748B;">📞</div>
                <div>
                  <div class="execom-contact-label">Mobile Number</div>
                  <div class="execom-contact-val" style="color:var(--text-muted); font-weight:500;">Not added yet</div>
                </div>
              </div>
            </div>
          `}

          <!-- Instagram Profile -->
          ${member.instagram ? `
            <a href="${escapeHtml(member.instagram)}" target="_blank" rel="noopener noreferrer" class="execom-contact-row">
              <div class="execom-contact-left">
                <div class="execom-icon-pill" style="background:linear-gradient(135deg,#F58529,#DD2A7B,#8134AF); color:#ffffff;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
                </div>
                <div>
                  <div class="execom-contact-label">Instagram Profile</div>
                  <div class="execom-contact-val">${escapeHtml(instaHandle)}</div>
                </div>
              </div>
              <span class="btn btn-sm btn-outline" style="border-color:#FBCFE8; color:#BE185D; background:#FDF2F8; padding:0.32rem 0.7rem; font-size:0.74rem;">Open &rarr;</span>
            </a>
          ` : `
            <div class="execom-contact-row" style="opacity:0.68;">
              <div class="execom-contact-left">
                <div class="execom-icon-pill" style="background:#E2E8F0; color:#64748B;">📸</div>
                <div>
                  <div class="execom-contact-label">Instagram Profile</div>
                  <div class="execom-contact-val" style="color:var(--text-muted); font-weight:500;">Not added yet</div>
                </div>
              </div>
            </div>
          `}

          <!-- LinkedIn Profile -->
          ${member.linkedin ? `
            <a href="${escapeHtml(member.linkedin)}" target="_blank" rel="noopener noreferrer" class="execom-contact-row">
              <div class="execom-contact-left">
                <div class="execom-icon-pill" style="background:#DBEAFE; color:#0A66C2;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                </div>
                <div>
                  <div class="execom-contact-label">LinkedIn Profile</div>
                  <div class="execom-contact-val">Connect on LinkedIn</div>
                </div>
              </div>
              <span class="btn btn-sm btn-outline" style="padding:0.32rem 0.7rem; font-size:0.74rem;">View &rarr;</span>
            </a>
          ` : `
            <div class="execom-contact-row" style="opacity:0.68;">
              <div class="execom-contact-left">
                <div class="execom-icon-pill" style="background:#E2E8F0; color:#64748B;">💼</div>
                <div>
                  <div class="execom-contact-label">LinkedIn Profile</div>
                  <div class="execom-contact-val" style="color:var(--text-muted); font-weight:500;">Not added yet</div>
                </div>
              </div>
            </div>
          `}

          ${member.email ? `
            <a href="mailto:${escapeHtml(member.email)}" class="execom-contact-row">
              <div class="execom-contact-left">
                <div class="execom-icon-pill" style="background:#FEF3C7; color:#B45309;">✉️</div>
                <div>
                  <div class="execom-contact-label">Email Address</div>
                  <div class="execom-contact-val">${escapeHtml(member.email)}</div>
                </div>
              </div>
              <span class="btn btn-sm btn-outline" style="border-color:#FDE68A; color:#B45309; background:#FFFBEB; padding:0.32rem 0.7rem; font-size:0.74rem;">Mail &rarr;</span>
            </a>
          ` : ''}
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
          <a href="${vcardUrl}" class="btn btn-primary" style="text-align:center;">💾 Save Contact</a>
          <button type="button" class="btn btn-outline" onclick="copyProfileLink()">🔗 Copy Link</button>
        </div>

        <div class="execom-qr-strip">
          <img src="${qrPngFreshUrl}" alt="QR Code for ${escapeHtml(member.name)}" />
          <div style="min-width:0; flex:1;">
            <div style="font-size:0.78rem; font-weight:800; color:var(--navy-dark);">Official Execom QR Pass</div>
            <div style="font-family:var(--font-mono); font-size:0.68rem; color:var(--text-muted); word-break:break-all; margin-top:0.15rem;">${escapeHtml(profileUrl)}</div>
            <a href="${qrPngUrl}?download=1" style="display:inline-block; margin-top:0.35rem; font-size:0.75rem; font-weight:700; color:var(--blue-primary);">⬇️ Download QR PNG</a>
          </div>
        </div>

        <div class="leader-footer" style="margin-top:1.15rem;">
          <a href="/" style="color:var(--blue-primary); font-weight:700;">&larr; SAE FISAT Portal</a>
          <span>SAE FISAT &bull; #${slotNum}</span>
        </div>
      </div>
    </article>
  </main>

  ${renderSiteFooter()}

  <script>
    function copyProfileLink() {
      var url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function() {
          alert('Profile link copied: ' + url);
        });
      } else {
        prompt('Copy Profile Link:', url);
      }
    }
  </script>
</body>
</html>`;
}

function renderExecomDirectoryPage(members, baseUrl) {
  const cards = members.map(m => {
    const slotNum = String(m.slot_number || 1).padStart(2, '0');
    const profilePath = `/execom/${encodeURIComponent(m.slug || m.id)}`;
    const qrSvgPath = `/api/execom/${encodeURIComponent(m.id)}/qr.svg?v=2`;
    const qrPngDownload = `/api/execom/${encodeURIComponent(m.id)}/qr.png?download=1`;
    const initials = escapeHtml(getInitials(m.name));
    const telClean = sanitizeTel(m.phone);

    const avatarHtml = m.photo_url
      ? `<img src="${escapeHtml(m.photo_url)}" alt="${escapeHtml(m.name)}" style="width:100%; height:100%; object-fit:cover; object-position:center top;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
         <div style="display:none; width:100%; height:100%; align-items:center; justify-content:center; font-family:var(--font-heading); font-size:2.5rem; font-weight:700; color:#fff;">${initials}</div>`
      : `<div style="display:flex; width:100%; height:100%; align-items:center; justify-content:center; font-family:var(--font-heading); font-size:2.5rem; font-weight:700; color:#fff;">${initials}</div>`;

    return `
      <article class="executive-leader-card execom-dir-card">
        <div class="leader-photo-frame" style="height:210px;">
          ${avatarHtml}
          <div class="leader-photo-gradient"></div>
          <span class="leader-role-badge">EXECOM #${slotNum}</span>
        </div>

        <div class="leader-content" style="padding:1.15rem 1.2rem;">
          <h3 class="leader-name" style="font-size:1.2rem;">${escapeHtml(m.name)}</h3>
          <div class="leader-designation" style="font-size:0.75rem; margin-bottom:0.65rem;">${escapeHtml(m.role)}</div>

          <div style="background:var(--blue-soft); border:1px dashed rgba(0,98,255,0.28); border-radius:var(--radius-sm); padding:0.75rem; text-align:center; margin-bottom:0.8rem;">
            <img src="${qrSvgPath}" alt="QR ${escapeHtml(m.name)}" style="width:144px; height:144px; display:block; margin:0 auto; background:#fff; border-radius:6px; padding:4px;" loading="lazy" />
            <div style="font-family:var(--font-mono); font-size:0.64rem; color:var(--text-muted); margin-top:0.35rem; word-break:break-all;">${escapeHtml(baseUrl)}${profilePath}</div>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:0.35rem 0.65rem; font-size:0.74rem; color:var(--text-main); margin-bottom:0.9rem;">
            ${telClean ? `<span>📞 <strong>${escapeHtml(m.phone)}</strong></span>` : '<span style="color:var(--text-light);">📞 Mobile pending</span>'}
            ${m.instagram ? `<a href="${escapeHtml(m.instagram)}" target="_blank" rel="noopener" style="color:var(--blue-primary); font-weight:600;">📸 Instagram</a>` : '<span style="color:var(--text-light);">📸 Insta pending</span>'}
            ${m.linkedin ? `<a href="${escapeHtml(m.linkedin)}" target="_blank" rel="noopener" style="color:var(--blue-primary); font-weight:600;">💼 LinkedIn</a>` : '<span style="color:var(--text-light);">💼 LinkedIn pending</span>'}
          </div>

          <div class="no-print" style="margin-top:auto; display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
            <a href="${profilePath}" class="btn btn-primary btn-sm" style="text-align:center;">View Profile &rarr;</a>
            <a href="${qrPngDownload}" class="btn btn-outline btn-sm" style="text-align:center;">⬇️ PNG QR</a>
          </div>
        </div>
      </article>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SAE FISAT Execom QR Directory (${members.length} Members)</title>
  <link rel="icon" type="image/png" href="/images/sae-fisat-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Oswald:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/theme.css" />
  <style>
    .execom-dir-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(275px, 1fr));
      gap: 1.5rem;
    }
    .execom-dir-card {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    @media print {
      .no-print { display: none !important; }
      body { background: #ffffff !important; }
      .execom-dir-grid { grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
      .execom-dir-card { box-shadow: none !important; border: 1px solid #CBD5E1 !important; transform: none !important; }
    }
  </style>
</head>
<body>
  ${renderSiteHeader('execom')}

  <section class="hero-section no-print" style="padding: 3rem 0 2.25rem;">
    <div class="container" style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:1.25rem;">
      <div>
        <div class="section-tag">/ Executive Committee &amp; QR Profiles</div>
        <h1 class="hero-title" style="font-size: clamp(2.1rem, 4.5vw, 3.5rem); margin-bottom:0.5rem;">
          Execom QR <span class="text-gradient-blue">Directory (${members.length})</span>
        </h1>
        <p class="hero-lead" style="margin-bottom:0; max-width:620px; font-size:1rem;">
          Scan any QR code below to open that member&apos;s individual SAE FISAT profile card with photo, mobile number, Instagram, and LinkedIn.
        </p>
      </div>
      <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" onclick="window.print()">🖨️ Print All ${members.length} QR Cards</button>
        <a href="/" class="btn btn-outline">&larr; Back to Portal</a>
      </div>
    </div>
  </section>

  <main class="container" style="padding-top: 2.25rem; padding-bottom: 2rem;">
    <div class="execom-dir-grid">
      ${cards}
    </div>
  </main>

  ${renderSiteFooter()}
</body>
</html>`;
}

async function generateQrPngBuffer(url) {
  return QRCode.toBuffer(url, {
    type: 'png',
    width: 420,
    margin: 2,
    color: { dark: '#071326', light: '#FFFFFF' },
    errorCorrectionLevel: 'M'
  });
}

async function generateQrSvgString(url) {
  return QRCode.toString(url, {
    type: 'svg',
    margin: 2,
    color: { dark: '#071326', light: '#FFFFFF' },
    errorCorrectionLevel: 'M'
  });
}

function generateVCard(member, profileUrl) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${member.name || 'SAE Execom Member'}`,
    `ORG:SAEINDIA FISAT Collegiate Chapter`,
    `TITLE:${member.role || 'Executive Committee Member'}`
  ];
  if (member.phone) lines.push(`TEL;TYPE=CELL:${member.phone}`);
  if (member.email) lines.push(`EMAIL:${member.email}`);
  lines.push(`URL:${profileUrl}`);
  if (member.linkedin) lines.push(`URL:${member.linkedin}`);
  if (member.instagram) lines.push(`URL:${member.instagram}`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

module.exports = {
  getBaseUrl,
  getQrBaseUrl,
  renderExecomProfilePage,
  renderExecomDirectoryPage,
  generateQrPngBuffer,
  generateQrSvgString,
  generateVCard
};
