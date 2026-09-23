const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const db = require('./db');

const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// Admin Authentication Config
const ADMIN_USERNAME = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'sae@fisat2026';
const ACTIVE_ADMIN_TOKENS = new Set();

function generateAdminToken() {
  const token = 'sae_adm_' + crypto.randomBytes(24).toString('hex');
  ACTIVE_ADMIN_TOKENS.add(token);
  return token;
}

function verifyAdmin(req, query = {}) {
  const authHeader = req.headers['authorization'] || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (ACTIVE_ADMIN_TOKENS.has(token)) return true;
  }
  const customHeader = req.headers['x-admin-key'];
  if (customHeader && customHeader === ADMIN_PASSWORD) return true;
  if (query && query.token && ACTIVE_ADMIN_TOKENS.has(query.token)) return true;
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
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 2e6) {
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

const server = http.createServer(async (req, res) => {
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
        if (body.username === ADMIN_USERNAME && body.password === ADMIN_PASSWORD) {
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
          ACTIVE_ADMIN_TOKENS.delete(token);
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

      // 8. Single Team
      if (pathname.startsWith('/api/teams/') && method === 'GET') {
        const id = pathname.replace('/api/teams/', '');
        const team = db.getTeamById(id);
        if (!team) {
          return sendJson(res, 404, { success: false, error: 'Team not found' });
        }
        return sendJson(res, 200, { success: true, data: team });
      }

      // 9. Registrations - Create
      if (pathname === '/api/registrations' && method === 'POST') {
        const body = await parseBody(req);
        if (!body.event_id || !body.full_name || !body.email) {
          return sendJson(res, 400, { success: false, error: 'Name, email, and event ID are required.' });
        }
        try {
          const result = db.createRegistration(body);
          return sendJson(res, 201, {
            success: true,
            message: 'Registration confirmed! Digital pass generated.',
            data: result.registration,
            event: result.event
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

      // 13. Export Registrations CSV (Admin Only)
      if (pathname === '/api/registrations/export/csv' && method === 'GET') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const regs = db.getRegistrations();
        const headers = ['Ticket Code', 'Event Title', 'Attendee Name', 'Email', 'Phone', 'College', 'Team Name', 'Tier', 'Amount Paid', 'Checked In', 'Registered At'];
        const rows = regs.map(r => [
          r.ticket_code,
          `"${(r.event_title || '').replace(/"/g, '""')}"`,
          `"${(r.full_name || '').replace(/"/g, '""')}"`,
          `"${r.email}"`,
          `"${r.phone}"`,
          `"${(r.college || '').replace(/"/g, '""')}"`,
          `"${(r.team_name || '').replace(/"/g, '""')}"`,
          `"${r.ticket_tier}"`,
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
          return sendJson(res, 201, {
            success: true,
            message: 'SAE Collegiate Membership Confirmed! Digital ID Card Issued.',
            data: newMember
          });
        } catch (err) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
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

      // 20. Export Memberships CSV (Admin Only)
      if (pathname === '/api/memberships/export/csv' && method === 'GET') {
        if (!verifyAdmin(req, query)) {
          return sendJson(res, 401, { success: false, error: 'Unauthorized: Admin authentication required.' });
        }
        const members = db.getMemberships();
        const headers = ['Membership ID', 'Full Name', 'Email', 'Phone', 'Student Roll No', 'College', 'Department', 'Year', 'Division', 'Subsystem', 'Tier', 'Fee Paid', 'Status', 'Valid Until', 'Joined At'];
        const rows = members.map(m => [
          m.membership_id,
          `"${(m.full_name || '').replace(/"/g, '""')}"`,
          `"${m.email}"`,
          `"${m.phone}"`,
          `"${m.student_id || ''}"`,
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

      // 21. Reset Demo DB (Admin Only)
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

  // Serve static assets
  serveStatic(req, res, pathname);
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 SAE Event Management Server is running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`⚡ API: http://localhost:${PORT}/api/events`);
  console.log(`🏎️ Teams: http://localhost:${PORT}/api/teams`);
  console.log(`====================================================`);
});
