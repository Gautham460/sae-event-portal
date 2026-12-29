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
  return 'http://localhost:3000';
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

function renderAvatar(member, sizePx = 124) {
  const initials = escapeHtml(getInitials(member.name));
  if (member.photo_url) {
    return `<img src="${escapeHtml(member.photo_url)}" alt="${escapeHtml(member.name)}" style="width:${sizePx}px; height:${sizePx}px; border-radius:50%; object-fit:cover; border:4px solid #ffffff; box-shadow:0 10px 28px rgba(0,98,255,0.28); background:#0B1C38;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
    <div style="display:none; width:${sizePx}px; height:${sizePx}px; border-radius:50%; background:linear-gradient(135deg,#0062FF,#00B4D8); color:#fff; font-size:${Math.round(sizePx * 0.34)}px; font-weight:800; align-items:center; justify-content:center; border:4px solid #ffffff; box-shadow:0 10px 28px rgba(0,98,255,0.28);">${initials}</div>`;
  }
  return `<div style="display:flex; width:${sizePx}px; height:${sizePx}px; border-radius:50%; background:linear-gradient(135deg,#0062FF,#00B4D8); color:#fff; font-size:${Math.round(sizePx * 0.34)}px; font-weight:800; align-items:center; justify-content:center; border:4px solid #ffffff; box-shadow:0 10px 28px rgba(0,98,255,0.28); margin:0 auto;">${initials}</div>`;
}

function renderExecomProfilePage(member, baseUrl) {
  const profileUrl = `${baseUrl}/execom/${encodeURIComponent(member.slug || member.id)}`;
  const qrPngUrl = `/api/execom/${encodeURIComponent(member.id)}/qr.png`;
  const vcardUrl = `/api/execom/${encodeURIComponent(member.id)}/vcard`;
  const slotNum = String(member.slot_number || 1).padStart(2, '0');
  const telClean = sanitizeTel(member.phone);
  const waDigits = telClean.replace(/\D/g, '');
  const instaHandle = extractInstaHandle(member.instagram);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(member.name)} — SAE FISAT Execom #${slotNum}</title>
  <meta property="og:title" content="${escapeHtml(member.name)} — ${escapeHtml(member.role)}" />
  <meta property="og:description" content="Official SAEINDIA FISAT Execom Member Profile" />
  ${member.photo_url && !member.photo_url.startsWith('data:') ? `<meta property="og:image" content="${escapeHtml(member.photo_url)}" />` : ''}
  <link rel="icon" type="image/png" href="/images/sae-fisat-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@600;700&family=Oswald:wght@600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: radial-gradient(circle at top, #0E2954 0%, #061224 55%, #030812 100%);
      color: #0F172A;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1.5rem 1rem 2.5rem;
    }
    .card {
      width: 100%;
      max-width: 440px;
      background: #ffffff;
      border-radius: 22px;
      overflow: hidden;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.12);
    }
    .hero-band {
      background: linear-gradient(135deg, #071326 0%, #0044B3 65%, #0062FF 100%);
      color: #ffffff;
      padding: 1.35rem 1.5rem 4.5rem;
      text-align: center;
      position: relative;
    }
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .brand-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      background: rgba(255,255,255,0.12);
      border: 1px solid rgba(255,255,255,0.2);
      padding: 0.3rem 0.7rem;
      border-radius: 99px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .slot-pill {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.72rem;
      font-weight: 700;
      background: rgba(0, 180, 216, 0.22);
      color: #BAE6FD;
      border: 1px solid rgba(56, 189, 248, 0.4);
      padding: 0.28rem 0.65rem;
      border-radius: 99px;
    }
    .avatar-wrap {
      margin-top: -3.9rem;
      display: flex;
      justify-content: center;
      position: relative;
      z-index: 2;
    }
    .body {
      padding: 0.9rem 1.5rem 1.65rem;
      text-align: center;
    }
    .name {
      font-family: 'Oswald', 'Inter', sans-serif;
      font-size: 1.75rem;
      font-weight: 700;
      color: #071326;
      margin: 0.35rem 0 0.2rem;
      letter-spacing: 0.02em;
    }
    .role {
      display: inline-block;
      background: #EFF6FF;
      color: #0062FF;
      border: 1px solid #BFDBFE;
      font-size: 0.82rem;
      font-weight: 700;
      padding: 0.28rem 0.85rem;
      border-radius: 99px;
      margin-bottom: 0.45rem;
    }
    .dept {
      font-size: 0.82rem;
      color: #64748B;
      margin-bottom: 1.3rem;
    }
    .links-stack {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      text-align: left;
    }
    .action-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      border-radius: 14px;
      border: 1.5px solid #E2E8F0;
      background: #F8FAFC;
      text-decoration: none;
      color: #0F172A;
      transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .action-card:hover {
      transform: translateY(-2px);
      border-color: #0062FF;
      box-shadow: 0 8px 20px rgba(0, 98, 255, 0.1);
    }
    .action-left {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      min-width: 0;
    }
    .icon-box {
      width: 40px;
      height: 40px;
      border-radius: 11px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 1.15rem;
      font-weight: 700;
    }
    .icon-phone { background: #DCFCE7; color: #15803D; }
    .icon-insta { background: linear-gradient(135deg, #F58529, #DD2A7B, #8134AF); color: #fff; }
    .icon-linkedin { background: #DBEAFE; color: #0A66C2; }
    .icon-email { background: #FEF3C7; color: #B45309; }
    .meta-label {
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748B;
    }
    .meta-val {
      font-size: 0.92rem;
      font-weight: 700;
      color: #071326;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 220px;
    }
    .pill-btn {
      font-size: 0.74rem;
      font-weight: 700;
      padding: 0.35rem 0.75rem;
      border-radius: 8px;
      border: none;
      cursor: pointer;
      text-decoration: none;
      flex-shrink: 0;
    }
    .btn-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
      margin-top: 1.25rem;
    }
    .primary-btn {
      background: linear-gradient(135deg, #0062FF, #0044B3);
      color: #ffffff;
      border: none;
      border-radius: 11px;
      padding: 0.78rem 0.9rem;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
    }
    .secondary-btn {
      background: #EFF6FF;
      color: #0062FF;
      border: 1.5px solid #BFDBFE;
      border-radius: 11px;
      padding: 0.78rem 0.9rem;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
    }
    .qr-mini {
      margin-top: 1.25rem;
      padding-top: 1rem;
      border-top: 1px dashed #CBD5E1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      text-align: left;
    }
    .footer-links {
      margin-top: 1.15rem;
      display: flex;
      gap: 1.1rem;
      justify-content: center;
      font-size: 0.82rem;
    }
    .footer-links a {
      color: #93C5FD;
      text-decoration: none;
      font-weight: 600;
    }
    .footer-links a:hover { text-decoration: underline; }
    .muted-empty { color: #94A3B8; font-weight: 500; font-style: italic; }
  </style>
</head>
<body>
  <div class="card">
    <div class="hero-band">
      <div class="top-bar">
        <span class="brand-pill">
          <img src="/images/sae-fisat-icon.png" alt="SAE" style="height:16px; width:auto;" />
          SAEINDIA FISAT
        </span>
        <span class="slot-pill">EXECOM #${slotNum}</span>
      </div>
    </div>

    <div class="avatar-wrap">
      ${renderAvatar(member, 128)}
    </div>

    <div class="body">
      <h1 class="name">${escapeHtml(member.name)}</h1>
      <div class="role">${escapeHtml(member.role)}</div>
      <div class="dept">${escapeHtml(member.department || 'SAE FISAT Chapter')}${member.year ? ` &bull; ${escapeHtml(member.year)}` : ''}</div>

      <div class="links-stack">
        <!-- Mobile Number -->
        ${telClean ? `
          <div class="action-card">
            <a href="tel:${escapeHtml(telClean)}" class="action-left" style="text-decoration:none; color:inherit;">
              <div class="icon-box icon-phone">📞</div>
              <div>
                <div class="meta-label">Mobile Number</div>
                <div class="meta-val">${escapeHtml(member.phone)}</div>
              </div>
            </a>
            <div style="display:flex; gap:0.35rem; align-items:center;">
              ${waDigits ? `<a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener" class="pill-btn" style="background:#DCFCE7; color:#15803D;">WhatsApp</a>` : ''}
              <a href="tel:${escapeHtml(telClean)}" class="pill-btn" style="background:#0062FF; color:#fff;">Call</a>
            </div>
          </div>
        ` : `
          <div class="action-card" style="opacity:0.7;">
            <div class="action-left">
              <div class="icon-box icon-phone">📞</div>
              <div>
                <div class="meta-label">Mobile Number</div>
                <div class="meta-val muted-empty">Not added yet</div>
              </div>
            </div>
          </div>
        `}

        <!-- Instagram -->
        ${member.instagram ? `
          <a href="${escapeHtml(member.instagram)}" target="_blank" rel="noopener noreferrer" class="action-card">
            <div class="action-left">
              <div class="icon-box icon-insta">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
              </div>
              <div>
                <div class="meta-label">Instagram Profile</div>
                <div class="meta-val">${escapeHtml(instaHandle)}</div>
              </div>
            </div>
            <span class="pill-btn" style="background:#FCE7F3; color:#BE185D;">Open &rarr;</span>
          </a>
        ` : `
          <div class="action-card" style="opacity:0.7;">
            <div class="action-left">
              <div class="icon-box icon-insta">IG</div>
              <div>
                <div class="meta-label">Instagram Profile</div>
                <div class="meta-val muted-empty">Not added yet</div>
              </div>
            </div>
          </div>
        `}

        <!-- LinkedIn -->
        ${member.linkedin ? `
          <a href="${escapeHtml(member.linkedin)}" target="_blank" rel="noopener noreferrer" class="action-card">
            <div class="action-left">
              <div class="icon-box icon-linkedin">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></svg>
              </div>
              <div>
                <div class="meta-label">LinkedIn Profile</div>
                <div class="meta-val">Connect on LinkedIn</div>
              </div>
            </div>
            <span class="pill-btn" style="background:#DBEAFE; color:#1D4ED8;">View &rarr;</span>
          </a>
        ` : `
          <div class="action-card" style="opacity:0.7;">
            <div class="action-left">
              <div class="icon-box icon-linkedin">in</div>
              <div>
                <div class="meta-label">LinkedIn Profile</div>
                <div class="meta-val muted-empty">Not added yet</div>
              </div>
            </div>
          </div>
        `}

        ${member.email ? `
          <a href="mailto:${escapeHtml(member.email)}" class="action-card">
            <div class="action-left">
              <div class="icon-box icon-email">✉️</div>
              <div>
                <div class="meta-label">Email</div>
                <div class="meta-val">${escapeHtml(member.email)}</div>
              </div>
            </div>
            <span class="pill-btn" style="background:#FEF3C7; color:#92400E;">Mail &rarr;</span>
          </a>
        ` : ''}
      </div>

      <div class="btn-row">
        <a href="${vcardUrl}" class="primary-btn">💾 Save Contact</a>
        <button type="button" class="secondary-btn" onclick="copyProfileLink()">🔗 Share Profile</button>
      </div>

      <div class="qr-mini">
        <img src="${qrPngUrl}" alt="QR Code for ${escapeHtml(member.name)}" style="width:74px; height:74px; border-radius:8px; border:1px solid #E2E8F0; padding:3px; background:#fff;" />
        <div style="flex:1; min-width:0;">
          <div style="font-size:0.75rem; font-weight:800; color:#071326;">Official Execom QR Card</div>
          <div style="font-size:0.7rem; color:#64748B; word-break:break-all; margin-top:0.15rem;">${escapeHtml(profileUrl)}</div>
          <a href="${qrPngUrl}?download=1" style="display:inline-block; margin-top:0.35rem; font-size:0.72rem; font-weight:700; color:#0062FF; text-decoration:none;">⬇️ Download QR PNG</a>
        </div>
      </div>
    </div>
  </div>

  <div class="footer-links">
    <a href="/execom">&larr; All 25 Execom Members</a>
    <a href="/">SAE FISAT Portal &rarr;</a>
  </div>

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
    const qrSvgPath = `/api/execom/${encodeURIComponent(m.id)}/qr.svg`;
    const qrPngDownload = `/api/execom/${encodeURIComponent(m.id)}/qr.png?download=1`;
    const initials = escapeHtml(getInitials(m.name));
    const telClean = sanitizeTel(m.phone);

    return `
      <div class="execom-card">
        <div class="card-top">
          <span class="slot-tag">EXECOM #${slotNum}</span>
          <span class="dept-tag">${escapeHtml(m.department || 'SAE FISAT')}</span>
        </div>

        <div class="member-head">
          ${m.photo_url
            ? `<img src="${escapeHtml(m.photo_url)}" alt="${escapeHtml(m.name)}" class="avatar-sm" />`
            : `<div class="avatar-sm avatar-initials">${initials}</div>`
          }
          <div style="min-width:0; text-align:left;">
            <h3 class="member-name">${escapeHtml(m.name)}</h3>
            <div class="member-role">${escapeHtml(m.role)}</div>
          </div>
        </div>

        <div class="qr-box">
          <img src="${qrSvgPath}" alt="QR ${escapeHtml(m.name)}" class="qr-img" loading="lazy" />
          <div class="qr-caption">${escapeHtml(baseUrl)}${profilePath}</div>
        </div>

        <div class="quick-meta">
          ${telClean ? `<span>📞 ${escapeHtml(m.phone)}</span>` : '<span class="missing">📞 Mobile pending</span>'}
          ${m.instagram ? `<a href="${escapeHtml(m.instagram)}" target="_blank" rel="noopener">📸 Instagram</a>` : '<span class="missing">📸 Insta pending</span>'}
          ${m.linkedin ? `<a href="${escapeHtml(m.linkedin)}" target="_blank" rel="noopener">💼 LinkedIn</a>` : '<span class="missing">💼 LinkedIn pending</span>'}
        </div>

        <div class="card-actions no-print">
          <a href="${profilePath}" class="btn-primary">View Page &rarr;</a>
          <a href="${qrPngDownload}" class="btn-outline">⬇️ PNG QR</a>
        </div>
      </div>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SAE FISAT Execom QR Directory (25 Members)</title>
  <link rel="icon" type="image/png" href="/images/sae-fisat-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@600;700&family=Oswald:wght@600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Inter', -apple-system, sans-serif;
      background: #F4F7FB;
      color: #0F172A;
    }
    .topbar {
      background: #071326;
      color: #fff;
      padding: 1.15rem 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .topbar-title {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .topbar h1 {
      margin: 0;
      font-family: 'Oswald', sans-serif;
      font-size: 1.45rem;
      letter-spacing: 0.04em;
    }
    .top-actions {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
    }
    .btn-top {
      background: #0062FF;
      color: #fff;
      border: none;
      padding: 0.55rem 1rem;
      border-radius: 8px;
      font-weight: 700;
      font-size: 0.84rem;
      cursor: pointer;
      text-decoration: none;
    }
    .btn-top-outline {
      background: rgba(255,255,255,0.1);
      color: #fff;
      border: 1px solid rgba(255,255,255,0.25);
      padding: 0.55rem 1rem;
      border-radius: 8px;
      font-weight: 700;
      font-size: 0.84rem;
      text-decoration: none;
    }
    .container {
      max-width: 1320px;
      margin: 0 auto;
      padding: 1.75rem 1.25rem 3rem;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem;
    }
    .execom-card {
      background: #fff;
      border: 1px solid #E2E8F0;
      border-radius: 14px;
      padding: 1rem;
      box-shadow: 0 6px 20px rgba(7, 19, 38, 0.05);
      display: flex;
      flex-direction: column;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }
    .slot-tag {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.7rem;
      font-weight: 700;
      background: #071326;
      color: #fff;
      padding: 0.2rem 0.55rem;
      border-radius: 6px;
    }
    .dept-tag {
      font-size: 0.68rem;
      font-weight: 700;
      color: #64748B;
    }
    .member-head {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.85rem;
    }
    .avatar-sm {
      width: 54px;
      height: 54px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid #0062FF;
      flex-shrink: 0;
    }
    .avatar-initials {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0062FF, #00B4D8);
      color: #fff;
      font-weight: 800;
      font-size: 1rem;
    }
    .member-name {
      margin: 0;
      font-size: 1rem;
      font-weight: 800;
      color: #071326;
    }
    .member-role {
      font-size: 0.76rem;
      font-weight: 700;
      color: #0062FF;
      margin-top: 0.15rem;
    }
    .qr-box {
      background: #F8FAFC;
      border: 1px dashed #CBD5E1;
      border-radius: 10px;
      padding: 0.75rem;
      text-align: center;
      margin-bottom: 0.75rem;
    }
    .qr-img {
      width: 156px;
      height: 156px;
      display: block;
      margin: 0 auto;
    }
    .qr-caption {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.62rem;
      color: #64748B;
      margin-top: 0.35rem;
      word-break: break-all;
    }
    .quick-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem 0.65rem;
      font-size: 0.72rem;
      color: #334155;
      margin-bottom: 0.85rem;
    }
    .quick-meta a { color: #0062FF; font-weight: 600; text-decoration: none; }
    .quick-meta .missing { color: #94A3B8; }
    .card-actions {
      margin-top: auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .btn-primary {
      background: #0062FF;
      color: #fff;
      text-decoration: none;
      text-align: center;
      padding: 0.48rem 0.6rem;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .btn-outline {
      background: #EFF6FF;
      color: #0062FF;
      border: 1px solid #BFDBFE;
      text-decoration: none;
      text-align: center;
      padding: 0.48rem 0.6rem;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 700;
    }
    @media print {
      .no-print { display: none !important; }
      body { background: #fff; }
      .grid { grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
      .execom-card { box-shadow: none; border: 1px solid #94A3B8; }
    }
  </style>
</head>
<body>
  <header class="topbar no-print">
    <div class="topbar-title">
      <img src="/images/sae-fisat-logo.png" alt="SAE FISAT" style="height:32px; width:auto;" />
      <div>
        <h1>EXECOM QR DIRECTORY (${members.length} MEMBERS)</h1>
        <div style="font-size:0.75rem; color:#93C5FD;">Scan any QR code to open the member's individual card (Photo, Mobile, Instagram, LinkedIn)</div>
      </div>
    </div>
    <div class="top-actions">
      <button type="button" class="btn-top" onclick="window.print()">🖨️ Print All ${members.length} QR Cards</button>
      <a href="/" class="btn-top-outline">&larr; Main Portal</a>
    </div>
  </header>

  <main class="container">
    <div class="grid">
      ${cards}
    </div>
  </main>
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
  renderExecomProfilePage,
  renderExecomDirectoryPage,
  generateQrPngBuffer,
  generateQrSvgString,
  generateVCard
};
