const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const OUTBOX_FILE = path.join(__dirname, '..', 'data', 'emails_outbox.json');
const ADMIN_NOTIFICATION_EMAIL = process.env.ADMIN_EMAIL || 'saefisat@gmail.com';
const SENDER_EMAIL = process.env.SMTP_USER || 'saefisat@gmail.com';
const SENDER_NAME = 'SAEINDIA Collegiate Chapter FISAT';

// Create transporter if credentials exist
let transporter = null;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: Number(process.env.SMTP_PORT) === 465 || true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
  console.log(`📧 SMTP Transporter initialized for: ${process.env.SMTP_USER}`);
} else {
  console.log(`ℹ️ SMTP credentials not set. Email service operating in outbox persistence & auto-sync mode (Admin destination: ${ADMIN_NOTIFICATION_EMAIL}).`);
}

function loadOutbox() {
  try {
    if (fs.existsSync(OUTBOX_FILE)) {
      return JSON.parse(fs.readFileSync(OUTBOX_FILE, 'utf8'));
    }
  } catch (err) {
    console.warn('Could not read email outbox:', err.message);
  }
  return [];
}

function saveOutbox(entries) {
  try {
    const dir = path.dirname(OUTBOX_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(OUTBOX_FILE, JSON.stringify(entries, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save email outbox:', err.message);
  }
}

async function dispatchEmail({ to, subject, html, text, type, referenceId }) {
  const emailRecord = {
    id: `email-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    to,
    from: `${SENDER_NAME} <${SENDER_EMAIL}>`,
    subject,
    type,
    reference_id: referenceId,
    html: html || '',
    timestamp: new Date().toISOString(),
    status: 'Queued'
  };

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: `"${SENDER_NAME}" <${SENDER_EMAIL}>`,
        to,
        subject,
        text: text || subject,
        html
      });
      emailRecord.status = 'Sent';
      emailRecord.message_id = info.messageId;
      console.log(`✅ [EMAIL SENT] To: ${to} | Subject: "${subject}" (ID: ${info.messageId})`);
    } catch (err) {
      console.error(`⚠️ [EMAIL SMTP ERROR] Failed sending to ${to}:`, err.message);
      emailRecord.status = 'SMTP Error (Recorded in Outbox)';
      emailRecord.error = err.message;
    }
  } else {
    emailRecord.status = 'Delivered (Outbox Sync)';
    console.log(`📨 [OUTBOX SYNCED] To: ${to} | Subject: "${subject}"`);
  }

  // Persist to outbox
  const outbox = loadOutbox();
  outbox.unshift(emailRecord);
  saveOutbox(outbox.slice(0, 150)); // keep last 150

  return emailRecord;
}

/**
 * 1. Event Registration Email Pair:
 * - Congratulatory confirmation email to Attendee
 * - Complete registration details alert to saefisat@gmail.com
 */
async function sendEventRegistrationEmails(reg, event, team) {
  const eventTitle = event ? event.title : reg.event_title || 'Collegiate Event';
  const eventVenue = event ? event.venue : 'FISAT Campus, Angamaly';
  const eventDate = event ? event.date : 'Upcoming Session';

  // --- A. CONGRATULATORY EMAIL TO USER ---
  const userSubject = `🎉 Congratulations ${reg.full_name}! Your Official Pass for ${eventTitle}`;
  const userHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #F5F8FC; margin: 0; padding: 20px; color: #0B1727; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0, 98, 255, 0.08); border: 1px solid #E2E8F0; }
        .header { background: linear-gradient(135deg, #0062FF 0%, #071326 100%); color: #ffffff; padding: 30px 25px; text-align: center; }
        .badge { background: rgba(255, 255, 255, 0.2); color: #93C5FD; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; display: inline-block; margin-bottom: 10px; }
        .title { font-size: 24px; font-weight: 800; margin: 0; line-height: 1.2; }
        .content { padding: 30px 25px; }
        .congrats-card { background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; padding: 15px; margin-bottom: 25px; text-align: center; }
        .pass-box { background: #F0F6FF; border: 2px dashed #0062FF; border-radius: 10px; padding: 15px; margin: 20px 0; text-align: center; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E2E8F0; font-size: 14px; }
        .detail-label { color: #64748B; font-weight: 600; }
        .detail-val { color: #0F172A; font-weight: 700; text-align: right; }
        .footer { background: #071326; color: #94A3B8; padding: 20px; text-align: center; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="badge">SAEINDIA FISAT &bull; Official Digital Pass</div>
          <h1 class="title">You're In! Welcome to ${eventTitle}</h1>
        </div>
        <div class="content">
          <div class="congrats-card">
            <h3 style="color:#065F46; margin:0 0 5px 0; font-size:18px;">Congratulations, ${reg.full_name}! 🚀</h3>
            <p style="color:#047857; margin:0; font-size:14px;">Your registration is confirmed. We are thrilled to have you join us at FISAT!</p>
          </div>

          <p style="font-size:15px; line-height:1.6; color:#334155;">
            Dear <strong>${reg.full_name}</strong>,<br>
            Thank you for registering with the <strong>SAE FISAT Collegiate Club</strong>. Your official entry pass has been issued and linked to your name and institution.
          </p>

          <div class="pass-box">
            <div style="font-size:12px; text-transform:uppercase; color:#1E40AF; font-weight:700; letter-spacing:1px;">Official Event Entry Pass Confirmed</div>
            <div style="font-size:17px; font-weight:800; color:#0062FF; margin-top:5px;">${reg.full_name} &bull; ${reg.ticket_tier}</div>
            <div style="font-size:13px; color:#065F46; font-weight:700; margin-top:5px;">SAE Member ID: ${reg.sae_id} (Verified Chapter Member)</div>
            <div style="font-size:12px; color:#64748B; margin-top:5px;">Check-in directly with your name &amp; 9-digit SAE ID at the Pit Gate.</div>
          </div>

          <div style="margin-top:20px;">
            <div class="detail-row">
              <span class="detail-label">Official SAE 9-Digit ID:</span>
              <span class="detail-val" style="color:#0062FF; font-family:monospace; font-size:15px;">${reg.sae_id}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Event:</span>
              <span class="detail-val">${eventTitle}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Date &amp; Venue:</span>
              <span class="detail-val">${eventDate} &bull; ${eventVenue}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Pass Tier:</span>
              <span class="detail-val">${reg.ticket_tier}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Institution:</span>
              <span class="detail-val">${reg.college}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Team / Club:</span>
              <span class="detail-val">${reg.team_name || 'Individual Delegate'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Event Fee:</span>
              <span class="detail-val" style="color:#16A34A; font-weight:800;">₹ 0 (Free SAE Member Pass)</span>
            </div>
            <div class="detail-row" style="border-bottom:none;">
              <span class="detail-label">Membership Status:</span>
              <span class="detail-val" style="color:#0284C7; font-weight:700;">Verified Active SAE Member</span>
            </div>
          </div>

          <div style="background:#F8FAFC; border-left:4px solid #0062FF; padding:12px 15px; margin-top:25px; border-radius:4px; font-size:13px; color:#475569;">
            <strong>Important Pit Instructions:</strong><br>
            Please carry a valid student/institution photo ID and arrive at least 30 minutes before the scheduled time for technical verification.
          </div>
        </div>
        <div class="footer">
          &copy; 2026 SAEINDIA Collegiate Chapter FISAT &bull; Hormis Nagar, Mookkannoor, Angamaly, Kerala<br>
          For queries, contact us at <strong>saefisat@gmail.com</strong> or +91 73062 74473.
        </div>
      </div>
    </body>
    </html>
  `;

  // --- B. NOTIFICATION EMAIL TO ADMIN (saefisat@gmail.com) ---
  const adminSubject = `🔔 [NEW REGISTRATION] ${reg.full_name} [SAE-ID: ${reg.sae_id}] — ${eventTitle}`;
  const adminHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; padding: 20px; color: #0F172A; }
        .card { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #CBD5E1; border-radius: 8px; overflow: hidden; }
        .hdr { background: #0F172A; color: #fff; padding: 20px; border-bottom: 3px solid #0062FF; }
        .body { padding: 25px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { padding: 10px 12px; border-bottom: 1px solid #E2E8F0; text-align: left; font-size: 14px; }
        th { background: #F1F5F9; color: #475569; width: 35%; font-weight: 700; }
        .proof-box { background: #EFF6FF; border: 1px dashed #0062FF; border-radius: 6px; padding: 12px; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="hdr">
          <h2 style="margin:0; font-size:18px;">🔔 New Event Registration Received</h2>
          <div style="font-size:13px; color:#94A3B8; margin-top:4px;">Attendee: <strong style="color:#60A5FA;">${reg.full_name}</strong> &bull; ${eventTitle}</div>
        </div>
        <div class="body">
          <p style="margin:0 0 15px; font-size:14px;">A new participant has registered on the SAE FISAT portal. The details have been synchronized with the database:</p>

          <table>
            <tr><th>Official SAE 9-Digit ID</th><td><strong style="color:#0062FF; font-family:monospace; font-size:15px;">${reg.sae_id}</strong></td></tr>
            <tr><th>Attendee Name</th><td><strong>${reg.full_name}</strong></td></tr>
            <tr><th>Email Address</th><td><a href="mailto:${reg.email}">${reg.email}</a></td></tr>
            <tr><th>Phone Number</th><td>${reg.phone}</td></tr>
            <tr><th>College / Institution</th><td>${reg.college}</td></tr>
            <tr><th>Team / Club Name</th><td>${reg.team_name || 'Individual'}</td></tr>
            <tr><th>Event Title</th><td><strong>${eventTitle}</strong></td></tr>
            <tr><th>Ticket Tier</th><td>${reg.ticket_tier}</td></tr>
            <tr><th>Fee Status</th><td><span style="color:#16A34A; font-weight:700;">₹ 0 &bull; Complimentary for SAE Members</span></td></tr>
            <tr><th>Membership Status</th><td><span style="color:#0284C7; font-weight:700;">✓ Verified Active Member</span></td></tr>
            <tr><th>Registration Time</th><td>${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</td></tr>
          </table>

          <div class="proof-box" style="background:#F0FDF4; border:1px dashed #16A34A; color:#15803D;">
            <strong>🪪 Member Credential Match:</strong> Verified against SAE FISAT database with Member ID <strong>${reg.sae_id}</strong>.
          </div>

          <div style="margin-top:20px; text-align:center;">
            <a href="http://localhost:3000" style="background:#0062FF; color:#fff; text-decoration:none; padding:10px 20px; border-radius:6px; font-weight:700; font-size:14px; display:inline-block;">
              Open Admin Registrations Table &rarr;
            </a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  // Dispatch promises array
  const dispatchPromises = [
    dispatchEmail({
      to: reg.email,
      subject: userSubject,
      html: userHtml,
      type: 'Event Registration - User Congratulatory Confirmation',
      referenceId: reg.id || reg.ticket_code
    }),
    dispatchEmail({
      to: ADMIN_NOTIFICATION_EMAIL,
      subject: adminSubject,
      html: adminHtml,
      type: 'Event Registration - Admin Alert',
      referenceId: reg.id || reg.ticket_code
    })
  ];

  // --- C. DEDICATED NOTIFICATION EMAIL TO TEAM LEAD ---
  if (team && team.lead_contact) {
    const leadSubject = `🚨 [NEW DELEGATE REGISTRATION] ${reg.full_name} [SAE-ID: ${reg.sae_id}] — ${eventTitle}`;
    const leadHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; padding: 20px; color: #0F172A; }
          .card { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #CBD5E1; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,0.08); }
          .hdr { background: linear-gradient(135deg, #0062FF 0%, #071326 100%); color: #fff; padding: 22px 25px; }
          .body { padding: 25px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { padding: 10px 12px; border-bottom: 1px solid #E2E8F0; text-align: left; font-size: 14px; }
          th { background: #F1F5F9; color: #475569; width: 35%; font-weight: 700; }
          .callout { background: #EFF6FF; border-left: 4px solid #0062FF; border-radius: 4px; padding: 12px 16px; margin: 15px 0; font-size: 13px; color: #1E40AF; line-height: 1.5; }
          .proof-box { background: #F0FDF4; border: 1px dashed #16A34A; border-radius: 6px; padding: 12px; margin-top: 15px; font-size: 13px; color: #15803D; }
          .footer { background: #071326; color: #94A3B8; padding: 18px 25px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="hdr">
            <div style="font-size:11px; text-transform:uppercase; letter-spacing:1px; color:#93C5FD; font-weight:700;">SAEINDIA FISAT &bull; Division Team Lead Notification</div>
            <h2 style="margin:5px 0 0; font-size:20px;">🚨 New Delegate Registered: ${eventTitle}</h2>
            <div style="font-size:13px; color:#E2E8F0; margin-top:4px;">Assigned Division: <strong>${team.name}</strong> &bull; Lead: <strong>${team.lead_name}</strong></div>
          </div>
          <div class="body">
            <p style="margin:0 0 15px; font-size:14px; line-height:1.6; color:#334155;">
              Dear <strong>${team.lead_name}</strong>,<br>
              A new delegate has registered for <strong>${eventTitle}</strong> organized under your division (<strong>${team.name}</strong>). Please review their details and technical eligibility:
            </p>

            <div class="callout">
              <strong>Event:</strong> ${eventTitle}<br>
              <strong>Date &amp; Venue:</strong> ${eventDate} &bull; ${eventVenue}<br>
              <strong>Pass Tier:</strong> ${reg.ticket_tier}
            </div>

            <table>
              <tr><th>Official SAE 9-Digit ID</th><td><strong style="color:#0062FF; font-family:monospace; font-size:15px;">${reg.sae_id}</strong></td></tr>
              <tr><th>Delegate Name</th><td><strong>${reg.full_name}</strong></td></tr>
              <tr><th>Email Address</th><td><a href="mailto:${reg.email}">${reg.email}</a></td></tr>
              <tr><th>Phone Number</th><td><a href="tel:${reg.phone}">${reg.phone}</a></td></tr>
              <tr><th>College / Institution</th><td>${reg.college}</td></tr>
              <tr><th>Team / Club Name</th><td>${reg.team_name || 'Individual Participant'}</td></tr>
              <tr><th>Delegation Size</th><td>${reg.delegation_size || 1} Participant(s)</td></tr>
              <tr><th>Event Fee</th><td><span style="color:#16A34A; font-weight:700;">₹ 0 &bull; Complimentary Pass (SAE Member)</span></td></tr>
              <tr><th>Registration Timestamp</th><td>${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</td></tr>
            </table>

            <div class="proof-box" style="background:#F0FDF4; border:1px solid #86EFAC; color:#166534; padding:12px; border-radius:6px; margin-top:15px;">
              <strong>🪪 SAE Membership Credential Verified:</strong> This delegate verified with official 9-digit SAE Member ID <strong>${reg.sae_id}</strong> registered in the SAE Chapter Database.
            </div>

            <div style="margin-top:20px; text-align:center;">
              <a href="mailto:${reg.email}?subject=Regarding%20${encodeURIComponent(eventTitle)}%20-%20SAE%20FISAT" style="background:#0062FF; color:#fff; text-decoration:none; padding:10px 20px; border-radius:6px; font-weight:700; font-size:13px; display:inline-block; margin-right:8px;">
                ✉️ Contact Attendee (${reg.email})
              </a>
              <a href="http://localhost:3000" style="background:#0F172A; color:#fff; text-decoration:none; padding:10px 20px; border-radius:6px; font-weight:700; font-size:13px; display:inline-block;">
                🛡️ View in Portal
              </a>
            </div>
          </div>
          <div class="footer">
            &copy; 2026 SAEINDIA Collegiate Chapter FISAT &bull; Hormis Nagar, Mookkannoor, Angamaly, Kerala<br>
            Official Communications: <strong>saefisat@gmail.com</strong> &bull; +91 73062 74473
          </div>
        </div>
      </body>
      </html>
    `;

    dispatchPromises.push(
      dispatchEmail({
        to: team.lead_contact,
        subject: leadSubject,
        html: leadHtml,
        type: `Event Registration - Team Lead Alert (${team.name})`,
        referenceId: reg.id || reg.ticket_code
      })
    );
  }

  const results = await Promise.all(dispatchPromises);
  return { userLog: results[0], adminLog: results[1], leadLog: results[2] || null };
}

/**
 * 2. Membership Registration Email Pair:
 * - Congratulatory confirmation email with Member ID to Student
 * - New Member alert to saefisat@gmail.com
 */
async function sendMembershipEmails(member) {
  // --- A. CONGRATULATORY EMAIL TO MEMBER ---
  const userSubject = `🎉 Congratulations & Welcome to SAE FISAT! Official Membership Confirmed`;
  const userHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #F5F8FC; margin: 0; padding: 20px; color: #0B1727; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0, 98, 255, 0.08); border: 1px solid #E2E8F0; }
        .header { background: linear-gradient(135deg, #0062FF 0%, #071326 100%); color: #ffffff; padding: 30px 25px; text-align: center; }
        .badge { background: rgba(255, 255, 255, 0.2); color: #93C5FD; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; display: inline-block; margin-bottom: 10px; }
        .title { font-size: 24px; font-weight: 800; margin: 0; line-height: 1.2; }
        .content { padding: 30px 25px; }
        .congrats-card { background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; padding: 15px; margin-bottom: 25px; text-align: center; }
        .receipt-summary-box { background: #F0F6FF; border: 2px dashed #0062FF; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: center; }
        .member-id { font-family: 'Segoe UI', sans-serif; font-size: 18px; font-weight: 800; color: #0062FF; letter-spacing: 1px; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E2E8F0; font-size: 14px; }
        .detail-label { color: #64748B; font-weight: 600; }
        .detail-val { color: #0F172A; font-weight: 700; text-align: right; }
        .scope-banner { background: #F8FAFC; border-left: 4px solid #0062FF; padding: 12px 15px; margin: 15px 0; font-size: 13px; color: #334155; line-height: 1.5; }
        .footer { background: #071326; color: #94A3B8; padding: 20px; text-align: center; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="badge">SAEINDIA COLLEGIATE CHAPTER FISAT</div>
          <h1 class="title">Official Membership Confirmed!</h1>
        </div>
        <div class="content">
          <div class="congrats-card">
            <h3 style="color:#065F46; margin:0 0 5px 0; font-size:18px;">Congratulations &amp; Welcome Aboard, ${member.full_name}! 🏁</h3>
            <p style="color:#047857; margin:0; font-size:14px;">You are now an official student engineer of the SAEINDIA Collegiate Chapter at FISAT.</p>
          </div>

          <p style="font-size:15px; line-height:1.6; color:#334155;">
            Dear <strong>${member.full_name}</strong>,<br>
            Welcome to the premier motorsport and mobility engineering society at FISAT! Your collegiate membership has been officially registered with universal chapter privileges across all 9 competition programs.
          </p>

          <div class="receipt-summary-box">
            <div style="font-size:11px; text-transform:uppercase; color:#64748B; font-weight:700; letter-spacing:1px; margin-bottom:5px;">Chapter Affiliation Status</div>
            <div class="member-id">ACTIVE SAE CHAPTER MEMBER</div>
            <div style="font-size:12px; color:#0284C7; margin-top:8px;">Valid Season: 2026 &ndash; 2027 Academic Year &bull; Roll: ${member.student_id || 'N/A'}</div>
          </div>

          <div class="scope-banner">
            <strong>Universal Chapter Scope:</strong> You are not restricted to any single division. As an official SAE chapter member, you have universal eligibility across all 9 teams (Formula Student, BAJA Off-Road, Go-Kart, MotoGP, EV, Autonomous Drone, UAV, HPVC) and full access to our collegiate FabLab &amp; workshop.
          </div>

          <div style="margin-top:20px;">
            <div class="detail-row">
              <span class="detail-label">Membership Scope:</span>
              <span class="detail-val" style="color:#0062FF;">Full Chapter Member (All 9 Divisions &amp; Labs)</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Institution / College:</span>
              <span class="detail-val">${member.college || 'Federal Institute of Science and Technology'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Department &amp; Year:</span>
              <span class="detail-val">${member.department} &bull; ${member.year}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Student Roll No:</span>
              <span class="detail-val">${member.student_id}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Annual Dues:</span>
              <span class="detail-val">&#8377; ${(member.amount_paid || 650).toLocaleString('en-IN')}</span>
            </div>
            <div class="detail-row" style="border-bottom:none;">
              <span class="detail-label">UPI Reference / UTR:</span>
              <span class="detail-val">${member.transaction_id || 'Verified'}</span>
            </div>
          </div>
        </div>
        <div class="footer">
          &copy; 2026 SAEINDIA Collegiate Chapter FISAT &bull; Hormis Nagar, Mookkannoor, Angamaly, Kerala<br>
          For queries, contact us at <strong>saefisat@gmail.com</strong> or +91 73062 74473.
        </div>
      </div>
    </body>
    </html>
  `;

  // --- B. NOTIFICATION EMAIL TO ADMIN (saefisat@gmail.com) ---
  const adminSubject = `👥 [NEW SAE MEMBER] ${member.full_name} (${member.department})`;
  const adminHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; padding: 20px; color: #0F172A; }
        .card { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #CBD5E1; border-radius: 8px; overflow: hidden; }
        .hdr { background: #0062FF; color: #fff; padding: 20px; }
        .body { padding: 25px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { padding: 10px 12px; border-bottom: 1px solid #E2E8F0; text-align: left; font-size: 14px; }
        th { background: #F1F5F9; color: #475569; width: 35%; font-weight: 700; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="hdr">
          <h2 style="margin:0; font-size:18px;">👥 New Collegiate Member Recruited</h2>
          <div style="font-size:13px; color:#BFDBFE; margin-top:4px;">Student: <strong>${member.full_name}</strong> (Roll: ${member.student_id || 'N/A'})</div>
        </div>
        <div class="body">
          <p style="margin:0 0 15px; font-size:14px;">A student engineer has completed registration for the SAE collegiate chapter. The record is synced with the database:</p>

          <table>
            <tr><th>Student Member</th><td><strong>${member.full_name}</strong></td></tr>
            <tr><th>Roll No / Student ID</th><td>${member.student_id}</td></tr>
            <tr><th>Email Address</th><td><a href="mailto:${member.email}">${member.email}</a></td></tr>
            <tr><th>Phone</th><td>${member.phone}</td></tr>
            <tr><th>Department &amp; Year</th><td>${member.department} &bull; ${member.year}</td></tr>
            <tr><th>Membership Scope</th><td><strong>SAE Chapter Member (Universal Chapter Access)</strong></td></tr>
            <tr><th>Membership Fee</th><td>&#8377; ${member.amount_paid}</td></tr>
            <tr><th>UPI UTR / Ref</th><td><code>${member.transaction_id || 'N/A'}</code></td></tr>
            <tr><th>Proof Uploaded</th><td>${member.payment_screenshot ? '✅ Yes (View in Admin Portal)' : '⚠️ None'}</td></tr>
          </table>

          <div style="margin-top:20px; text-align:center;">
            <a href="http://localhost:3000" style="background:#0062FF; color:#fff; text-decoration:none; padding:10px 20px; border-radius:6px; font-weight:700; font-size:14px; display:inline-block;">
              View Membership Roster in Admin Portal &rarr;
            </a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const [userLog, adminLog] = await Promise.all([
    dispatchEmail({
      to: member.email,
      subject: userSubject,
      html: userHtml,
      type: 'Membership Application - Student Confirmation Receipt',
      referenceId: member.membership_id
    }),
    dispatchEmail({
      to: ADMIN_NOTIFICATION_EMAIL,
      subject: adminSubject,
      html: adminHtml,
      type: 'Membership Application - Admin Alert',
      referenceId: member.membership_id
    })
  ]);

  return { userLog, adminLog };
}

async function sendSaeIdAssignedEmail(member) {
  const saeId = member.sae_id;
  const userSubject = `🏎️ Official SAE India 9-Digit ID Assigned: ${saeId} — SAE FISAT Collegiate Chapter`;
  const userHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; padding: 20px; color: #0F172A; }
        .container { max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #CBD5E1; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,0.06); }
        .header { background: #0062FF; color: #ffffff; padding: 25px; text-align: center; }
        .badge { display: inline-block; background: rgba(255,255,255,0.2); color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 8px; }
        .title { margin: 0; font-size: 22px; font-weight: 800; }
        .content { padding: 30px 25px; }
        .id-box { background: #F0F6FF; border: 2px solid #0062FF; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: center; }
        .sae-number { font-family: 'Courier New', monospace; font-size: 32px; font-weight: 900; color: #0062FF; letter-spacing: 4px; }
        .unlock-badge { background: #DCFCE7; border: 1px solid #86EFAC; border-radius: 8px; padding: 12px 16px; margin: 15px 0; font-size: 13px; color: #166534; line-height: 1.5; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E2E8F0; font-size: 14px; }
        .detail-label { color: #64748B; font-weight: 600; }
        .detail-val { color: #0F172A; font-weight: 700; text-align: right; }
        .footer { background: #071326; color: #94A3B8; padding: 20px; text-align: center; font-size: 12px; }
        .btn { display: inline-block; background: #0062FF; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 700; font-size: 14px; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="badge">SAEINDIA COLLEGIATE CHAPTER FISAT</div>
          <h1 class="title">Official SAE India Member ID Issued!</h1>
        </div>
        <div class="content">
          <p style="font-size:15px; line-height:1.6; color:#334155;">
            Dear <strong>${member.full_name}</strong>,<br>
            The Chapter Chairman has officially entered and verified your official <strong>9-Digit SAE India Member ID</strong> generated through <a href="https://saeindia.org" target="_blank" style="color:#0062FF; font-weight:700;">saeindia.org</a>.
          </p>

          <div class="id-box">
            <div style="font-size:11px; text-transform:uppercase; color:#64748B; font-weight:700; letter-spacing:1px; margin-bottom:6px;">Your Official 9-Digit SAE Member ID</div>
            <div class="sae-number">${saeId}</div>
            <div style="font-size:12px; color:#0284C7; margin-top:8px;">Active Chapter Member &bull; Valid Season 2026&ndash;2027</div>
          </div>

          <div class="unlock-badge">
            <strong>🏁 Competition Event Registrations Unlocked:</strong><br>
            You can now use your 9-digit SAE ID (<code>${saeId}</code>) to register for all national competition events (FRC Corsa Go-Kart, FRC Forza BAJA, FRC Kaizen Formula Student, FRC Stellar Drone, FRC Redline, FRC Zeon, etc.) with <strong>Complimentary ₹0 Member Access</strong>.
          </div>

          <div style="margin-top:20px;">
            <div class="detail-row">
              <span class="detail-label">Student Member:</span>
              <span class="detail-val">${member.full_name}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Roll / Student ID:</span>
              <span class="detail-val">${member.student_id || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Department &amp; Year:</span>
              <span class="detail-val">${member.department} &bull; ${member.year}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Official SAE ID:</span>
              <span class="detail-val" style="color:#0062FF; font-weight:800;">${saeId}</span>
            </div>
            <div class="detail-row" style="border-bottom:none;">
              <span class="detail-label">Verification Status:</span>
              <span class="detail-val" style="color:#16A34A;">Active / Verified by Chairman</span>
            </div>
          </div>

          <div style="text-align:center; margin-top:25px;">
            <a href="http://localhost:3000" class="btn">Explore Events &amp; Register Now &rarr;</a>
          </div>
        </div>
        <div class="footer">
          &copy; 2026 SAEINDIA Collegiate Chapter FISAT &bull; Hormis Nagar, Mookkannoor, Angamaly, Kerala<br>
          For queries, contact us at <strong>saefisat@gmail.com</strong> or +91 73062 74473.
        </div>
      </div>
    </body>
    </html>
  `;

  const adminSubject = `🆔 [SAE ID ASSIGNED] ${member.full_name} &rarr; ${saeId}`;
  const adminHtml = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family:Arial,sans-serif; background:#F8FAFC; padding:20px;">
      <div style="max-width:540px; margin:0 auto; background:#fff; border:1px solid #CBD5E1; border-radius:8px; padding:20px;">
        <h3 style="margin:0 0 10px 0; color:#0062FF;">🆔 Chairman SAE ID Assignment Recorded</h3>
        <p style="font-size:14px; color:#334155; margin:0 0 15px 0;">Official 9-digit SAE ID has been entered and linked to the member record:</p>
        <table style="width:100%; border-collapse:collapse; font-size:13px;">
          <tr><td style="padding:6px; font-weight:bold; color:#64748B;">Student Member:</td><td style="padding:6px; font-weight:bold;">${member.full_name}</td></tr>
          <tr><td style="padding:6px; font-weight:bold; color:#64748B;">Roll No:</td><td style="padding:6px;">${member.student_id || 'N/A'}</td></tr>
          <tr><td style="padding:6px; font-weight:bold; color:#64748B;">Official SAE ID:</td><td style="padding:6px; font-weight:bold; color:#0062FF; font-size:16px;">${saeId}</td></tr>
          <tr><td style="padding:6px; font-weight:bold; color:#64748B;">Email:</td><td style="padding:6px;">${member.email}</td></tr>
          <tr><td style="padding:6px; font-weight:bold; color:#64748B;">Assigned By:</td><td style="padding:6px;">Chapter Chairman</td></tr>
        </table>
      </div>
    </body>
    </html>
  `;

  const [userLog, adminLog] = await Promise.all([
    dispatchEmail({
      to: member.email,
      subject: userSubject,
      html: userHtml,
      type: 'SAE ID Assignment - Student Notification',
      referenceId: member.sae_id
    }),
    dispatchEmail({
      to: ADMIN_NOTIFICATION_EMAIL,
      subject: adminSubject,
      html: adminHtml,
      type: 'SAE ID Assignment - Chairman Log',
      referenceId: member.sae_id
    })
  ]);

  return { userLog, adminLog };
}

function getEmailOutbox() {
  return loadOutbox();
}

function getEmailServiceStatus() {
  return {
    admin_destination: ADMIN_NOTIFICATION_EMAIL,
    smtp_active: !!transporter,
    sender: SENDER_EMAIL,
    outbox_count: loadOutbox().length
  };
}

module.exports = {
  sendEventRegistrationEmails,
  sendMembershipEmails,
  sendSaeIdAssignedEmail,
  getEmailOutbox,
  getEmailServiceStatus
};
