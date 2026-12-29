const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Load .env file if present (zero-dependency)
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  });
}

const db = require('./db');
const emailService = require('./emailService');
const execomPages = require('./execomPages');

const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// Admin Authentication Config (Stateless HMAC tokens so Vercel serverless instances share auth)
const ADMIN_USERNAME = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'sae@fisat2026';
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const REVOKED_ADMIN_TOKENS = new Set();

function generateAdminToken() {
  const exp = (Date.now() + TOKEN_TTL_MS).toString(36);
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${ADMIN_USERNAME}.${exp}.${nonce}`;
  const sig = crypto.createHmac('sha256', ADMIN_PASSWORD).update(payload).digest('hex');
  return `sae_adm_${payload}.${sig}`;
}

function isValidAdminToken(token) {
  if (!token || !token.startsWith('sae_adm_') || REVOKED_ADMIN_TOKENS.has(token)) return false;
  const raw = token.slice('sae_adm_'.length);
  const parts = raw.split('.');
  if (parts.length !== 4) return false;
  const [user, expHex, nonce, sig] = parts;
  if (user !== ADMIN_USERNAME) return false;
  const exp = parseInt(expHex, 36);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expectedSig = crypto.createHmac('sha256', ADMIN_PASSWORD).update(`${user}.${expHex}.${nonce}`).digest('hex');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function verifyAdmin(req, query = {}) {
  const authHeader = req.headers['authorization'] || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (isValidAdminToken(token)) return true;
  }
  const customHeader = req.headers['x-admin-key'];
  if (customHeader && customHeader === ADMIN_PASSWORD) return true;
  if (query && query.token && isValidAdminToken(query.token)) return true;
  if (query && query.key && query.key === ADMIN_PASSWORD) return true;
  return false;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 15e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) {
        return resolve({});
      }
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  
  // Security check against directory traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    // SPA fallback: return index.html for non-api routes
    const fallback = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(fallback)) {
      filePath = fallback;
    } else {
      res.writeHead(404);
      return res.end('Not Found');
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      return res.end('Internal Server Error');
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  });
}

async function handleRequest(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  const method = req.method.toUpperCase();

  // Handle CORS Pre-flight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-key'
    });
    return res.end();
  }

  // API Router
  if (pathname.startsWith('/api')) {
    try {
      // Admin Authentication Routes
      if (pathname === '/api/admin/login' && method === 'POST') {
        const body = await parseBody(req);
        const givenSecret = body.password || body.passcode;
        if (body.username === ADMIN_USERNAME && givenSecret === ADMIN_PASSWORD) {
          const token = generateAdminToken();
          return sendJson(res, 200, {
            success: true,
            message: 'Admin authentication successful.',
            token,
            admin: {
              username: ADMIN_USERNAME,
              role: 'Lead Faculty & Event Marshal'
            }
          });
        }
        return sendJson(res, 401, {
          success: false,
          error: 'Invalid admin username or secret passcode. Access denied.'
        });
      }

      if (pathname === '/api/admin/logout' && method === 'POST') {
        const authHeader = req.headers['authorization'] || '';
        if (authHeader.startsWith('Bearer ')) {
          const token = authHeader.substring(7).trim();
          REVOKED_ADMIN_TOKENS.add(token);
        }
        return sendJson(res, 200, { success: true, message: 'Logged out successfully.' });
      }

      if (pathname === '/api/admin/verify' && method === 'GET') {
        if (verifyAdmin(req, query)) {
          return sendJson(res, 200, { success: true, authenticated: true, username: ADMIN_USERNAME });
        }
        return sendJson(res, 401, { success: false, authenticated: false, error: 'Session expired or unauthorized.' });
      }

      // 1. Stats (Public counters only, sensitive data restricted)
      if (pathname === '/api/stats' && method === 'GET') {
        const isAdmin = verifyAdmin(req, query);
        return sendJson(res, 200, { success: true, data: db.getStats(isAdmin) });
      }

      // 2. Events List (Public)
      if (pathname === '/api/events' && method === 'GET') {
        const events = db.getEvents(query);
        return sendJson(res, 200, { success: true, count: events.length, data: events });
      }

      // 3. Single Event (Public)
      if (pathname.startsWith('/api/events/') && method === 'GET') {
        const id = pathname.replace('/api/events/', '');
        const event = db.getEventById(id);
        if (!event) {
          return sendJson(res, 404, { success: false, error: 'Event not found' });
        }
        const schedule = db.getSchedule(event.id);
        return sendJson(res, 200, { success: true, data: { ...event, schedule } });
      }

      // 4. Create Event (Admin Only)
      if (pathname === '/api/events' && method === 'POST') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required to create events.' });
        }
        const body = await parseBody(req);
        const newEvent = db.createEvent(body);
        return sendJson(res, 201, { success: true, message: 'Event created successfully', data: newEvent });
      }

      // 5. Update Event (Admin Only)
      if (pathname.startsWith('/api/events/') && (method === 'PUT' || method === 'PATCH')) {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const id = pathname.replace('/api/events/', '');
        const body = await parseBody(req);
        const updated = db.updateEvent(id, body);
        if (!updated) {
          return sendJson(res, 404, { success: false, error: 'Event not found' });
        }
        return sendJson(res, 200, { success: true, message: 'Event updated', data: updated });
      }

      // 6. Delete Event (Admin Only)
      if (pathname.startsWith('/api/events/') && method === 'DELETE') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const id = pathname.replace('/api/events/', '');
        const deleted = db.deleteEvent(id);
        if (!deleted) {
          return sendJson(res, 404, { success: false, error: 'Event not found' });
        }
        return sendJson(res, 200, { success: true, message: 'Event removed' });
      }

      // 7. Teams List (8 collegiate racing teams)
      if (pathname === '/api/teams' && method === 'GET') {
        const teams = db.getTeams();
        return sendJson(res, 200, { success: true, count: teams.length, data: teams });
      }

      // 7.1 Team Members - Get Roster
      if (pathname.startsWith('/api/teams/') && pathname.endsWith('/members') && method === 'GET') {
        const teamId = pathname.replace('/api/teams/', '').replace('/members', '');
        const members = db.getTeamMembers(teamId);
        return sendJson(res, 200, { success: true, count: members.length, data: members });
      }

      // 7.2 Team Members - Add Member (Admin Only)
      if (pathname.startsWith('/api/teams/') && pathname.endsWith('/members') && method === 'POST') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const teamId = pathname.replace('/api/teams/', '').replace('/members', '');
        const body = await parseBody(req);
        try {
          const newMember = db.addTeamMember(teamId, body);
          return sendJson(res, 201, { success: true, message: 'Member added to team roster!', data: newMember });
        } catch (err) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // 7.3 Team Members - Remove Member (Admin Only)
      if (pathname.startsWith('/api/teams/') && pathname.includes('/members/') && method === 'DELETE') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const parts = pathname.replace('/api/teams/', '').split('/members/');
        const teamId = parts[0];
        const memberId = parts[1];
        const removed = db.removeTeamMember(teamId, memberId);
        return sendJson(res, 200, { success: removed, message: removed ? 'Member removed from team roster' : 'Member not found' });
      }

      // 8. Single Team
      if (pathname.startsWith('/api/teams/') && method === 'GET') {
        const id = pathname.replace('/api/teams/', '');
        const team = db.getTeamById(id);
        if (!team) {
          return sendJson(res, 404, { success: false, error: 'Team not found' });
        }
        return sendJson(res, 200, { success: true, data: team });
      }

      // 8.1 Update Team (Admin Only)
      if (pathname.startsWith('/api/teams/') && (method === 'PUT' || method === 'PATCH')) {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const id = pathname.replace('/api/teams/', '');
        const body = await parseBody(req);
        const updated = db.updateTeam(id, body);
        if (!updated) {
          return sendJson(res, 404, { success: false, error: 'Team not found' });
        }
        return sendJson(res, 200, { success: true, message: 'Team details updated successfully', data: updated });
      }

      // 9. Registrations - Create (Open to all students & delegates)
      if (pathname === '/api/registrations' && method === 'POST') {
        const body = await parseBody(req);
        if (!body.event_id || !body.full_name || !body.email) {
          return sendJson(res, 400, { success: false, error: 'Event ID, full name, and email address are required.' });
        }
        try {
          const result = db.createRegistration(body);

          // Asynchronously dispatch automated emails:
          // 1. Details to Chapter Chairman (benoshinubaby19@gmail.com)
          // 2. Details to Team Lead (result.team?.lead_contact)
          // 3. Details to Chapter Headquarters (saefisat@gmail.com)
          // 4. Automated congratulatory confirmation to the registered user
          emailService.sendEventRegistrationEmails(result.registration, result.event, result.team)
            .then(() => {
              db.updateRegistrationEmailStatus(result.registration.id, {
                email_sent_to_admin: 'saefisat@gmail.com',
                email_sent_to_chairman: 'benoshinubaby19@gmail.com',
                email_sent_to_lead: result.team ? result.team.lead_contact : null,
                email_sent_to_user: result.registration.email,
                email_status: 'Delivered',
                email_sent_at: new Date().toISOString()
              });
            })
            .catch(err => console.error('Error dispatching registration emails:', err.message));

          return sendJson(res, 201, {
            success: true,
            message: 'Registration confirmed! Digital pass generated and confirmation email sent.',
            data: result.registration,
            event: result.event
          });
        } catch (err) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // 9.1 Team Registration - Direct Application for Competition Teams
      if (pathname === '/api/team-registrations' && method === 'POST') {
        const body = await parseBody(req);
        if (!body.team_id || !body.full_name || !body.email) {
          return sendJson(res, 400, { success: false, error: 'Team ID, full name, and email address are required.' });
        }
        try {
          const result = db.createTeamRegistration(body);

          // Asynchronously dispatch automated emails:
          // 1. Executive alert to Chapter Chairman (benoshinubaby19@gmail.com)
          // 2. Technical evaluation sheet to Division Team Lead (result.team.lead_contact)
          // 3. Central sync to Chapter Headquarters (saefisat@gmail.com)
          // 4. Application confirmation pass to candidate (result.registration.email)
          emailService.sendTeamRegistrationEmails(result.registration, result.team)
            .then(() => {
              db.updateRegistrationEmailStatus(result.registration.id, {
                email_sent_to_admin: 'saefisat@gmail.com',
                email_sent_to_chairman: 'benoshinubaby19@gmail.com',
                email_sent_to_lead: result.team.lead_contact,
                email_sent_to_user: result.registration.email,
                email_status: 'Delivered',
                email_sent_at: new Date().toISOString()
              });
            })
            .catch(err => console.error('Error dispatching team registration emails:', err.message));

          return sendJson(res, 201, {
            success: true,
            message: `Team application submitted for ${result.team.name}! Details emailed to Chapter Chairman and Team Lead.`,
            data: result.registration,
            team: result.team
          });
        } catch (err) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // 10. Registrations - List & Filter (Admin Only)
      if (pathname === '/api/registrations' && method === 'GET') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required to access attendee roster.' });
        }
        const regs = db.getRegistrations(query);
        return sendJson(res, 200, { success: true, count: regs.length, data: regs });
      }

      // 11. Registrations - Ticket Lookup (Public self-service)
      if (pathname.startsWith('/api/registrations/lookup/') && method === 'GET') {
        const code = pathname.replace('/api/registrations/lookup/', '');
        const ticketData = db.getRegistrationByTicket(code);
        if (!ticketData) {
          return sendJson(res, 404, { success: false, error: 'Ticket code not found' });
        }
        return sendJson(res, 200, { success: true, data: ticketData });
      }

      // 12. Check-in Toggle (Admin Only)
      if (pathname.startsWith('/api/registrations/') && pathname.endsWith('/checkin') && (method === 'PATCH' || method === 'POST')) {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required to check in attendees.' });
        }
        const id = pathname.replace('/api/registrations/', '').replace('/checkin', '');
        const updated = db.toggleCheckIn(id);
        if (!updated) {
          return sendJson(res, 404, { success: false, error: 'Registration not found' });
        }
        return sendJson(res, 200, {
          success: true,
          message: updated.checked_in ? 'Attendee checked in!' : 'Attendee check-in reversed',
          data: updated
        });
      }

      // 12.1 Update Attendee SAE ID (Admin Only)
      if (pathname.startsWith('/api/registrations/') && pathname.endsWith('/sae-id') && (method === 'PATCH' || method === 'POST' || method === 'PUT')) {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const id = pathname.replace('/api/registrations/', '').replace('/sae-id', '');
        const body = await parseBody(req);
        try {
          const updated = db.updateRegistrationSaeId(id, body.sae_id);
          if (!updated) {
            return sendJson(res, 404, { success: false, error: 'Registration not found' });
          }
          return sendJson(res, 200, { success: true, message: 'Attendee SAE 9-Digit ID updated.', data: updated });
        } catch (err) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // 13. Export Registrations CSV (Admin Only)
      if (pathname === '/api/registrations/export/csv' && method === 'GET') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const regs = db.getRegistrations();
        const headers = ['Registration ID', 'Event Title', 'Attendee Name', 'Pass Code / Candidate ID', 'Area of Interest', 'Email', 'Phone', 'College', 'Team Name', 'Pass Category', 'Amount Paid', 'Checked In', 'Registered At'];
        const rows = regs.map(r => [
          r.id,
          `"${(r.event_title || '').replace(/"/g, '""')}"`,
          `"${(r.full_name || '').replace(/"/g, '""')}"`,
          `"${r.unique_id || r.candidate_id || r.pass_code || r.ticket_code || ''}"`,
          `"${(r.area_of_interest || '').replace(/"/g, '""')}"`,
          `"${r.email}"`,
          `"${r.phone}"`,
          `"${(r.college || '').replace(/"/g, '""')}"`,
          `"${(r.team_name || '').replace(/"/g, '""')}"`,
          `"${r.pass_category || r.ticket_tier || 'Delegate Pass'}"`,
          r.amount_paid,
          r.checked_in ? 'YES' : 'NO',
          r.created_at
        ]);
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="SAE_Registrations_Export.csv"'
        });
        return res.end(csvContent);
      }

      // 14. Schedule (Public)
      if (pathname === '/api/schedule' && method === 'GET') {
        const schedule = db.getSchedule(query.event_id);
        return sendJson(res, 200, { success: true, data: schedule });
      }

      // 15. Announcements (Public)
      if (pathname === '/api/announcements' && method === 'GET') {
        const announcements = db.getAnnouncements();
        return sendJson(res, 200, { success: true, data: announcements });
      }

      // 16. Memberships - Create / Join (Public student recruitment)
      if (pathname === '/api/memberships' && method === 'POST') {
        const body = await parseBody(req);
        if (!body.full_name || !body.email || !body.department) {
          return sendJson(res, 400, { success: false, error: 'Full name, email, and department are required.' });
        }
        try {
          const newMember = db.createMembership(body);

          // Asynchronously dispatch automated emails:
          // 1. Details to saefisat@gmail.com
          // 2. Automated congratulatory card to the recruited student
          emailService.sendMembershipEmails(newMember)
            .then(() => {
              db.updateMembershipEmailStatus(newMember.id, {
                email_sent_to_admin: 'saefisat@gmail.com',
                email_sent_to_user: newMember.email,
                email_status: 'Delivered',
                email_sent_at: new Date().toISOString()
              });
            })
            .catch(err => console.error('Error dispatching membership emails:', err.message));

          return sendJson(res, 201, {
            success: true,
            message: 'SAE Collegiate Membership Confirmed! Registration complete and confirmation email dispatched.',
            data: newMember
          });
        } catch (err) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // 16.1 Admin Email Outbox & Automated Logs (Admin Only)
      if (pathname === '/api/admin/emails/outbox' && method === 'GET') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const outbox = emailService.getEmailOutbox();
        return sendJson(res, 200, { success: true, count: outbox.length, data: outbox });
      }

      if (pathname === '/api/admin/emails/status' && method === 'GET') {
        return sendJson(res, 200, { success: true, data: emailService.getEmailServiceStatus() });
      }

      // 17. Memberships - List & Filter (Admin Only)
      if (pathname === '/api/memberships' && method === 'GET') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required to access member roster.' });
        }
        const members = db.getMemberships(query);
        return sendJson(res, 200, { success: true, count: members.length, data: members });
      }

      // 18. Memberships - Member ID / Email Lookup (Public self-service)
      if (pathname.startsWith('/api/memberships/lookup/') && method === 'GET') {
        const q = pathname.replace('/api/memberships/lookup/', '');
        const member = db.getMembershipById(q);
        if (!member) {
          return sendJson(res, 404, { success: false, error: 'Membership record not found.' });
        }
        return sendJson(res, 200, { success: true, data: member });
      }

      // 18.1 Verify Student Record (Optional lookup)
      if (pathname.startsWith('/api/members/verify/') && method === 'GET') {
        const q = decodeURIComponent(pathname.replace('/api/members/verify/', '')).trim();
        const member = (db.data.memberships || []).find(m => 
          (m.student_id && m.student_id.toLowerCase() === q.toLowerCase()) || 
          (m.email && m.email.toLowerCase() === q.toLowerCase()) ||
          (m.membership_id && m.membership_id.toLowerCase() === q.toLowerCase()) ||
          (m.full_name && m.full_name.toLowerCase().includes(q.toLowerCase()))
        );
        if (!member) {
          return sendJson(res, 200, {
            success: true,
            verified: false,
            message: 'Student record not found in cache. You can proceed with registration directly.'
          });
        }
        const memberData = {
          id: member.id,
          membership_id: member.membership_id,
          full_name: member.full_name,
          email: member.email,
          phone: member.phone,
          student_id: member.student_id,
          college: member.college,
          department: member.department,
          year: member.year,
          status: member.status
        };
        return sendJson(res, 200, {
          success: true,
          verified: true,
          message: 'Student record verified!',
          member: memberData,
          data: memberData
        });
      }

      // 19. Memberships - Status Update (Admin Only)
      if (pathname.startsWith('/api/memberships/') && pathname.endsWith('/status') && (method === 'PATCH' || method === 'POST')) {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const id = pathname.replace('/api/memberships/', '').replace('/status', '');
        const body = await parseBody(req);
        const updated = db.updateMembershipStatus(id, body.status || 'Active / Verified');
        if (!updated) {
          return sendJson(res, 404, { success: false, error: 'Member not found.' });
        }
        return sendJson(res, 200, { success: true, message: 'Member status updated.', data: updated });
      }

      // 19.1 Memberships - Chairman Assign / Update Official SAE 9-Digit ID (Admin Only)
      if (pathname.startsWith('/api/memberships/') && pathname.endsWith('/sae-id') && (method === 'PATCH' || method === 'POST' || method === 'PUT')) {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin/Chairman authentication required.' });
        }
        const id = pathname.replace('/api/memberships/', '').replace('/sae-id', '');
        const body = await parseBody(req);
        try {
          const updated = db.updateMemberSaeId(id, body.sae_id, body.status);
          if (!updated) {
            return sendJson(res, 404, { success: false, error: 'Member not found.' });
          }

          // Asynchronously dispatch automated notification to student
          if (body.send_email !== false && typeof emailService.sendSaeIdAssignedEmail === 'function') {
            emailService.sendSaeIdAssignedEmail(updated)
              .catch(err => console.error('Error dispatching SAE ID assigned email:', err.message));
          }

          return sendJson(res, 200, {
            success: true,
            message: `Official SAE 9-Digit ID '${updated.sae_id}' successfully assigned to ${updated.full_name}!`,
            data: updated
          });
        } catch (err) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // 20. Export Memberships CSV (Admin Only)
      if (pathname === '/api/memberships/export/csv' && method === 'GET') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const members = db.getMemberships();
        const headers = ['Membership ID', 'Student Roll No', 'Full Name', 'Email', 'Phone', 'College', 'Department', 'Year', 'Division', 'Subsystem', 'Tier', 'Fee Paid', 'Status', 'Valid Until', 'Joined At'];
        const rows = members.map(m => [
          `"${m.membership_id || m.id || ''}"`,
          `"${m.student_id || ''}"`,
          `"${(m.full_name || '').replace(/"/g, '""')}"`,
          `"${m.email}"`,
          `"${m.phone}"`,
          `"${(m.college || '').replace(/"/g, '""')}"`,
          `"${(m.department || '').replace(/"/g, '""')}"`,
          `"${(m.year || '').replace(/"/g, '""')}"`,
          `"${(m.preferred_division || '').replace(/"/g, '""')}"`,
          `"${(m.subsystem || '').replace(/"/g, '""')}"`,
          `"${m.tier}"`,
          m.amount_paid,
          `"${m.status}"`,
          `"${m.valid_until}"`,
          m.created_at
        ]);
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="SAE_Collegiate_Members_Export.csv"'
        });
        return res.end(csvContent);
      }

      // 21. Execom Directory & QR Profile APIs
      if (pathname === '/api/execom' && method === 'GET') {
        const list = db.getExecomMembers(query);
        return sendJson(res, 200, { success: true, count: list.length, data: list });
      }

      if (pathname === '/api/execom' && method === 'POST') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const body = await parseBody(req);
        const created = db.createExecomMember(body);
        return sendJson(res, 201, { success: true, message: 'Execom member added.', data: created });
      }

      if (pathname === '/api/execom/bulk' && method === 'POST') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const body = await parseBody(req);
        const rows = Array.isArray(body.members) ? body.members : [];
        if (rows.length === 0) {
          return sendJson(res, 400, { success: false, error: 'No members array provided.' });
        }
        const updated = db.bulkUpsertExecomMembers(rows);
        return sendJson(res, 200, { success: true, count: updated.length, message: `Imported ${updated.length} Execom members.`, data: updated });
      }

      if (pathname.startsWith('/api/execom/') && pathname.endsWith('/qr.png') && method === 'GET') {
        const id = pathname.replace('/api/execom/', '').replace('/qr.png', '');
        const member = db.getExecomMember(id);
        if (!member) return sendJson(res, 404, { success: false, error: 'Execom member not found' });
        const baseUrl = execomPages.getQrBaseUrl(req);
        const targetUrl = `${baseUrl}/execom/${encodeURIComponent(member.slug || member.id)}`;
        const pngBuf = await execomPages.generateQrPngBuffer(targetUrl);
        const headers = {
          'Content-Type': 'image/png',
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        };
        if (query.download === '1') {
          const fname = `${(member.slug || member.id).replace(/[^a-z0-9-_]/gi, '_')}-qr.png`;
          headers['Content-Disposition'] = `attachment; filename="${fname}"`;
        }
        res.writeHead(200, headers);
        return res.end(pngBuf);
      }

      if (pathname.startsWith('/api/execom/') && pathname.endsWith('/qr.svg') && method === 'GET') {
        const id = pathname.replace('/api/execom/', '').replace('/qr.svg', '');
        const member = db.getExecomMember(id);
        if (!member) return sendJson(res, 404, { success: false, error: 'Execom member not found' });
        const baseUrl = execomPages.getQrBaseUrl(req);
        const targetUrl = `${baseUrl}/execom/${encodeURIComponent(member.slug || member.id)}`;
        const svgStr = await execomPages.generateQrSvgString(targetUrl);
        const headers = {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        };
        if (query.download === '1') {
          const fname = `${(member.slug || member.id).replace(/[^a-z0-9-_]/gi, '_')}-qr.svg`;
          headers['Content-Disposition'] = `attachment; filename="${fname}"`;
        }
        res.writeHead(200, headers);
        return res.end(svgStr);
      }

      if (pathname.startsWith('/api/execom/') && pathname.endsWith('/vcard') && method === 'GET') {
        const id = pathname.replace('/api/execom/', '').replace('/vcard', '');
        const member = db.getExecomMember(id);
        if (!member) return sendJson(res, 404, { success: false, error: 'Execom member not found' });
        const baseUrl = execomPages.getQrBaseUrl(req);
        const profileUrl = `${baseUrl}/execom/${encodeURIComponent(member.slug || member.id)}`;
        const vcf = execomPages.generateVCard(member, profileUrl);
        const fname = `${(member.slug || member.id).replace(/[^a-z0-9-_]/gi, '_')}.vcf`;
        res.writeHead(200, {
          'Content-Type': 'text/vcard; charset=utf-8',
          'Content-Disposition': `attachment; filename="${fname}"`
        });
        return res.end(vcf);
      }

      if (pathname.startsWith('/api/execom/') && method === 'GET') {
        const id = pathname.replace('/api/execom/', '');
        const member = db.getExecomMember(id);
        if (!member) return sendJson(res, 404, { success: false, error: 'Execom member not found' });
        return sendJson(res, 200, { success: true, data: member });
      }

      if (pathname.startsWith('/api/execom/') && (method === 'PUT' || method === 'PATCH')) {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const id = pathname.replace('/api/execom/', '');
        const body = await parseBody(req);
        const updated = db.updateExecomMember(id, body);
        if (!updated) return sendJson(res, 404, { success: false, error: 'Execom member not found' });
        return sendJson(res, 200, { success: true, message: 'Execom member updated.', data: updated });
      }

      if (pathname.startsWith('/api/execom/') && method === 'DELETE') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const id = pathname.replace('/api/execom/', '');
        const deleted = db.deleteExecomMember(id);
        if (!deleted) return sendJson(res, 404, { success: false, error: 'Execom member not found' });
        return sendJson(res, 200, { success: true, message: 'Execom member removed.' });
      }

      // 22. Reset Demo DB (Admin Only)
      if (pathname === '/api/reset' && method === 'POST') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        db.resetDatabase();
        return sendJson(res, 200, { success: true, message: 'Database reset to collegiate seed dataset.' });
      }

      // Not found API route
      return sendJson(res, 404, { success: false, error: 'API endpoint not found' });
    } catch (err) {
      console.error("API Error:", err);
      return sendJson(res, 500, { success: false, error: 'Server internal error', message: err.message });
    }
  }

  // Individual Execom Profile Pages & 25-Member QR Directory (SSR for fast QR scan)
  if ((pathname === '/execom' || pathname === '/execom/') && method === 'GET') {
    const members = db.getExecomMembers();
    const html = execomPages.renderExecomDirectoryPage(members, execomPages.getQrBaseUrl(req));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(html);
  }

  if (pathname.startsWith('/execom/') && method === 'GET') {
    const slug = pathname.replace('/execom/', '').replace(/\/+$/, '');
    const member = db.getExecomMember(slug);
    if (!member) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(`<!DOCTYPE html><html><body style="font-family:sans-serif;text-align:center;padding:4rem;background:#F5F8FC;color:#071326;"><h2>Execom Member Not Found</h2><p><a href="/" style="color:#0062FF;">Return to SAE FISAT Portal &rarr;</a></p></body></html>`);
    }
    const html = execomPages.renderExecomProfilePage(member, execomPages.getQrBaseUrl(req));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(html);
  }

  // Serve static assets
  serveStatic(req, res, pathname);
}

const server = http.createServer(handleRequest);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 SAE Event Management Server is running!`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`⚡ API: http://localhost:${PORT}/api/events`);
    console.log(`🏎️ Teams: http://localhost:${PORT}/api/teams`);
    console.log(`====================================================`);
  });
}

module.exports = handleRequest;
