/**
 * SAE FISAT API Client
 */
const API = {
  baseUrl: window.location.origin,

  getAdminToken() {
    return sessionStorage.getItem('sae_admin_token') || '';
  },

  setAdminToken(token) {
    if (token) {
      sessionStorage.setItem('sae_admin_token', token);
    } else {
      sessionStorage.removeItem('sae_admin_token');
    }
  },

  isAdminAuthenticated() {
    return !!this.getAdminToken();
  },

  async request(endpoint, options = {}) {
    try {
      const url = `${this.baseUrl}${endpoint}`;
      const token = this.getAdminToken();
      const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(url, {
        ...options,
        headers
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server error occurred');
      }
      return data;
    } catch (err) {
      console.error(`API Error [${endpoint}]:`, err);
      throw err;
    }
  },

  // Admin Authentication
  async loginAdmin(username, password) {
    const res = await this.request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    if (res.token) {
      this.setAdminToken(res.token);
      sessionStorage.setItem('sae_admin_user', JSON.stringify(res.admin || {}));
    }
    return res;
  },

  async logoutAdmin() {
    try {
      await this.request('/api/admin/logout', { method: 'POST' });
    } catch (err) {
      // Ignore network error on logout
    }
    this.setAdminToken(null);
    sessionStorage.removeItem('sae_admin_user');
  },

  async verifyAdminSession() {
    if (!this.isAdminAuthenticated()) return false;
    try {
      const res = await this.request('/api/admin/verify');
      return res.authenticated === true;
    } catch (err) {
      this.setAdminToken(null);
      return false;
    }
  },

  // Events
  getEvents(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/api/events${query ? '?' + query : ''}`);
  },

  getEventById(id) {
    return this.request(`/api/events/${id}`);
  },

  createEvent(eventData) {
    return this.request('/api/events', {
      method: 'POST',
      body: JSON.stringify(eventData)
    });
  },

  updateEvent(id, eventData) {
    return this.request(`/api/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(eventData)
    });
  },

  deleteEvent(id) {
    return this.request(`/api/events/${id}`, {
      method: 'DELETE'
    });
  },

  // Teams
  getTeams() {
    return this.request('/api/teams');
  },

  getTeamById(id) {
    return this.request(`/api/teams/${id}`);
  },

  updateTeam(id, teamData) {
    return this.request(`/api/teams/${id}`, {
      method: 'PUT',
      body: JSON.stringify(teamData)
    });
  },

  getTeamMembers(teamId) {
    return this.request(`/api/teams/${teamId}/members`);
  },

  addTeamMember(teamId, memberData) {
    return this.request(`/api/teams/${teamId}/members`, {
      method: 'POST',
      body: JSON.stringify(memberData)
    });
  },

  removeTeamMember(teamId, memberId) {
    return this.request(`/api/teams/${teamId}/members/${memberId}`, {
      method: 'DELETE'
    });
  },

  // Registrations
  createRegistration(regData) {
    return this.request('/api/registrations', {
      method: 'POST',
      body: JSON.stringify(regData)
    });
  },

  createTeamRegistration(teamRegData) {
    return this.request('/api/team-registrations', {
      method: 'POST',
      body: JSON.stringify(teamRegData)
    });
  },

  getRegistrations(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/api/registrations${query ? '?' + query : ''}`);
  },

  lookupTicket(ticketCode) {
    return this.request(`/api/registrations/lookup/${encodeURIComponent(ticketCode)}`);
  },

  toggleCheckIn(regId) {
    return this.request(`/api/registrations/${regId}/checkin`, {
      method: 'PATCH'
    });
  },

  // Memberships (Collegiate Club Joining)
  createMembership(memberData) {
    return this.request('/api/memberships', {
      method: 'POST',
      body: JSON.stringify(memberData)
    });
  },

  getMemberships(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/api/memberships${query ? '?' + query : ''}`);
  },

  lookupMembership(query) {
    return this.request(`/api/memberships/lookup/${encodeURIComponent(query)}`);
  },

  verifyMember(saeId) {
    return this.request(`/api/members/verify/${encodeURIComponent(saeId)}`);
  },

  updateMembershipStatus(id, status) {
    return this.request(`/api/memberships/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  updateMemberSaeId(id, saeId, status = 'Active / Verified', sendEmail = true) {
    return this.request(`/api/memberships/${id}/sae-id`, {
      method: 'PATCH',
      body: JSON.stringify({ sae_id: saeId, status, send_email: sendEmail })
    });
  },

  updateRegistrationSaeId(id, saeId) {
    return this.request(`/api/registrations/${id}/sae-id`, {
      method: 'PATCH',
      body: JSON.stringify({ sae_id: saeId })
    });
  },

  // Execom Members & QR Profiles
  getExecomMembers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/api/execom${query ? '?' + query : ''}`);
  },

  getExecomMember(idOrSlug) {
    return this.request(`/api/execom/${encodeURIComponent(idOrSlug)}`);
  },

  createExecomMember(data) {
    return this.request('/api/execom', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  updateExecomMember(idOrSlug, data) {
    return this.request(`/api/execom/${encodeURIComponent(idOrSlug)}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  bulkImportExecom(members) {
    return this.request('/api/execom/bulk', {
      method: 'POST',
      body: JSON.stringify({ members })
    });
  },

  deleteExecomMember(idOrSlug) {
    return this.request(`/api/execom/${encodeURIComponent(idOrSlug)}`, {
      method: 'DELETE'
    });
  },

  // Schedule & Announcements & Stats
  getSchedule(eventId) {
    return this.request(`/api/schedule${eventId ? '?event_id=' + eventId : ''}`);
  },

  getAnnouncements() {
    return this.request('/api/announcements');
  },

  getStats() {
    return this.request('/api/stats');
  },

  resetDatabase() {
    return this.request('/api/reset', {
      method: 'POST'
    });
  }
};
